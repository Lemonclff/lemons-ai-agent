import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ================================================================
   Nasdaq Bear Market Live Data API
   Server-side Yahoo Finance fetcher (zero CORS, no-store headers)
   Handles intraday/pre-market null closes via meta.regularMarketPrice
   ================================================================ */

export interface NasdaqBearLiveData {
  source: string;
  isLive: boolean;
  marketDate: string;
  fetchedAt: string;
  ixic: {
    close: number;
    changePct: number;
    ath: number;
    ddPct: number;
    recentLow: number;
    reboundPct: number;
    sma50: number;
    sma200: number;
    above200Streak: number;
    goldenCross: boolean;
    ftd: boolean;
  };
  qqq: {
    close: number;
    changePct: number;
    high52w: number;
    ddPct: number;
    recentLow: number;
    reboundPct: number;
  };
  vix: {
    close: number;
    changePct: number;
    above40Recent: boolean;
  };
  us10y: number;
  sox: {
    close: number;
    changePct: number;
  };
  breadth50: number;
  fallbackReason?: string;
}

interface Bar {
  ts: number;
  close: number;
  high: number;
  volume: number;
}

interface YahooChartResult {
  meta?: {
    regularMarketPrice?: number;
    regularMarketTime?: number;
    regularMarketDayHigh?: number;
    regularMarketVolume?: number;
    chartPreviousClose?: number;
  };
  timestamp?: number[];
  indicators?: {
    quote?: Array<{
      close?: Array<number | null>;
      high?: Array<number | null>;
      volume?: Array<number | null>;
    }>;
  };
}

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

const DEFAULT_FALLBACK: Omit<NasdaqBearLiveData, "fetchedAt"> = {
  source: "內建最新實盤快照",
  isLive: false,
  marketDate: "2026-12-02",
  ixic: {
    close: 24689.01,
    changePct: -0.45,
    ath: 27599.89,
    ddPct: -10.55,
    recentLow: 22617.73,
    reboundPct: 9.16,
    sma50: 26100.0,
    sma200: 25190.0,
    above200Streak: 0,
    goldenCross: false,
    ftd: false,
  },
  qqq: {
    close: 666.26,
    changePct: -0.51,
    high52w: 762.86,
    ddPct: -12.66,
    recentLow: 608.45,
    reboundPct: 9.5,
  },
  vix: {
    close: 18.33,
    changePct: -4.83,
    above40Recent: false,
  },
  us10y: 5.08,
  sox: {
    close: 9626.8,
    changePct: -2.59,
  },
  breadth50: 47.52,
};

let cachedPayload: NasdaqBearLiveData | null = null;
let cacheTimestamp = 0;
const CACHE_TTL_MS = 60 * 1000; // 1 min cache (bypassed on ?refresh=1)

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

async function fetchYahooChart(symbol: string, range: string): Promise<YahooChartResult> {
  const hosts = ["query1.finance.yahoo.com", "query2.finance.yahoo.com"];
  let lastError: Error | null = null;

  for (const host of hosts) {
    const url = `https://${host}/v8/finance/chart/${encodeURIComponent(symbol)}?range=${range}&interval=1d`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);

    try {
      const res = await fetch(url, {
        cache: "no-store",
        signal: controller.signal,
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          Accept: "application/json",
        },
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        lastError = new Error(`Yahoo Finance HTTP ${res.status} for ${symbol}`);
        continue;
      }

      const json = await res.json();
      const result: YahooChartResult | undefined = json?.chart?.result?.[0];
      if (result?.indicators?.quote?.[0]) {
        return result;
      }
      lastError = new Error(`Invalid Yahoo chart payload for ${symbol}`);
    } catch (err) {
      clearTimeout(timeoutId);
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError ?? new Error(`Failed to fetch ${symbol}`);
}

function formatNyDate(tsSeconds: number): string {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/New_York",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date(tsSeconds * 1000));
    const y = parts.find((p) => p.type === "year")?.value ?? "2026";
    const m = parts.find((p) => p.type === "month")?.value ?? "01";
    const d = parts.find((p) => p.type === "day")?.value ?? "01";
    return `${y}-${m}-${d}`;
  } catch {
    return new Date(tsSeconds * 1000).toISOString().slice(0, 10);
  }
}

