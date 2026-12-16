import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export interface QqqValuationChartPoint {
  date: string;
  price: number;
  fair: number;
  plus1: number;
  minus1: number;
  sma200w: number | null;
}

export interface QqqValuationDimension {
  key: "pe" | "channel" | "ma" | "erp";
  label: string;
  score: number; // 0-100 (higher = cheaper / better value)
  weightPct: number;
  reading: string;
  status: "cheap" | "fair" | "expensive";
  note: string;
}

export interface QqqValuationPayload {
  ok: boolean;
  isLive: boolean;
  marketDate: string;
  fetchedAt: string;
  price: number;
  prevClose: number;
  changePct: number;
  high52w: number;
  low52w: number;
  dd52wPct: number;
  rsi14: number;
  vix: number;
  // Multiples & ERP
  peTrailing: number;
  peForwardEst: number;
  peSource: string;
  impliedEps: number;
  pe10yMedian: number;
  pe10yLow: number;
  pe10yHigh: number;
  pePercentile: number;
  earningsYieldPct: number;
  us10y: number;
  erpPct: number;
  // Moving averages
  sma50d: number;
  sma200d: number;
  bias200dPct: number;
  sma200w: number;
  bias200wPct: number;
  // 10Y Log-linear regression channel
  fairValue: number;
  fairGapPct: number;
  zScore: number;
  cagr10yPct: number;
  bandMinus2: number;
  bandMinus1: number;
  bandPlus1: number;
  bandPlus2: number;
  // Composite verdict
  score: number;
  tier: "deep-value" | "attractive" | "fair" | "expensive";
  verdictTitle: string;
  verdictSummary: string;
  actionGuide: string;
  dimensions: QqqValuationDimension[];
  chartSeries: QqqValuationChartPoint[];
}

interface Bar {
  t: number;
  date: string;
  c: number;
}

const CACHE_TTL_MS = 60 * 1000;
let cached: { ts: number; data: QqqValuationPayload } | null = null;

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function round(v: number, digits = 2) {
  const f = 10 ** digits;
  return Math.round(v * f) / f;
}

function toIsoDate(sec: number): string {
  return new Date(sec * 1000).toISOString().slice(0, 10);
}

