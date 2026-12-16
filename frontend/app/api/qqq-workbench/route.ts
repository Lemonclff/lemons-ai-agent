import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ================================================================
   QQQ × QQQI vs QQQM × TQQQ Live Market & Technical Indicators API
   Server-side Yahoo Finance fetcher (zero CORS, no-store headers)
   Handles intraday/pre-market null closes via meta.regularMarketPrice
   ================================================================ */

export interface MonthlyTickerPoint {
  close: number;
  div: number;
}

export interface DailySignalSnapshot {
  ticker: "QQQ" | "QQQM";
  dateStr: string;
  dayOfMonth: number;
  price: number;
  high52: number;
  rsi14: number;
  ma20Bias: number;
  vix: number;
  belowMa200: "above" | "below";
}

export interface QqqWorkbenchApiPayload {
  ok: boolean;
  isLive: boolean;
  source: string;
  fetchedAt: string;
  latestDate: string;
  monthly?: {
    QQQ: Record<string, MonthlyTickerPoint>;
    QQQI: Record<string, MonthlyTickerPoint>;
    QQQM: Record<string, MonthlyTickerPoint>;
    TQQQ: Record<string, MonthlyTickerPoint>;
  };
  dailySignals?: {
    QQQ?: DailySignalSnapshot;
    QQQM?: DailySignalSnapshot;
  };
  fallbackReason?: string;
}

interface YahooChartResult {
  meta?: {
    regularMarketPrice?: number;
    regularMarketTime?: number;
    regularMarketDayHigh?: number;
  };
  timestamp?: number[];
  indicators?: {
    quote?: Array<{
      close?: Array<number | null>;
      high?: Array<number | null>;
    }>;
  };
  events?: {
    dividends?: Record<string, { date?: number; amount?: number }>;
  };
}

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

let cachedData: QqqWorkbenchApiPayload | null = null;
let cacheTime = 0;
const CACHE_TTL_MS = 60 * 1000; // 1 min cache (bypassed on ?refresh=1)

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function formatNyDateParts(tsSeconds: number): { dateStr: string; ym: string; day: number } {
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
    return { dateStr: `${y}-${m}-${d}`, ym: `${y}-${m}`, day: parseInt(d, 10) || 1 };
  } catch {
    const dt = new Date(tsSeconds * 1000);
    const iso = dt.toISOString();
    return { dateStr: iso.slice(0, 10), ym: iso.slice(0, 7), day: dt.getUTCDate() };
  }
}