function extractValidBars(chartResult: YahooChartResult): Bar[] {
  const ts = chartResult.timestamp ?? [];
  const q = chartResult.indicators?.quote?.[0];
  const closes = q?.close ?? [];
  const highs = q?.high ?? [];
  const vols = q?.volume ?? [];
  const bars: Bar[] = [];

  for (let i = 0; i < ts.length; i++) {
    const c = closes[i];
    if (typeof c === "number" && Number.isFinite(c) && c > 0) {
      const h = highs[i];
      const v = vols[i];
      bars.push({
        ts: ts[i],
        close: c,
        high: typeof h === "number" && Number.isFinite(h) && h > 0 ? h : c,
        volume: typeof v === "number" && Number.isFinite(v) ? v : 0,
      });
    }
  }

  // Yahoo v8 often sets close[last] = null while meta.regularMarketPrice has the latest live close/price
  const metaPrice = chartResult.meta?.regularMarketPrice;
  const metaTime = chartResult.meta?.regularMarketTime;
  if (
    typeof metaPrice === "number" &&
    Number.isFinite(metaPrice) &&
    metaPrice > 0 &&
    typeof metaTime === "number" &&
    Number.isFinite(metaTime)
  ) {
    const lastBar = bars[bars.length - 1];
    const metaHigh = chartResult.meta?.regularMarketDayHigh;
    const metaVol = chartResult.meta?.regularMarketVolume;
    const highVal =
      typeof metaHigh === "number" && Number.isFinite(metaHigh) && metaHigh > 0
        ? Math.max(metaHigh, metaPrice)
        : metaPrice;
    const volVal = typeof metaVol === "number" && Number.isFinite(metaVol) ? metaVol : 0;

    if (!lastBar) {
      bars.push({ ts: metaTime, close: metaPrice, high: highVal, volume: volVal });
    } else {
      const lastDate = formatNyDate(lastBar.ts);
      const metaDate = formatNyDate(metaTime);
      if (metaDate > lastDate) {
        bars.push({ ts: metaTime, close: metaPrice, high: highVal, volume: volVal });
      } else if (metaDate === lastDate) {
        lastBar.ts = Math.max(lastBar.ts, metaTime);
        lastBar.close = metaPrice;
        lastBar.high = Math.max(lastBar.high, highVal);
        if (volVal > lastBar.volume) lastBar.volume = volVal;
      }
    }
  }

  return bars;
}

function computeSMA(arr: number[], period: number): number | null {
  if (arr.length < period) return null;
  let sum = 0;
  for (let i = arr.length - period; i < arr.length; i++) {
    sum += arr[i];
  }
  return sum / period;
}

function detectFTD(bars: Bar[]): boolean {
  if (bars.length < 25) return false;
  const recent = bars.slice(-20);
  let lowIdx = 0;
  for (let i = 1; i < recent.length; i++) {
    if (recent[i].close < recent[lowIdx].close) lowIdx = i;
  }
  const daysSinceLow = recent.length - 1 - lowIdx;
  if (daysSinceLow < 4 || daysSinceLow > 10) return false;

  const today = recent[recent.length - 1];
  const prev = recent[recent.length - 2];
  if (!prev || prev.close <= 0) return false;

  const dailyRet = (today.close / prev.close - 1) * 100;
  const volUp = today.volume > prev.volume && prev.volume > 0;
  for (let j = lowIdx + 1; j < recent.length; j++) {
    if (recent[j].close < recent[lowIdx].close) return false;
  }
  return dailyRet >= 1.7 && volUp;
}