async function fetchYahooBars(
  symbol: string,
  range: string,
  interval: string
): Promise<{ bars: Bar[]; regularMarketPrice: number | null; regularMarketTime: number | null } | null> {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(
    symbol
  )}?range=${range}&interval=${interval}`;
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "application/json",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    const result = json?.chart?.result?.[0];
    if (!result) return null;

    const ts: number[] = result.timestamp || [];
    const closes: Array<number | null> = result.indicators?.quote?.[0]?.close || [];
    const bars: Bar[] = [];
    for (let i = 0; i < ts.length; i++) {
      const c = closes[i];
      if (typeof c === "number" && Number.isFinite(c) && c > 0) {
        bars.push({ t: ts[i], date: toIsoDate(ts[i]), c });
      }
    }

    const rmp =
      typeof result.meta?.regularMarketPrice === "number" &&
      Number.isFinite(result.meta.regularMarketPrice) &&
      result.meta.regularMarketPrice > 0
        ? result.meta.regularMarketPrice
        : null;
    const rmt =
      typeof result.meta?.regularMarketTime === "number" &&
      Number.isFinite(result.meta.regularMarketTime)
        ? result.meta.regularMarketTime
        : null;

    if (rmp !== null && rmt !== null && bars.length > 0) {
      const liveDate = toIsoDate(rmt);
      const last = bars[bars.length - 1];
      if (liveDate > last.date) {
        bars.push({ t: rmt, date: liveDate, c: rmp });
      } else if (liveDate === last.date) {
        bars[bars.length - 1] = { t: rmt, date: liveDate, c: rmp };
      }
    }

    return { bars, regularMarketPrice: rmp, regularMarketTime: rmt };
  } catch {
    return null;
  }
}

async function fetchStockAnalysisQqqPe(): Promise<{ pe: number; source: string } | null> {
  try {
    const res = await fetch("https://stockanalysis.com/etf/qqq/", {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        Accept: "text/html",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const idx = html.indexOf("PE Ratio");
    if (idx === -1) return null;
    const snippet = html
      .slice(idx, idx + 280)
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ");
    const match = snippet.match(/PE Ratio\s+([0-9]+\.[0-9]+)/i);
    if (!match) return null;
    const pe = Number(match[1]);
    if (Number.isFinite(pe) && pe >= 10 && pe <= 80) {
      return { pe: round(pe, 2), source: "StockAnalysis 即時" };
    }
    return null;
  } catch {
    return null;
  }
}

function calcRsi14(closes: number[]): number {
  if (closes.length < 15) return 50;
  let gains = 0;
  let losses = 0;
  for (let i = closes.length - 14; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses += Math.abs(diff);
  }
  const avgGain = gains / 14;
  const avgLoss = losses / 14;
  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return round(100 - 100 / (1 + rs), 1);
}

function mean(arr: number[]): number {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function buildFallbackPayload(): QqqValuationPayload {
  const price = 626.53;
  const peTrailing = 23.9;
  const us10y = 4.84;
  const earningsYieldPct = round(100 / peTrailing, 2);
  const erpPct = round(earningsYieldPct - us10y, 2);
  return {
    ok: true,
    isLive: false,
    marketDate: "2026-12-15",
    fetchedAt: new Date().toISOString(),
    price,
    prevClose: 631.8,
    changePct: -0.83,
    high52w: 642.1,
    low52w: 448.2,
    dd52wPct: -2.42,
    rsi14: 48.5,
    vix: 18.2,
    peTrailing,
    peForwardEst: round(peTrailing * 0.87, 2),
    peSource: "驗證快照",
    impliedEps: round(price / peTrailing, 2),
    pe10yMedian: 27.5,
    pe10yLow: 19.5,
    pe10yHigh: 37.5,
    pePercentile: 24,
    earningsYieldPct,
    us10y,
    erpPct,
    sma50d: 618.4,
    sma200d: 582.1,
    bias200dPct: 7.63,
    sma200w: 455.8,
    bias200wPct: 37.46,
    fairValue: 612.0,
    fairGapPct: 2.37,
    zScore: 0.14,
    cagr10yPct: 18.1,
    bandMinus2: 438.0,
    bandMinus1: 518.0,
    bandPlus1: 722.0,
    bandPlus2: 852.0,
    score: 56,
    tier: "attractive",
    verdictTitle: "合理偏低・分批吸納",
    verdictSummary: "目前為離線驗證快照，建議點擊重新整理以拉取最新即時數據。",
    actionGuide: "維持紀律月供，逢回測 200 日均線可加碼 1.25×。",
    dimensions: [
      {
        key: "pe",
        label: "歷史 P/E 分位",
        score: 76,
        weightPct: 30,
        reading: "23.9x（24% 分位）",
        status: "cheap",
        note: "低於近 10 年中位數 27.5x",
      },
      {
        key: "channel",
        label: "10 年回歸通道",
        score: 47,
        weightPct: 25,
        reading: "+0.14σ（合理中軸）",
        status: "fair",
        note: "貼近 10 年對數成長公允線",
      },
      {
        key: "ma",
        label: "均線乖離安全墊",
        score: 46,
        weightPct: 25,
        reading: "200D +7.6% · 200W +37.5%",
        status: "fair",
        note: "位處多頭結構，乖離溫和",
      },
      {
        key: "erp",
        label: "股權風險溢價 ERP",
        score: 38,
        weightPct: 20,
        reading: "-0.66%（vs 美債 4.84%）",
        status: "expensive",
        note: "高利率環境壓縮短期溢價空間",
      },
    ],
    chartSeries: [],
  };
}

export async function GET(req: NextRequest) {
  const forceRefresh = req.nextUrl.searchParams.get("refresh") === "1";

  if (!forceRefresh && cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return NextResponse.json(cached.data, { headers: NO_STORE_HEADERS });
  }

  try {
    const [weeklyRes, dailyRes, tnxRes, vixRes, peRes] = await Promise.all([
      fetchYahooBars("QQQ", "10y", "1wk"),
      fetchYahooBars("QQQ", "1y", "1d"),
      fetchYahooBars("^TNX", "1mo", "1d"),
      fetchYahooBars("^VIX", "1mo", "1d"),
      fetchStockAnalysisQqqPe(),
    ]);

    if (!weeklyRes || weeklyRes.bars.length < 100 || !dailyRes || dailyRes.bars.length < 30) {
      return NextResponse.json(buildFallbackPayload(), { headers: NO_STORE_HEADERS });
    }

    const dailyBars = dailyRes.bars;
    const weeklyBars = weeklyRes.bars;

    const latestDaily = dailyBars[dailyBars.length - 1];
    const prevDaily = dailyBars[dailyBars.length - 2] ?? latestDaily;
    const price = round(latestDaily.c, 2);
    const prevClose = round(prevDaily.c, 2);
    const changePct = round(((price - prevClose) / prevClose) * 100, 2);
    const marketDate = latestDaily.date;

    const dailyCloses = dailyBars.map((b) => b.c);
    const high52w = round(Math.max(...dailyCloses), 2);
    const low52w = round(Math.min(...dailyCloses), 2);
    const dd52wPct = round(((price - high52w) / high52w) * 100, 2);
    const rsi14 = calcRsi14(dailyCloses);

    const sma50d = round(mean(dailyCloses.slice(-50)), 2);
    const sma200d = round(mean(dailyCloses.slice(-Math.min(200, dailyCloses.length))), 2);
    const bias200dPct = round(((price - sma200d) / sma200d) * 100, 2);

    // Ensure latest weekly bar aligns with live price
    const wBars = [...weeklyBars];
    if (wBars.length > 0) {
      wBars[wBars.length - 1] = {
        ...wBars[wBars.length - 1],
        date: marketDate,
        c: price,
      };
    }
    const weeklyCloses = wBars.map((b) => b.c);
    const sma200w = round(mean(weeklyCloses.slice(-Math.min(200, weeklyCloses.length))), 2);
    const bias200wPct = round(((price - sma200w) / sma200w) * 100, 2);

    // 10-Year Log-Linear Regression: ln(P) = a + b * i
    const n = wBars.length;
    const xs = wBars.map((_, i) => i);
    const ys = wBars.map((b) => Math.log(b.c));
    const meanX = mean(xs);
    const meanY = mean(ys);
    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      const dx = xs[i] - meanX;
      num += dx * (ys[i] - meanY);
      den += dx * dx;
    }
    const slope = den > 0 ? num / den : 0;
    const intercept = meanY - slope * meanX;

    const residuals = xs.map((x, i) => ys[i] - (intercept + slope * x));
    const variance =
      residuals.reduce((acc, r) => acc + r * r, 0) / Math.max(1, n - 2);
    const sigma = Math.sqrt(variance) || 0.15;

    const lastPredLog = intercept + slope * (n - 1);
    const fairValue = round(Math.exp(lastPredLog), 2);
    const fairGapPct = round(((price - fairValue) / fairValue) * 100, 2);
    const zScore = round((Math.log(price) - lastPredLog) / sigma, 2);
    const cagr10yPct = round((Math.exp(slope * 52) - 1) * 100, 1);

    const bandMinus2 = round(Math.exp(lastPredLog - 2 * sigma), 2);
    const bandMinus1 = round(Math.exp(lastPredLog - sigma), 2);
    const bandPlus1 = round(Math.exp(lastPredLog + sigma), 2);
    const bandPlus2 = round(Math.exp(lastPredLog + 2 * sigma), 2);

    // Build downsampled 10Y chart series (~105 points, always including latest bar)
    const step = Math.max(1, Math.floor(n / 100));
    const chartSeries: QqqValuationChartPoint[] = [];
    for (let i = 0; i < n; i++) {
      if (i % step !== 0 && i !== n - 1) continue;
      const predLog = intercept + slope * i;
      let w200: number | null = null;
      if (i >= 199) {
        w200 = round(mean(weeklyCloses.slice(i - 199, i + 1)), 2);
      }
      chartSeries.push({
        date: wBars[i].date.slice(0, 7),
        price: round(wBars[i].c, 2),
        fair: round(Math.exp(predLog), 2),
        plus1: round(Math.exp(predLog + sigma), 2),
        minus1: round(Math.exp(predLog - sigma), 2),
        sma200w: w200,
      });
    }

    // Macro rates & VIX
    const rawTnx = tnxRes?.bars?.length
      ? tnxRes.bars[tnxRes.bars.length - 1].c
      : 4.35;
    const us10y = round(rawTnx > 20 ? rawTnx / 10 : rawTnx, 2);
    const vix = vixRes?.bars?.length
      ? round(vixRes.bars[vixRes.bars.length - 1].c, 2)
      : 18.0;

    // P/E & ERP
    const peTrailing = peRes ? peRes.pe : round(price / 26.2, 2);
    const peSource = peRes ? peRes.source : "價格推算值";
    const peForwardEst = round(peTrailing * 0.87, 2);
    const impliedEps = round(price / peTrailing, 2);
    const pe10yLow = 19.5;
    const pe10yMedian = 27.5;
    const pe10yHigh = 37.5;
    const pePercentile = Math.round(
      clamp(((peTrailing - pe10yLow) / (pe10yHigh - pe10yLow)) * 100, 0, 100)
    );
    const earningsYieldPct = round(100 / peTrailing, 2);
    const erpPct = round(earningsYieldPct - us10y, 2);

    // 4-Dimension Composite Score (0-100, higher = cheaper / more attractive)
    const peScore = Math.round(clamp(100 - pePercentile, 0, 100));
    const channelScore = Math.round(clamp(50 - zScore * 25, 0, 100));
    const ma200dScore = clamp(65 - bias200dPct * 2.2, 0, 100);
    const ma200wScore = clamp(85 - bias200wPct * 1.1, 0, 100);
    const maScore = Math.round((ma200dScore + ma200wScore) / 2);
    const erpScore = Math.round(clamp(52.5 + erpPct * 21.25, 0, 100));

    const score = Math.round(
      peScore * 0.3 + channelScore * 0.25 + maScore * 0.25 + erpScore * 0.2
    );

    let tier: QqqValuationPayload["tier"] = "fair";
    let verdictTitle = "合理中性・紀律定投";
    let verdictSummary =
      "QQQ 估值處於近 10 年合理區間，盈利增速與利率成本大致平衡。";
    let actionGuide =
      "維持既有月供節奏（1.0×），保留現金待回測 200 日線或 P/E < 22x 再啟動加碼。";

    if (score >= 72) {
      tier = "deep-value";
      verdictTitle = "深度低估・黃金買點";
      verdictSummary =
        "P/E 分位、10 年通道與均線安全墊同步出現顯著折價，歷史勝率極高。";
      actionGuide =
        "分批啟動左側加碼（1.5×–2.0× 月供），優先配置 QQQ／QQQM 核心部位。";
    } else if (score >= 54) {
      tier = "attractive";
      verdictTitle = "合理偏低・分批吸納";
      verdictSummary =
        "本益比低於近 10 年中位數，具備不錯的中長期性價比與安全邊際。";
      actionGuide =
        "適合逢回檔分批吸納（1.1×–1.25×），可搭配 QQQI 現金流或紀律定投。";
    } else if (score < 36) {
      tier = "expensive";
      verdictTitle = "估值偏貴・嚴控追高";
      verdictSummary =
        "價格顯著高於 10 年回歸中軸且風險溢價偏薄，短線回撤風險上升。";
      actionGuide =
        "嚴禁重倉追高與開高槓桿（TQQQ），維持基本底倉定投並提高現金比例。";
    }

    const statusOf = (s: number): "cheap" | "fair" | "expensive" =>
      s >= 62 ? "cheap" : s >= 42 ? "fair" : "expensive";

    const dimensions: QqqValuationDimension[] = [
      {
        key: "pe",
        label: "歷史 P/E 分位",
        score: peScore,
        weightPct: 30,
        reading: `${peTrailing}x（${pePercentile}% 分位）`,
        status: statusOf(peScore),
        note:
          peTrailing <= pe10yMedian
            ? `低於近 10 年中位數 ${pe10yMedian}x，估值具支撐`
            : `高於近 10 年中位數 ${pe10yMedian}x，需依賴 EPS 高成長消化`,
      },
      {
        key: "channel",
        label: "10 年回歸通道",
        score: channelScore,
        weightPct: 25,
        reading: `${zScore >= 0 ? "+" : ""}${zScore}σ（公允 $${fairValue}）`,
        status: statusOf(channelScore),
        note:
          fairGapPct <= 0
            ? `低於 10 年對數成長公允線 ${Math.abs(fairGapPct)}%`
            : `高於 10 年對數成長公允線 +${fairGapPct}%`,
      },
      {
        key: "ma",
        label: "均線乖離安全墊",
        score: maScore,
        weightPct: 25,
        reading: `200D ${bias200dPct >= 0 ? "+" : ""}${bias200dPct}% · 200W ${
          bias200wPct >= 0 ? "+" : ""
        }${bias200wPct}%`,
        status: statusOf(maScore),
        note:
          bias200dPct <= 0
            ? "跌破年線具備左側安全墊"
            : bias200dPct > 15
            ? "年線正乖離偏大，留意均值回歸"
            : "位於年線上方，多頭乖離溫和",
      },
      {
        key: "erp",
        label: "股權風險溢價 ERP",
        score: erpScore,
        weightPct: 20,
        reading: `${erpPct >= 0 ? "+" : ""}${erpPct}%（美債 ${us10y}%）`,
        status: statusOf(erpScore),
        note: `盈餘殖利率 ${earningsYieldPct}% − 美債 10Y ${us10y}%`,
      },
    ];

    const payload: QqqValuationPayload = {
      ok: true,
      isLive: true,
      marketDate,
      fetchedAt: new Date().toISOString(),
      price,
      prevClose,
      changePct,
      high52w,
      low52w,
      dd52wPct,
      rsi14,
      vix,
      peTrailing,
      peForwardEst,
      peSource,
      impliedEps,
      pe10yMedian,
      pe10yLow,
      pe10yHigh,
      pePercentile,
      earningsYieldPct,
      us10y,
      erpPct,
      sma50d,
      sma200d,
      bias200dPct,
      sma200w,
      bias200wPct,
      fairValue,
      fairGapPct,
      zScore,
      cagr10yPct,
      bandMinus2,
      bandMinus1,
      bandPlus1,
      bandPlus2,
      score,
      tier,
      verdictTitle,
      verdictSummary,
      actionGuide,
      dimensions,
      chartSeries,
    };

    cached = { ts: Date.now(), data: payload };
    return NextResponse.json(payload, { headers: NO_STORE_HEADERS });
  } catch {
    return NextResponse.json(buildFallbackPayload(), { headers: NO_STORE_HEADERS });
  }
}