async function fetchYahooChart(urlPath: string): Promise<YahooChartResult> {
  const hosts = ["query1.finance.yahoo.com", "query2.finance.yahoo.com"];
  let lastError: Error | null = null;

  for (const host of hosts) {
    const url = `https://${host}${urlPath}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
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
      clearTimeout(timer);
      if (!res.ok) {
        lastError = new Error(`Yahoo HTTP ${res.status}`);
        continue;
      }
      const json = await res.json();
      const result: YahooChartResult | undefined = json?.chart?.result?.[0];
      if (result?.indicators?.quote?.[0] && Array.isArray(result.timestamp)) {
        return result;
      }
      lastError = new Error("Empty Yahoo result");
    } catch (err) {
      clearTimeout(timer);
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }
  throw lastError ?? new Error("Yahoo Finance fetch failed");
}

function parseMonthly(res: YahooChartResult) {
  const timestamps = res.timestamp ?? [];
  const closes = res.indicators?.quote?.[0]?.close ?? [];
  const divEvents = res.events?.dividends
    ? Object.values(res.events.dividends)
    : [];

  const divByYm: Record<string, number> = {};
  for (const ev of divEvents) {
    if (!ev || typeof ev.date !== "number" || typeof ev.amount !== "number") continue;
    const { ym } = formatNyDateParts(ev.date);
    divByYm[ym] = (divByYm[ym] || 0) + ev.amount;
  }

  const byYm: Record<string, MonthlyTickerPoint> = {};
  let latestDateStr = "";
  for (let i = 0; i < timestamps.length; i++) {
    const c = closes[i];
    if (typeof c !== "number" || !Number.isFinite(c) || c <= 0) continue;
    const { dateStr, ym } = formatNyDateParts(timestamps[i]);
    latestDateStr = dateStr;
    byYm[ym] = {
      close: Number(c.toFixed(2)),
      div: Number((divByYm[ym] || 0).toFixed(4)),
    };
  }

  // Patch current month with live regularMarketPrice if Yahoo close[last] is null or stale
  const metaPrice = res.meta?.regularMarketPrice;
  const metaTime = res.meta?.regularMarketTime;
  if (
    typeof metaPrice === "number" &&
    Number.isFinite(metaPrice) &&
    metaPrice > 0 &&
    typeof metaTime === "number" &&
    Number.isFinite(metaTime)
  ) {
    const { dateStr, ym } = formatNyDateParts(metaTime);
    if (!latestDateStr || dateStr >= latestDateStr) {
      latestDateStr = dateStr;
      byYm[ym] = {
        close: Number(metaPrice.toFixed(2)),
        div: Number((divByYm[ym] || byYm[ym]?.div || 0).toFixed(4)),
      };
    }
  }

  return { byYm, latestDateStr };
}

function computeRsi14(closes: number[]): number {
  if (closes.length < 15) return 50;
  let gainSum = 0;
  let lossSum = 0;
  const start = Math.max(1, closes.length - 40);
  const initEnd = Math.min(closes.length, start + 14);
  for (let i = start; i < initEnd; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff > 0) gainSum += diff;
    else lossSum += -diff;
  }
  let avgGain = gainSum / 14;
  let avgLoss = lossSum / 14;
  for (let i = initEnd; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    const g = diff > 0 ? diff : 0;
    const l = diff < 0 ? -diff : 0;
    avgGain = (avgGain * 13 + g) / 14;
    avgLoss = (avgLoss * 13 + l) / 14;
  }
  if (avgLoss <= 1e-9) return 100;
  const rs = avgGain / avgLoss;
  return Math.round(100 - 100 / (1 + rs));
}

function computeDailySignal(
  ticker: "QQQ" | "QQQM",
  chart: YahooChartResult,
  vixClose: number
): DailySignalSnapshot | undefined {
  const ts = chart.timestamp ?? [];
  const closesRaw = chart.indicators?.quote?.[0]?.close ?? [];
  const highsRaw = chart.indicators?.quote?.[0]?.high ?? [];

  const bars: Array<{ ts: number; close: number; high: number }> = [];
  for (let i = 0; i < ts.length; i++) {
    const c = closesRaw[i];
    if (typeof c === "number" && Number.isFinite(c) && c > 0) {
      const h = highsRaw[i];
      bars.push({
        ts: ts[i],
        close: c,
        high: typeof h === "number" && Number.isFinite(h) && h > 0 ? h : c,
      });
    }
  }

  // Append/patch live regularMarketPrice when Yahoo's latest bar close is null
  const metaPrice = chart.meta?.regularMarketPrice;
  const metaTime = chart.meta?.regularMarketTime;
  if (
    typeof metaPrice === "number" &&
    Number.isFinite(metaPrice) &&
    metaPrice > 0 &&
    typeof metaTime === "number" &&
    Number.isFinite(metaTime)
  ) {
    const metaHigh = chart.meta?.regularMarketDayHigh;
    const highVal =
      typeof metaHigh === "number" && Number.isFinite(metaHigh) && metaHigh > 0
        ? Math.max(metaHigh, metaPrice)
        : metaPrice;
    const lastBar = bars[bars.length - 1];
    if (!lastBar) {
      bars.push({ ts: metaTime, close: metaPrice, high: highVal });
    } else {
      const lastDate = formatNyDateParts(lastBar.ts).dateStr;
      const metaDate = formatNyDateParts(metaTime).dateStr;
      if (metaDate > lastDate) {
        bars.push({ ts: metaTime, close: metaPrice, high: highVal });
      } else if (metaDate === lastDate) {
        lastBar.ts = Math.max(lastBar.ts, metaTime);
        lastBar.close = metaPrice;
        lastBar.high = Math.max(lastBar.high, highVal);
      }
    }
  }

  if (bars.length < 21) return undefined;

  const closes = bars.map((b) => b.close);
  const last = bars[bars.length - 1];
  const high52 = Math.max(...bars.slice(-252).map((b) => b.high));
  const ma20 = closes.slice(-20).reduce((a, b) => a + b, 0) / 20;
  const ma20Bias = Number(((last.close / ma20 - 1) * 100).toFixed(1));
  const ma200 =
    closes.length >= 200
      ? closes.slice(-200).reduce((a, b) => a + b, 0) / 200
      : closes.reduce((a, b) => a + b, 0) / closes.length;
  const rsi14 = computeRsi14(closes);

  const { dateStr, day: dayOfMonth } = formatNyDateParts(last.ts);

  return {
    ticker,
    dateStr,
    dayOfMonth,
    price: round2(last.close),
    high52: round2(high52),
    rsi14,
    ma20Bias,
    vix: Math.round(vixClose),
    belowMa200: last.close < ma200 ? "below" : "above",
  };
}

export async function GET(req: NextRequest) {
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "1";
  const now = Date.now();

  if (!forceRefresh && cachedData && now - cacheTime < CACHE_TTL_MS) {
    return NextResponse.json(cachedData, { headers: NO_STORE_HEADERS });
  }

  try {
    const period1 = 1706572800; // 2024-01-30
    const period2 = Math.floor(Date.now() / 1000);

    const [
      qqqMo,
      qqqiMo,
      qqqmMo,
      tqqqMo,
      qqqDay,
      qqqmDay,
      vixDay,
    ] = await Promise.all([
      fetchYahooChart(
        `/v8/finance/chart/QQQ?period1=${period1}&period2=${period2}&interval=1mo&events=div`
      ),
      fetchYahooChart(
        `/v8/finance/chart/QQQI?period1=${period1}&period2=${period2}&interval=1mo&events=div`
      ),
      fetchYahooChart(
        `/v8/finance/chart/QQQM?period1=${period1}&period2=${period2}&interval=1mo&events=div`
      ),
      fetchYahooChart(
        `/v8/finance/chart/TQQQ?period1=${period1}&period2=${period2}&interval=1mo&events=div`
      ),
      fetchYahooChart(`/v8/finance/chart/QQQ?range=1y&interval=1d`),
      fetchYahooChart(`/v8/finance/chart/QQQM?range=1y&interval=1d`),
      fetchYahooChart(`/v8/finance/chart/%5EVIX?range=1mo&interval=1d`),
    ]);

    const pQ = parseMonthly(qqqMo);
    const pI = parseMonthly(qqqiMo);
    const pM = parseMonthly(qqqmMo);
    const pT = parseMonthly(tqqqMo);

    const vixMeta = vixDay.meta?.regularMarketPrice;
    const vixCloses = (vixDay.indicators?.quote?.[0]?.close ?? []).filter(
      (v): v is number => typeof v === "number" && Number.isFinite(v) && v > 0
    );
    const latestVix =
      typeof vixMeta === "number" && Number.isFinite(vixMeta) && vixMeta > 0
        ? vixMeta
        : vixCloses.length > 0
          ? vixCloses[vixCloses.length - 1]
          : 18;

    const sigQ = computeDailySignal("QQQ", qqqDay, latestVix);
    const sigM = computeDailySignal("QQQM", qqqmDay, latestVix);

    const payload: QqqWorkbenchApiPayload = {
      ok: true,
      isLive: true,
      source: "Yahoo Finance 即時 API",
      fetchedAt: new Date().toISOString(),
      latestDate: sigQ?.dateStr || pQ.latestDateStr || "2026-12",
      monthly: {
        QQQ: pQ.byYm,
        QQQI: pI.byYm,
        QQQM: pM.byYm,
        TQQQ: pT.byYm,
      },
      dailySignals: {
        QQQ: sigQ,
        QQQM: sigM,
      },
    };

    cachedData = payload;
    cacheTime = now;
    return NextResponse.json(payload, { headers: NO_STORE_HEADERS });
  } catch (err) {
    const reason = err instanceof Error ? err.message : "Unknown error";
    if (cachedData) {
      return NextResponse.json(
        {
          ...cachedData,
          fallbackReason: `更新逾時（沿用快取）：${reason}`,
        },
        { headers: NO_STORE_HEADERS }
      );
    }
    return NextResponse.json(
      {
        ok: false,
        isLive: false,
        source: "離線驗證快照",
        fetchedAt: new Date().toISOString(),
        latestDate: "2026-11",
        fallbackReason: reason,
      } satisfies QqqWorkbenchApiPayload,
      { headers: NO_STORE_HEADERS }
    );
  }
}