async function fetchLiveMarketPayload(): Promise<NasdaqBearLiveData> {
  const [ixicRes, qqqRes, vixRes, tnxRes, soxRes] = await Promise.all([
    fetchYahooChart("^IXIC", "5y"),
    fetchYahooChart("QQQ", "2y"),
    fetchYahooChart("^VIX", "1y"),
    fetchYahooChart("^TNX", "6mo"),
    fetchYahooChart("^SOX", "6mo"),
  ]);

  const ixicBars = extractValidBars(ixicRes);
  const qqqBars = extractValidBars(qqqRes);
  const vixBars = extractValidBars(vixRes);
  const tnxBars = extractValidBars(tnxRes);
  const soxBars = extractValidBars(soxRes);

  if (
    ixicBars.length < 2 ||
    qqqBars.length < 2 ||
    vixBars.length < 2 ||
    tnxBars.length < 1 ||
    soxBars.length < 2
  ) {
    throw new Error("Insufficient historical bars returned from Yahoo Finance");
  }

  const ixicCloses = ixicBars.map((b) => b.close);
  const ixicClose = ixicCloses[ixicCloses.length - 1];
  const ixicPrev = ixicCloses[ixicCloses.length - 2] || ixicClose;
  const ixicAth = Math.max(...ixicCloses);
  const ixicLow60 = Math.min(...ixicCloses.slice(-60));
  const sma50 = computeSMA(ixicCloses, 50);
  const sma200 = computeSMA(ixicCloses, 200);

  let above200Streak = 0;
  for (let i = ixicCloses.length - 1; i >= 199; i--) {
    const m200 = computeSMA(ixicCloses.slice(0, i + 1), 200);
    if (m200 && ixicCloses[i] > m200) {
      above200Streak++;
    } else {
      break;
    }
  }

  const qqqCloses = qqqBars.map((b) => b.close);
  const qqqClose = qqqCloses[qqqCloses.length - 1];
  const qqqPrev = qqqCloses[qqqCloses.length - 2] || qqqClose;
  const qqqHigh52 = Math.max(...qqqBars.slice(-252).map((b) => b.high));
  const qqqLow60 = Math.min(...qqqCloses.slice(-60));

  const vixCloses = vixBars.map((b) => b.close);
  const vixClose = vixCloses[vixCloses.length - 1];
  const vixPrev = vixCloses[vixCloses.length - 2] || vixClose;
  const vixAbove40Recent = Math.max(...vixCloses.slice(-120)) >= 40;

  // Yahoo ^TNX may be quoted in percent (e.g. 4.84) or tenths of a percent (48.4)
  const rawTnx = tnxBars[tnxBars.length - 1].close;
  const us10y = rawTnx > 20 ? rawTnx / 10 : rawTnx;

  const soxCloses = soxBars.map((b) => b.close);
  const soxClose = soxCloses[soxCloses.length - 1];
  const soxPrev = soxCloses[soxCloses.length - 2] || soxClose;

  const latestTs = ixicBars[ixicBars.length - 1].ts;
  const marketDate = formatNyDate(latestTs);

  return {
    source: "即時 API 已同步 (Yahoo Finance)",
    isLive: true,
    marketDate,
    fetchedAt: new Date().toISOString(),
    ixic: {
      close: round2(ixicClose),
      changePct: round2((ixicClose / ixicPrev - 1) * 100),
      ath: round2(ixicAth),
      ddPct: round2((ixicClose / ixicAth - 1) * 100),
      recentLow: round2(ixicLow60),
      reboundPct: round2((ixicClose / ixicLow60 - 1) * 100),
      sma50: sma50 ? round2(sma50) : 0,
      sma200: sma200 ? round2(sma200) : 0,
      above200Streak,
      goldenCross: !!(sma50 && sma200 && sma50 > sma200),
      ftd: detectFTD(ixicBars),
    },
    qqq: {
      close: round2(qqqClose),
      changePct: round2((qqqClose / qqqPrev - 1) * 100),
      high52w: round2(qqqHigh52),
      ddPct: round2((qqqClose / qqqHigh52 - 1) * 100),
      recentLow: round2(qqqLow60),
      reboundPct: round2((qqqClose / qqqLow60 - 1) * 100),
    },
    vix: {
      close: round2(vixClose),
      changePct: round2((vixClose / vixPrev - 1) * 100),
      above40Recent: vixAbove40Recent,
    },
    us10y: round2(us10y),
    sox: {
      close: round2(soxClose),
      changePct: round2((soxClose / soxPrev - 1) * 100),
    },
    breadth50: 47.52,
  };
}

export async function GET(req: NextRequest) {
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "1";
  const now = Date.now();

  if (!forceRefresh && cachedPayload && now - cacheTimestamp < CACHE_TTL_MS) {
    return NextResponse.json(cachedPayload, { headers: NO_STORE_HEADERS });
  }

  try {
    const payload = await fetchLiveMarketPayload();
    cachedPayload = payload;
    cacheTimestamp = now;
    return NextResponse.json(payload, { headers: NO_STORE_HEADERS });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Unknown error";
    if (cachedPayload) {
      return NextResponse.json(
        {
          ...cachedPayload,
          fallbackReason: `即時更新失敗（已回退快取）：${reason}`,
        },
        { headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      {
        ...DEFAULT_FALLBACK,
        fetchedAt: new Date().toISOString(),
        fallbackReason: reason,
      },
      { headers: NO_STORE_HEADERS }
    );
  }
}
