import type {
  DailySignalSnapshot,
  MonthlyTickerPoint,
} from "@/app/api/qqq-workbench/route";

/* ================================================================
   Types
   ================================================================ */

export interface MarketRow {
  ym: string;
  qqq: number;
  qqqi: number;
  qqqm: number;
  tqqq: number;
  qqqiDiv: number;
  qqqDiv: number;
  qqqmDiv: number;
  tqqqDiv: number;
  bgf: number;
  bgfDiv: number;
  isProjected?: boolean;
}

export interface RiskMetrics {
  finalVal: number;
  retPct: number;
  cagr: number;
  vol: number;
  sharpe: number;
  sortino: number;
  maxDd: number;
  calmar: number;
  income: number;
  fees: number;
  monthlyRets: number[];
}

export interface TierInput {
  dd: number;
  pct: number;
}

export interface NormalizedTier {
  dd: number;
  pct: number;
  rawPct: number;
  qWeight: number;
  tWeight: number;
}

export interface CustomBacktestParams {
  startMonth: string;
  initialCapital: number;
  useDca: boolean;
  monthlyDca: number;
  dcaMode: "standard" | "dipBoost" | "growthTilt";
  qqqPct: number;
  qqqmPct: number;
  futureShock: number;
  rebalanceFreq: "quarterly" | "semiannual" | "none";
  usePyramid: boolean;
  reservePoolPct: number;
  tierInputs: [TierInput, TierInput, TierInput, TierInput];
  useDivToDip: boolean;
  useTqqqCc: boolean;
  ccCycleDays: 7 | 30;
  ccOtm: number;
  ccCov: number;
  useSma200: boolean;
  useTax30: boolean;
  useFutuFees: boolean;
  include2022: boolean;
}

export interface ScorecardRow extends RiskMetrics {
  name: string;
  shortName: string;
  color: string;
  tag: "" | "highlight-qmtq" | "highlight-dip" | "highlight-bgf";
}

export interface FeeBreakdownRow {
  name: string;
  invested: number;
  er: string;
  stockTrades: number;
  stockFees: number;
  optTrades: number;
  optFees: number;
  taxPaid: number;
}

export interface CustomBacktestResult {
  series: MarketRow[];
  labels: string[];
  curveQ: number[];
  curveI: number[];
  curveM: number[];
  curveT: number[];
  curveB: number[];
  curveBase: number[];
  curveDip: number[];
  curveQmTq: number[];
  triggerPoints: Array<number | null>;
  monthlyQqqiCash: number[];
  monthlyTqqqPrem: number[];
  cumDivPctCost: number[];
  ddQ: number[];
  ddI: number[];
  ddB: number[];
  ddDip: number[];
  ddQmTq: number[];
  triggerCount: number;
  scorecard: ScorecardRow[];
  feeBreakdown: FeeBreakdownRow[];
  hedgeMonths: number;
  customTiers: NormalizedTier[];
  rawTierSum: number;
  params: CustomBacktestParams;
  summary: {
    finalDip: number;
    finalBase: number;
    finalQmTq: number;
    diffVsBase: number;
    diffQmTqVsDip: number;
    totalInvested: number;
    totalReturnPct: number;
    totalQqqiDiv: number;
    totalDivsAll: number;
    lastMonthDiv: number;
    maxDdDip: number;
    maxDdQ: number;
    maxDdQmTq: number;
    pureCapitalGain: number;
  };
}

export interface ScenarioSnapshot {
  label: string;
  desc: string;
  totalInvested: number;
  dipFinal: number;
  dipRet: number;
  dipCagr: number;
  dipSharpe: number;
  dipDd: number;
  dipIncome: number;
  qmtqFinal: number;
  qmtqCagr: number;
  qmtqDd: number;
}

export interface SingleAssetResult extends RiskMetrics {
  key: "qqq" | "qqqm" | "qqqi" | "tqqq" | "bgf";
  name: string;
  sub: string;
  color: string;
  er: string;
  isUcits: boolean;
  invested: number;
  extraBear: number;
  totalFees: number;
  totalTax: number;
  curve: number[];
  ddCurve: number[];
}

export interface SingleBacktestResult {
  labels: string[];
  results: SingleAssetResult[];
  bearMonthsCount: number;
}

export interface OptDayRow {
  day: string;
  shortDay: string;
  invested: number;
  finalVal: number;
  ret: number;
  cost: number;
  win: number;
  best?: boolean;
  worst?: boolean;
}

export interface OptIndicatorRow {
  lbl: string;
  shortLbl: string;
  ret: number;
  profit: string;
  finalStr: string;
  color: string;
}

export interface OptAssetDataset {
  ticker: "QQQ" | "QQQM";
  yearsLabel: string;
  periodLabel: string;
  latestPrice: number;
  high52: number;
  dipPrice: number;
  hotPrice: number;
  expenseRatio: string;
  officialUrl: string;
  badgeText: string;
  chartBSub: string;
  tableSub: string;
  sopBoostText: string;
  sopBoostHighlight: string;
  yWinMin: number;
  yWinMax: number;
  yCostMin: number;
  yCostMax: number;
  xIndMin: number;
  xIndMax: number;
  days: OptDayRow[];
  indicators: OptIndicatorRow[];
}

export interface OptCheckerInputs {
  budget: number;
  dayOfMonth: number;
  price: number;
  high52: number;
  rsi: number;
  ma20Bias: number;
  vix: number;
  belowMa200: "above" | "below";
  /** 0-100 composite QQQ valuation score from /api/qqq-valuation */
  valuationScore?: number;
}

export type ToneKind = "emerald" | "sky" | "amber" | "rose" | "neutral";

export interface OptFactorResult {
  title: string;
  val: string;
  pts: number;
  maxPts: number;
  badge: string;
  tone: ToneKind;
}

export interface OptEvaluationResult {
  totalScore: number;
  estWinRate: number;
  valuationScore: number;
  valWinRatePct: number;
  valTierLabel: string;
  ddPct: number;
  rsiTag: string;
  mult: number;
  recAmt: number;
  estShares: number;
  verdictTitle: string;
  verdictDesc: string;
  tone: ToneKind;
  factors: OptFactorResult[];
}

/* ================================================================
   1. GROUNDED DATASETS (Feb 2024 – Nov 2026 + 2022 Bear Overlay)
   ================================================================ */

export const FALLBACK_LIVE_SERIES: MarketRow[] = [
  { ym: "2024-02", qqq: 436.78, qqqi: 50.54, qqqm: 179.81, tqqq: 29.81, qqqiDiv: 0.5939, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 8.68, bgfDiv: 0.058 },
  { ym: "2024-03", qqq: 444.01, qqqi: 51.07, qqqm: 183.59, tqqq: 30.78, qqqiDiv: 0.6045, qqqDiv: 0.62, qqqmDiv: 0.27, tqqqDiv: 0.07, bgf: 8.8, bgfDiv: 0.059 },
  { ym: "2024-04", qqq: 431.0, qqqi: 49.35, qqqm: 177.35, tqqq: 24.74, qqqiDiv: 0.5867, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 8.66, bgfDiv: 0.058 },
  { ym: "2024-05", qqq: 457.95, qqqi: 50.69, qqqm: 188.48, tqqq: 32.67, qqqiDiv: 0.6129, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 8.86, bgfDiv: 0.059 },
  { ym: "2024-06", qqq: 479.11, qqqi: 51.61, qqqm: 197.11, tqqq: 36.91, qqqiDiv: 0.6233, qqqDiv: 0.76, qqqmDiv: 0.31, tqqqDiv: 0.08, bgf: 8.98, bgfDiv: 0.06 },
  { ym: "2024-07", qqq: 462.97, qqqi: 49.61, qqqm: 190.55, tqqq: 32.54, qqqiDiv: 0.6186, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 8.94, bgfDiv: 0.06 },
  { ym: "2024-08", qqq: 476.27, qqqi: 50.73, qqqm: 196.08, tqqq: 34.31, qqqiDiv: 0.6443, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.08, bgfDiv: 0.061 },
  { ym: "2024-09", qqq: 486.75, qqqi: 51.23, qqqm: 200.32, tqqq: 35.07, qqqiDiv: 0.6022, qqqDiv: 0.68, qqqmDiv: 0.29, tqqqDiv: 0.08, bgf: 9.16, bgfDiv: 0.061 },
  { ym: "2024-10", qqq: 487.43, qqqi: 50.98, qqqm: 200.6, tqqq: 37.37, qqqiDiv: 0.6098, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.08, bgfDiv: 0.061 },
  { ym: "2024-11", qqq: 509.74, qqqi: 52.47, qqqm: 209.8, tqqq: 39.95, qqqiDiv: 0.6116, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.24, bgfDiv: 0.062 },
  { ym: "2024-12", qqq: 518.66, qqqi: 53.17, qqqm: 213.54, tqqq: 42.33, qqqiDiv: 0.6216, qqqDiv: 0.78, qqqmDiv: 0.34, tqqqDiv: 0.1, bgf: 9.18, bgfDiv: 0.062 },
  { ym: "2025-01", qqq: 522.29, qqqi: 52.92, qqqm: 214.99, tqqq: 41.36, qqqiDiv: 0.6241, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.32, bgfDiv: 0.062 },
  { ym: "2025-02", qqq: 526.08, qqqi: 53.44, qqqm: 216.61, tqqq: 41.86, qqqiDiv: 0.6138, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.38, bgfDiv: 0.063 },
  { ym: "2025-03", qqq: 468.94, qqqi: 47.44, qqqm: 193.08, tqqq: 28.67, qqqiDiv: 0.5867, qqqDiv: 0.65, qqqmDiv: 0.28, tqqqDiv: 0.08, bgf: 9.12, bgfDiv: 0.061 },
  { ym: "2025-04", qqq: 422.67, qqqi: 43.22, qqqm: 174.28, tqqq: 20.55, qqqiDiv: 0.5309, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 8.76, bgfDiv: 0.059 },
  { ym: "2025-05", qqq: 519.11, qqqi: 50.36, qqqm: 213.75, tqqq: 35.0, qqqiDiv: 0.6374, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.18, bgfDiv: 0.062 },
  { ym: "2025-06", qqq: 548.09, qqqi: 51.82, qqqm: 225.59, tqqq: 40.71, qqqiDiv: 0.6282, qqqDiv: 0.72, qqqmDiv: 0.31, tqqqDiv: 0.09, bgf: 9.34, bgfDiv: 0.063 },
  { ym: "2025-07", qqq: 553.88, qqqi: 51.78, qqqm: 228.02, tqqq: 41.46, qqqiDiv: 0.6366, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.42, bgfDiv: 0.063 },
  { ym: "2025-08", qqq: 570.4, qqqi: 52.73, qqqm: 234.81, tqqq: 44.68, qqqiDiv: 0.6285, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.52, bgfDiv: 0.064 },
  { ym: "2025-09", qqq: 599.35, qqqi: 54.62, qqqm: 246.79, tqqq: 51.49, qqqiDiv: 0.6411, qqqDiv: 0.69, qqqmDiv: 0.3, tqqqDiv: 0.11, bgf: 9.6, bgfDiv: 0.064 },
  { ym: "2025-10", qqq: 629.07, qqqi: 55.52, qqqm: 258.96, tqqq: 58.36, qqqiDiv: 0.6445, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.68, bgfDiv: 0.065 },
  { ym: "2025-11", qqq: 590.07, qqqi: 52.55, qqqm: 242.92, tqqq: 47.48, qqqiDiv: 0.6304, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.5, bgfDiv: 0.064 },
  { ym: "2025-12", qqq: 623.89, qqqi: 54.56, qqqm: 256.88, tqqq: 55.31, qqqiDiv: 0.6413, qqqDiv: 0.73, qqqmDiv: 0.33, tqqqDiv: 0.12, bgf: 9.56, bgfDiv: 0.064 },
  { ym: "2026-01", qqq: 622.72, qqqi: 53.87, qqqm: 256.4, tqqq: 54.38, qqqiDiv: 0.6359, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.52, bgfDiv: 0.064 },
  { ym: "2026-02", qqq: 607.29, qqqi: 52.43, qqqm: 250.06, tqqq: 49.52, qqqiDiv: 0.614, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.38, bgfDiv: 0.063 },
  { ym: "2026-03", qqq: 562.58, qqqi: 48.49, qqqm: 231.61, tqqq: 38.78, qqqiDiv: 0.6089, qqqDiv: 0.68, qqqmDiv: 0.31, tqqqDiv: 0.11, bgf: 9.05, bgfDiv: 0.061 },
  { ym: "2026-04", qqq: 648.85, qqqi: 53.89, qqqm: 267.13, tqqq: 58.59, qqqiDiv: 0.6297, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.46, bgfDiv: 0.064 },
  { ym: "2026-05", qqq: 738.31, qqqi: 57.22, qqqm: 303.96, tqqq: 84.56, qqqiDiv: 0.6589, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.82, bgfDiv: 0.065 },
  { ym: "2026-06", qqq: 740.62, qqqi: 56.75, qqqm: 304.52, tqqq: 82.87, qqqiDiv: 0.6572, qqqDiv: 0.74, qqqmDiv: 0.33, tqqqDiv: 0.15, bgf: 9.92, bgfDiv: 0.066 },
  { ym: "2026-07", qqq: 687.99, qqqi: 53.04, qqqm: 283.29, tqqq: 64.62, qqqiDiv: 0.6346, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.74, bgfDiv: 0.065 },
  { ym: "2026-08", qqq: 713.44, qqqi: 54.24, qqqm: 293.76, tqqq: 71.17, qqqiDiv: 0.6518, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 10.1, bgfDiv: 0.066 },
  { ym: "2026-09", qqq: 744.5, qqqi: 55.76, qqqm: 306.54, tqqq: 79.6, qqqiDiv: 0.6339, qqqDiv: 0.7, qqqmDiv: 0.31, tqqqDiv: 0.16, bgf: 9.96, bgfDiv: 0.066 },
  { ym: "2026-10", qqq: 704.4, qqqi: 52.59, qqqm: 290.06, tqqq: 66.29, qqqiDiv: 0.6343, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.72, bgfDiv: 0.066 },
  { ym: "2026-11", qqq: 650.99, qqqi: 48.59, qqqm: 268.05, tqqq: 48.85, qqqiDiv: 0.5838, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.51, bgfDiv: 0.066 },
];

export const BEAR_2022_OVERLAY: MarketRow[] = [
  { ym: "2022-01(壓力)", qqq: 351.8, qqqi: 43.8, qqqm: 144.8, tqqq: 28.19, qqqiDiv: 0.52, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.65, bgfDiv: 0.058 },
  { ym: "2022-02(壓力)", qqq: 341.51, qqqi: 42.35, qqqm: 140.58, tqqq: 25.22, qqqiDiv: 0.5, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.46, bgfDiv: 0.057 },
  { ym: "2022-03(壓力)", qqq: 359.35, qqqi: 43.7, qqqm: 147.92, tqqq: 28.47, qqqiDiv: 0.51, qqqDiv: 0.5, qqqmDiv: 0.21, tqqqDiv: 0.0, bgf: 9.58, bgfDiv: 0.058 },
  { ym: "2022-04(壓力)", qqq: 313.25, qqqi: 38.45, qqqm: 128.95, tqqq: 18.27, qqqiDiv: 0.45, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.12, bgfDiv: 0.056 },
  { ym: "2022-05(壓力)", qqq: 306.2, qqqi: 37.3, qqqm: 126.05, tqqq: 16.07, qqqiDiv: 0.44, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 9.06, bgfDiv: 0.055 },
  { ym: "2022-06(壓力)", qqq: 274.69, qqqi: 33.65, qqqm: 113.09, tqqq: 11.34, qqqiDiv: 0.4, qqqDiv: 0.52, qqqmDiv: 0.22, tqqqDiv: 0.0, bgf: 8.55, bgfDiv: 0.053 },
  { ym: "2022-07(壓力)", qqq: 315.46, qqqi: 37.1, qqqm: 129.88, tqqq: 16.68, qqqiDiv: 0.44, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 8.92, bgfDiv: 0.055 },
  { ym: "2022-08(壓力)", qqq: 307.44, qqqi: 35.95, qqqm: 126.58, tqqq: 15.12, qqqiDiv: 0.42, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 8.7, bgfDiv: 0.054 },
  { ym: "2022-09(壓力)", qqq: 267.26, qqqi: 31.65, qqqm: 110.04, tqqq: 9.66, qqqiDiv: 0.37, qqqDiv: 0.54, qqqmDiv: 0.23, tqqqDiv: 0.03, bgf: 8.18, bgfDiv: 0.051 },
  { ym: "2022-10(壓力)", qqq: 275.42, qqqi: 32.15, qqqm: 113.4, tqqq: 10.29, qqqiDiv: 0.38, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 8.36, bgfDiv: 0.052 },
  { ym: "2022-11(壓力)", qqq: 286.92, qqqi: 33.1, qqqm: 118.14, tqqq: 11.13, qqqiDiv: 0.39, qqqDiv: 0.0, qqqmDiv: 0.0, tqqqDiv: 0.0, bgf: 8.56, bgfDiv: 0.053 },
  { ym: "2022-12(壓力)", qqq: 266.28, qqqi: 30.85, qqqm: 109.65, tqqq: 8.65, qqqiDiv: 0.36, qqqDiv: 0.57, qqqmDiv: 0.24, tqqqDiv: 0.04, bgf: 8.24, bgfDiv: 0.052 },
  { ym: "2023-06(修復)", qqq: 362.54, qqqi: 38.9, qqqm: 149.28, tqqq: 19.48, qqqiDiv: 0.46, qqqDiv: 0.62, qqqmDiv: 0.26, tqqqDiv: 0.05, bgf: 8.62, bgfDiv: 0.056 },
  { ym: "2023-12(修復)", qqq: 409.52, qqqi: 42.6, qqqm: 168.62, tqqq: 25.35, qqqiDiv: 0.5, qqqDiv: 0.66, qqqmDiv: 0.28, tqqqDiv: 0.06, bgf: 8.88, bgfDiv: 0.058 },
];

export const OPT_DATASETS: Record<"QQQ" | "QQQM", OptAssetDataset> = {
  QQQ: {
    ticker: "QQQ",
    yearsLabel: "11 年",
    periodLabel: "2016/01 至 2026/11（131 個月）",
    latestPrice: 666.26,
    high52: 762.86,
    dipPrice: 619.4,
    hotPrice: 758.9,
    expenseRatio: "0.18%",
    officialUrl: "https://www.invesco.com/qqq-etf/en/home.html",
    badgeText:
      "11 年 131 個月實證：每月 1 日勝率 64.1%（+193.70%）領先月底 28 日（34.4%）· 雙軌加碼多賺 +$50,318",
    chartBSub:
      "11 年長週期實證：月初 1 日定投回報率最高（+193.57%）；雙軌 2× 加碼因熊市加倉本金擴大，絕對淨利暴增 +$50,318（期末 $463,896）",
    tableSub:
      "11 年跨牛熊實證：每月 1 日勝率 64.1%（+193.70%）單調遞減至 28 日 34.4%（+190.69%），愈早入場複利優勢愈顯著",
    sopBoostText: "11 年實測絕對淨利由 $253,578 躍升至 ",
    sopBoostHighlight: "$303,896（多賺 +$50,318）",
    yWinMin: 25,
    yWinMax: 70,
    yCostMin: 226.2,
    yCostMax: 229.8,
    xIndMin: 185,
    xIndMax: 196,
    days: [
      { day: "每月 1 日", shortDay: "1日", invested: 131000, finalVal: 384753, ret: 193.7, cost: 226.85, win: 64.1, best: true },
      { day: "每月 5 日", shortDay: "5日", invested: 131000, finalVal: 383436, ret: 192.7, cost: 227.63, win: 57.3 },
      { day: "每月 10 日", shortDay: "10日", invested: 131000, finalVal: 383075, ret: 192.42, cost: 227.84, win: 49.6 },
      { day: "每月 15 日", shortDay: "15日", invested: 131000, finalVal: 382737, ret: 192.17, cost: 228.04, win: 44.3 },
      { day: "每月 20 日", shortDay: "20日", invested: 131000, finalVal: 381988, ret: 191.59, cost: 228.49, win: 38.9 },
      { day: "每月 25 日", shortDay: "25日", invested: 131000, finalVal: 380814, ret: 190.7, cost: 229.19, win: 34.4 },
      { day: "每月 28 日", shortDay: "28日", invested: 131000, finalVal: 380804, ret: 190.69, cost: 229.2, win: 34.4, worst: true },
    ],
    indicators: [
      { lbl: "無腦固定每月 1 日定投", shortLbl: "固定每月1日", ret: 193.57, profit: "$253,578", finalStr: "$384,578", color: "#38BDF8" },
      { lbl: "月內 RSI<45 / MA20 靈活視窗", shortLbl: "RSI/MA20視窗", ret: 192.83, profit: "$252,612", finalStr: "$383,612", color: "#10B981" },
      { lbl: "純等跌才買（僅買入 63 次）", shortLbl: "純等跌才買", ret: 191.18, profit: "$250,445", finalStr: "$381,445", color: "#64748B" },
      { lbl: "無腦固定每月 25 日定投", shortLbl: "固定每月25日", ret: 190.56, profit: "$249,638", finalStr: "$380,638", color: "#60A5FA" },
      { lbl: "雙軌回撤／200日線 2×加碼 (淨利+$50k)", shortLbl: "雙軌2×加碼", ret: 189.93, profit: "$303,896", finalStr: "$463,896", color: "#F59E0B" },
    ],
  },
  QQQM: {
    ticker: "QQQM",
    yearsLabel: "5 年",
    periodLabel: "2022/01 至 2026/11（58 個月）",
    latestPrice: 274.35,
    high52: 314.12,
    dipPrice: 255.0,
    hotPrice: 312.5,
    expenseRatio: "0.15%",
    officialUrl: "https://www.invesco.com/us/en/financial-products/etfs/invesco-nasdaq-100-etf.html",
    badgeText:
      "5 年 58 個月實證：每月 1–5 日勝率最高（55.2%–56.9%）· 雙軌 2× 加碼總回報達 +73.05%（大勝 +14.1%）",
    chartBSub:
      "實證結果：「純等跌才買」因踏空墊底；「基礎月供不中斷 ＋ 回撤/200日線倍數加碼」大勝固定定投 +14.1%",
    tableSub:
      "每月 1–5 日勝率最高（55.2%–56.9%），15 日最差（44.8%）；全月差距僅 0.61%，切忌為挑日子而踏空",
    sopBoostText: "5 年實測可提升總回報 ",
    sopBoostHighlight: "+14.1%（達 +73.05%）",
    yWinMin: 30,
    yWinMax: 65,
    yCostMin: 171.8,
    yCostMax: 173.0,
    xIndMin: 50,
    xIndMax: 78,
    days: [
      { day: "每月 1 日", shortDay: "1日", invested: 58000, finalVal: 92222, ret: 59.0, cost: 172.54, win: 55.2 },
      { day: "每月 5 日", shortDay: "5日", invested: 58000, finalVal: 92473, ret: 59.44, cost: 172.07, win: 56.9, best: true },
      { day: "每月 10 日", shortDay: "10日", invested: 58000, finalVal: 92329, ret: 59.19, cost: 172.34, win: 48.3 },
      { day: "每月 15 日", shortDay: "15日", invested: 58000, finalVal: 92122, ret: 58.83, cost: 172.73, win: 44.8, worst: true },
      { day: "每月 20 日", shortDay: "20日", invested: 58000, finalVal: 92415, ret: 59.34, cost: 172.18, win: 51.7 },
      { day: "每月 25 日", shortDay: "25日", invested: 58000, finalVal: 92369, ret: 59.26, cost: 172.27, win: 39.7 },
      { day: "每月 28 日", shortDay: "28日", invested: 58000, finalVal: 92304, ret: 59.14, cost: 172.39, win: 37.9 },
    ],
    indicators: [
      { lbl: "雙軌回撤／200日線 2×加碼", shortLbl: "雙軌2×加碼", ret: 73.05, profit: "$59,174", finalStr: "$140,174", color: "#F59E0B" },
      { lbl: "月內 RSI<45 / MA20 靈活視窗", shortLbl: "RSI/MA20視窗", ret: 59.81, profit: "$34,692", finalStr: "$92,692", color: "#10B981" },
      { lbl: "無腦固定每月 25 日定投", shortLbl: "固定每月25日", ret: 59.18, profit: "$34,326", finalStr: "$92,326", color: "#38BDF8" },
      { lbl: "無腦固定每月 1 日定投", shortLbl: "固定每月1日", ret: 58.93, profit: "$34,180", finalStr: "$92,180", color: "#60A5FA" },
      { lbl: "純等跌才買（僅買入 35 次）", shortLbl: "純等跌才買", ret: 58.28, profit: "$33,804", finalStr: "$91,804", color: "#64748B" },
    ],
  },
};

export const DEFAULT_CUSTOM_PARAMS: CustomBacktestParams = {
  startMonth: "2024-02",
  initialCapital: 100000,
  useDca: true,
  monthlyDca: 1000,
  dcaMode: "standard",
  qqqPct: 50,
  qqqmPct: 70,
  futureShock: 0,
  rebalanceFreq: "quarterly",
  usePyramid: true,
  reservePoolPct: 25,
  tierInputs: [
    { dd: -10, pct: 15 },
    { dd: -15, pct: 25 },
    { dd: -20, pct: 30 },
    { dd: -30, pct: 30 },
  ],
  useDivToDip: true,
  useTqqqCc: true,
  ccCycleDays: 7,
  ccOtm: 0.12,
  ccCov: 0.5,
  useSma200: false,
  useTax30: false,
  useFutuFees: true,
  include2022: false,
};

/* ================================================================
   2. FORMATTERS & MERGE LIVE MONTHLY DATA
   ================================================================ */

export function fmtUsd(n: number): string {
  return (n < 0 ? "-$" : "$") + Math.round(Math.abs(n)).toLocaleString("en-US");
}

export function mergeMonthlyApiSeries(monthly: {
  QQQ: Record<string, MonthlyTickerPoint>;
  QQQI: Record<string, MonthlyTickerPoint>;
  QQQM: Record<string, MonthlyTickerPoint>;
  TQQQ: Record<string, MonthlyTickerPoint>;
}): MarketRow[] | null {
  const { QQQ: pQ, QQQI: pI, QQQM: pM, TQQQ: pT } = monthly;
  const sharedYms = Object.keys(pQ)
    .filter((ym) => pI[ym] && pM[ym] && pT[ym])
    .sort();
  if (sharedYms.length < 10) return null;

  return sharedYms.map((ym) => {
    const fb = FALLBACK_LIVE_SERIES.find((f) => f.ym === ym);
    return {
      ym,
      qqq: pQ[ym].close,
      qqqi: pI[ym].close,
      qqqm: pM[ym].close,
      tqqq: pT[ym].close,
      qqqiDiv:
        pI[ym].div > 0
          ? pI[ym].div
          : Number((pI[ym].close * 0.0118).toFixed(4)),
      qqqDiv: pQ[ym].div,
      qqqmDiv: pM[ym].div,
      tqqqDiv: pT[ym].div,
      bgf: fb?.bgf ?? 9.51,
      bgfDiv: fb?.bgfDiv ?? 0.066,
    };
  });
}

/* ================================================================
   3. BLACK-SCHOLES, FUTU FEES, SERIES BUILDER & RISK METRICS
   ================================================================ */

function normCdf(x: number): number {
  const a1 = 0.254829592;
  const a2 = -0.284496736;
  const a3 = 1.421413741;
  const a4 = -1.453152027;
  const a5 = 1.061405429;
  const p = 0.3275911;
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x) / Math.sqrt(2);
  const t = 1 / (1 + p * ax);
  const y =
    1 -
    (((((a5 * t + a4) * t + a3) * t + a2) * t + a1) * t) * Math.exp(-ax * ax);
  return 0.5 * (1 + sign * y);
}

function bsCallPrice(
  S: number,
  K: number,
  T: number,
  r: number,
  sigma: number
): number {
  if (T <= 0 || sigma <= 0) return Math.max(0, S - K);
  const d1 =
    (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
  const d2 = d1 - sigma * Math.sqrt(T);
  return S * normCdf(d1) - K * Math.exp(-r * T) * normCdf(d2);
}

function estimateTqqqIv(ddPct: number): number {
  if (ddPct > -5) return 0.55;
  if (ddPct > -15) return 0.68;
  if (ddPct > -25) return 0.82;
  return 0.95;
}

export function calcFutuStockFee(
  usdAmt: number,
  price: number,
  enabled: boolean
): number {
  if (!enabled || usdAmt <= 0 || price <= 0) return 0;
  const shares = usdAmt / price;
  if (shares < 1) return 0; // Futu HK sub-1-share fractional order: $0 commission
  const comm = Math.max(0.99, shares * 0.0049);
  const plat = Math.max(1.0, shares * 0.005);
  return comm + plat;
}

export function calcFutuOptFee(coveredShares: number, enabled: boolean): number {
  if (!enabled || coveredShares <= 0) return 0;
  const contracts = Math.max(1, Math.round(coveredShares / 100));
  const comm = Math.max(1.99, contracts * 0.65);
  const plat = contracts * 0.3;
  return comm + plat;
}

export function buildSeries(
  liveMarketSeries: MarketRow[],
  startMonth: string,
  include2022: boolean,
  futureShockPct: number
): MarketRow[] {
  let filtered = liveMarketSeries.filter((r) => r.ym >= startMonth);
  if (filtered.length < 3) filtered = liveMarketSeries.slice();

  let base: MarketRow[] = [];
  if (include2022 && filtered.length > 0) {
    const sQ = filtered[0].qqq / 409.52;
    const sI = filtered[0].qqqi / 42.6;
    const sM = filtered[0].qqqm / 168.62;
    const sT = filtered[0].tqqq / 25.35;
    const sB = filtered[0].bgf / 8.88;
    base = BEAR_2022_OVERLAY.map((d) => ({
      ym: d.ym,
      qqq: Number((d.qqq * sQ).toFixed(2)),
      qqqi: Number((d.qqqi * sI).toFixed(2)),
      qqqm: Number((d.qqqm * sM).toFixed(2)),
      tqqq: Number((d.tqqq * sT).toFixed(2)),
      bgf: Number((d.bgf * sB).toFixed(2)),
      qqqiDiv: Number((d.qqqiDiv * sI).toFixed(4)),
      qqqDiv: Number((d.qqqDiv * sQ).toFixed(4)),
      qqqmDiv: Number((d.qqqmDiv * sM).toFixed(4)),
      tqqqDiv: Number((d.tqqqDiv * sT).toFixed(4)),
      bgfDiv: Number((d.bgfDiv * sB).toFixed(4)),
      isProjected: false,
    }));
  }

  for (const row of filtered) base.push({ ...row, isProjected: false });

  if (futureShockPct !== 0 && base.length > 0) {
    const last = base[base.length - 1];
    const steps = 12;
    const monthlyQ = Math.pow(Math.max(0.2, 1 + futureShockPct / 100), 1 / steps) - 1;
    let curQ = last.qqq;
    let curI = last.qqqi;
    let curM = last.qqqm;
    let curT = last.tqqq;
    let curB = last.bgf;

    for (let m = 1; m <= steps; m++) {
      curQ = curQ * (1 + monthlyQ);
      curM = curM * (1 + monthlyQ + 0.0003 / 12);
      const iMove = monthlyQ >= 0 ? monthlyQ * 0.72 : monthlyQ * 0.9;
      curI = Math.max(5, curI * (1 + iMove));
      const tMove = Math.max(-0.55, monthlyQ * 2.85 - 0.0085);
      curT = Math.max(2, curT * (1 + tMove));
      const bMove = monthlyQ >= 0 ? monthlyQ * 0.42 : monthlyQ * 0.48;
      curB = Math.max(4, curB * (1 + bMove));

      base.push({
        ym: `未來+${m}月`,
        qqq: Number(curQ.toFixed(2)),
        qqqi: Number(curI.toFixed(2)),
        qqqm: Number(curM.toFixed(2)),
        tqqq: Number(curT.toFixed(2)),
        bgf: Number(curB.toFixed(2)),
        qqqiDiv: Number((curI * 0.0118).toFixed(4)),
        qqqDiv: m % 3 === 0 ? Number((curQ * 0.0012).toFixed(4)) : 0,
        qqqmDiv: m % 3 === 0 ? Number((curM * 0.00125).toFixed(4)) : 0,
        tqqqDiv: m % 3 === 0 ? Number((curT * 0.002).toFixed(4)) : 0,
        bgfDiv: Number((curB * 0.0067).toFixed(4)),
        isProjected: true,
      });
    }
  }
  return base;
}

export function computeRiskMetrics(
  equityCurve: number[],
  monthlyFlows: number[],
  totalInvested: number,
  maxDdPct: number,
  totalIncome: number,
  totalFees = 0
): RiskMetrics {
  const n = equityCurve.length;
  if (n < 2) {
    return {
      finalVal: 0,
      retPct: 0,
      cagr: 0,
      vol: 0,
      sharpe: 0,
      sortino: 0,
      maxDd: 0,
      calmar: 0,
      income: totalIncome,
      fees: totalFees,
      monthlyRets: [],
    };
  }

  const rets: number[] = [];
  for (let i = 1; i < n; i++) {
    const denom = Math.max(1, equityCurve[i - 1] + (monthlyFlows[i] || 0));
    rets.push(equityCurve[i] / denom - 1);
  }

  const years = rets.length / 12;
  const twrProd = rets.reduce((acc, r) => acc * (1 + r), 1);
  const cagr =
    years > 0 ? (Math.pow(Math.max(0.01, twrProd), 1 / years) - 1) * 100 : 0;
  const mean = rets.reduce((a, b) => a + b, 0) / rets.length;
  const variance =
    rets.reduce((a, b) => a + Math.pow(b - mean, 2), 0) /
    Math.max(1, rets.length - 1);
  const vol = Math.sqrt(variance) * Math.sqrt(12) * 100;
  const rf = 4.2;
  const sharpe = vol > 0.01 ? (cagr - rf) / vol : 0;
  const rfMonthly = rf / 100 / 12;
  const downSq =
    rets
      .map((r) => Math.min(0, r - rfMonthly))
      .reduce((a, b) => a + b * b, 0) / rets.length;
  const downDev = Math.sqrt(downSq) * Math.sqrt(12) * 100;
  const sortino = downDev > 0.01 ? (cagr - rf) / downDev : 0;
  const absDd = Math.abs(maxDdPct);
  const calmar = absDd > 0.1 ? cagr / absDd : cagr;
  const finalVal = equityCurve[n - 1];
  const retPct = totalInvested > 0 ? (finalVal / totalInvested - 1) * 100 : 0;

  return {
    finalVal,
    retPct,
    cagr,
    vol,
    sharpe,
    sortino,
    maxDd: maxDdPct,
    calmar,
    income: totalIncome,
    fees: totalFees,
    monthlyRets: rets,
  };
}

/* ================================================================
   4. PAGE 1 ENGINE: 5 STANDALONE ASSETS DCA + BULL/BEAR PREDICT
   ================================================================ */

export function runSingleAssetsBacktest(
  liveMarketSeries: MarketRow[],
  opts: {
    startMonth: string;
    initialCap: number;
    baseDca: number;
    bearMult: number;
    useFutu: boolean;
    useTax30: boolean;
    predictShock: number;
  }
): SingleBacktestResult {
  const { startMonth, initialCap, baseDca, bearMult, useFutu, useTax30, predictShock } =
    opts;
  const divKeep = useTax30 ? 0.7 : 1.0;
  const series = buildSeries(liveMarketSeries, startMonth, false, predictShock);

  const assets: Array<{
    key: "qqq" | "qqqm" | "qqqi" | "tqqq" | "bgf";
    divKey: "qqqDiv" | "qqqmDiv" | "qqqiDiv" | "tqqqDiv" | "bgfDiv";
    name: string;
    sub: string;
    color: string;
    er: string;
    isUcits: boolean;
  }> = [
    { key: "qqq", divKey: "qqqDiv", name: "QQQ", sub: "納指 100 基準", color: "#38BDF8", er: "0.18%", isUcits: false },
    { key: "qqqm", divKey: "qqqmDiv", name: "QQQM", sub: "低費率長線版", color: "#818CF8", er: "0.15%", isUcits: false },
    { key: "qqqi", divKey: "qqqiDiv", name: "QQQI", sub: "高息期權月派", color: "#10B981", er: "0.68%", isUcits: false },
    { key: "tqqq", divKey: "tqqqDiv", name: "TQQQ", sub: "3× 日內槓桿", color: "#E879F9", er: "0.78%", isUcits: false },
    { key: "bgf", divKey: "bgfDiv", name: "貝萊德高息 MDis", sub: "UCITS 0%稅 · $0佣", color: "#2DD4BF", er: "1.81%", isUcits: true },
  ];

  const state = assets.map(() => ({
    sh: 0,
    invested: 0,
    extraBearInvested: 0,
    divs: 0,
    fees: 0,
    tax: 0,
    peak: 0,
    maxDd: 0,
    curve: [] as number[],
    ddCurve: [] as number[],
  }));

  const labels: string[] = [];
  const flows: number[] = [];
  let rollingPeakQ = 0;
  let bearMonthsCount = 0;

  for (let i = 0; i < series.length; i++) {
    const row = series[i];
    if (row.qqq > rollingPeakQ) rollingPeakQ = row.qqq;
    const ddQ = rollingPeakQ > 0 ? (row.qqq / rollingPeakQ - 1) * 100 : 0;
    const isBearDip = ddQ <= -10;

    let contrib = 0;
    if (i === 0) {
      contrib = initialCap > 0 ? initialCap : baseDca;
    } else {
      contrib = isBearDip ? baseDca * bearMult : baseDca;
      if (isBearDip && bearMult > 1) bearMonthsCount++;
    }
    flows.push(contrib);
    labels.push(row.ym);

    assets.forEach((a, idx) => {
      const st = state[idx];
      const px = row[a.key];
      if (contrib > 0) {
        const fee = a.isUcits ? 0 : calcFutuStockFee(contrib, px, useFutu);
        const effFee = Math.min(fee, contrib * 0.5);
        st.fees += effFee;
        st.sh += Math.max(0, contrib - effFee) / px;
        st.invested += contrib;
        if (i > 0 && isBearDip && bearMult > 1) {
          st.extraBearInvested += contrib - baseDca;
        }
      }
      const grossDiv = st.sh * row[a.divKey];
      if (grossDiv > 0) {
        const netDiv = a.isUcits ? grossDiv : grossDiv * divKeep;
        if (!a.isUcits && useTax30) st.tax += grossDiv * 0.3;
        st.divs += netDiv;
        st.sh += netDiv / px;
      }
      const val = st.sh * px;
      st.peak = Math.max(st.peak, val);
      const curDd = st.peak > 0 ? (val / st.peak - 1) * 100 : 0;
      st.maxDd = Math.min(st.maxDd, curDd);
      st.curve.push(Math.round(val));
      st.ddCurve.push(Number(curDd.toFixed(2)));
    });
  }

  const results: SingleAssetResult[] = assets.map((a, idx) => {
    const st = state[idx];
    const m = computeRiskMetrics(
      st.curve,
      flows,
      st.invested,
      st.maxDd,
      st.divs,
      st.fees + st.tax
    );
    return {
      key: a.key,
      name: a.name,
      sub: a.sub,
      color: a.color,
      er: a.er,
      isUcits: a.isUcits,
      ...m,
      invested: st.invested,
      extraBear: st.extraBearInvested,
      totalFees: st.fees,
      totalTax: st.tax,
      curve: st.curve,
      ddCurve: st.ddCurve,
    };
  });

  return { labels, results, bearMonthsCount };
}

/* ================================================================
   5. PAGE 2 ENGINE: FULL 7-STRATEGY CUSTOM PORTFOLIO BACKTEST
   ================================================================ */

export function normalizeTiers(
  tierInputs: [TierInput, TierInput, TierInput, TierInput]
): { rawSum: number; tiers: NormalizedTier[] } {
  const weights = [
    { qWeight: 0.75, tWeight: 0.45 },
    { qWeight: 0.75, tWeight: 0.55 },
    { qWeight: 0.85, tWeight: 0.65 },
    { qWeight: 0.9, tWeight: 0.75 },
  ];
  const raw = tierInputs.map((t, i) => ({
    dd: Number.isFinite(t.dd) ? (t.dd > 0 ? -t.dd : t.dd) : -10 * (i + 1),
    pct: Math.max(0, Number.isFinite(t.pct) ? t.pct : 0),
    ...weights[i],
  }));
  const rawSum = Math.round(raw.reduce((s, r) => s + r.pct, 0));
  const denom = rawSum > 0 ? rawSum : 100;
  return {
    rawSum,
    tiers: raw.map((r) => ({
      dd: r.dd,
      pct: r.pct / denom,
      rawPct: r.pct,
      qWeight: r.qWeight,
      tWeight: r.tWeight,
    })),
  };
}

export function runCustomPortfoliosBacktest(
  liveMarketSeries: MarketRow[],
  params: CustomBacktestParams
): CustomBacktestResult {
  const {
    startMonth,
    initialCapital,
    useDca,
    monthlyDca,
    dcaMode,
    qqqPct,
    qqqmPct,
    futureShock,
    usePyramid,
    reservePoolPct,
    tierInputs,
    useDivToDip,
    useTqqqCc,
    ccCycleDays,
    ccOtm,
    ccCov,
    useSma200,
    useTax30,
    useFutuFees,
    rebalanceFreq,
    include2022,
  } = params;

  const series = buildSeries(liveMarketSeries, startMonth, include2022, futureShock);
  const { rawSum, tiers: customTiers } = normalizeTiers(tierInputs);

  const effMonthlyDca = useDca ? monthlyDca : 0;
  const wQ = qqqPct / 100;
  const wI = 1 - wQ;
  const wM = qqqmPct / 100;
  const wT = 1 - wM;
  const divKeep = useTax30 ? 0.7 : 1.0;

  const reserveRatio = usePyramid ? reservePoolPct / 100 : 0;
  const reserveTotal = initialCapital * reserveRatio;
  const initialInvest = initialCapital - reserveTotal;

  const mkFeeLog = () => ({
    stockTrades: 0,
    stockFees: 0,
    optTrades: 0,
    optFees: 0,
    taxPaid: 0,
  });

  const pQ = { sh: 0, invested: 0, divs: 0, fees: 0, log: mkFeeLog() };
  const pI = { sh: 0, invested: 0, divs: 0, fees: 0, log: mkFeeLog() };
  const pM = { sh: 0, invested: 0, divs: 0, fees: 0, log: mkFeeLog() };
  const pT = { sh: 0, invested: 0, divs: 0, fees: 0, log: mkFeeLog() };
  const pB = { sh: 0, invested: 0, divs: 0, fees: 0, log: mkFeeLog() };
  const pBase = { q: 0, i: 0, invested: 0, divs: 0, fees: 0, log: mkFeeLog() };
  const pDip = {
    q: 0,
    i: 0,
    cash: reserveTotal,
    invested: initialCapital,
    divsTotal: 0,
    qqqiDivsTotal: 0,
    fees: 0,
    log: mkFeeLog(),
  };
  const pQmTq = {
    m: 0,
    t: 0,
    cash: reserveTotal,
    tbillHedge: 0,
    invested: initialCapital,
    divsTotal: 0,
    ccPremTotal: 0,
    activeStrike: null as number | null,
    activeTShares: 0,
    hedgeMonths: 0,
    fees: 0,
    log: mkFeeLog(),
  };

  const buySh = (
    amt: number,
    px: number,
    tracker: { fees: number; log: ReturnType<typeof mkFeeLog> }
  ) => {
    if (amt <= 0 || px <= 0) return 0;
    const fee = calcFutuStockFee(amt, px, useFutuFees);
    const effFee = Math.min(fee, amt * 0.5);
    tracker.fees += effFee;
    tracker.log.stockTrades += 1;
    tracker.log.stockFees += effFee;
    return Math.max(0, amt - effFee) / px;
  };

  const tiersDip = customTiers.map((t) => ({ ...t, fired: false }));
  const tiersQmTq = customTiers.map((t) => ({ ...t, fired: false }));

  let rollingPeakQ = 0;
  const peakVal = { q: 0, i: 0, m: 0, t: 0, b: 0, dip: 0, qmtq: 0 };
  const maxDd = { q: 0, i: 0, m: 0, t: 0, b: 0, dip: 0, qmtq: 0 };

  const labels: string[] = [];
  const flows: number[] = [];
  const curveQ: number[] = [];
  const curveI: number[] = [];
  const curveM: number[] = [];
  const curveT: number[] = [];
  const curveB: number[] = [];
  const curveBase: number[] = [];
  const curveDip: number[] = [];
  const curveQmTq: number[] = [];
  const triggerPoints: Array<number | null> = [];
  const monthlyQqqiCash: number[] = [];
  const monthlyTqqqPrem: number[] = [];
  const cumDivPctCost: number[] = [];
  const ddQ: number[] = [];
  const ddI: number[] = [];
  const ddB: number[] = [];
  const ddDip: number[] = [];
  const ddQmTq: number[] = [];
  let triggerCount = 0;

  for (let idx = 0; idx < series.length; idx++) {
    const row = series[idx];
    const { qqq: qPx, qqqi: iPx, qqqm: mPx, tqqq: tPx, bgf: bPx } = row;

    if (qPx > rollingPeakQ) rollingPeakQ = qPx;
    const curDdPct = rollingPeakQ > 0 ? (qPx / rollingPeakQ - 1) * 100 : 0;

    const winStart = Math.max(0, idx - 9);
    let smaSum = 0;
    for (let k = winStart; k <= idx; k++) smaSum += series[k].qqq;
    const sma10 = smaSum / (idx - winStart + 1);
    const belowSma = useSma200 && idx >= 3 && qPx < sma10;

    if (pQmTq.tbillHedge > 0) pQmTq.tbillHedge *= 1 + 0.042 / 12;

    if (
      useTqqqCc &&
      ccCycleDays === 30 &&
      pQmTq.activeStrike !== null &&
      pQmTq.activeTShares > 0
    ) {
      if (tPx > pQmTq.activeStrike) {
        const intrinsic = (tPx - pQmTq.activeStrike) * pQmTq.activeTShares;
        pQmTq.t = Math.max(0, pQmTq.t - intrinsic / tPx);
      }
      pQmTq.activeStrike = null;
      pQmTq.activeTShares = 0;
    }

    if (idx === 0) {
      pQ.sh = buySh(initialCapital, qPx, pQ);
      pQ.invested = initialCapital;
      pI.sh = buySh(initialCapital, iPx, pI);
      pI.invested = initialCapital;
      pM.sh = buySh(initialCapital, mPx, pM);
      pM.invested = initialCapital;
      pT.sh = buySh(initialCapital, tPx, pT);
      pT.invested = initialCapital;
      pB.sh = initialCapital / bPx;
      pB.invested = initialCapital;

      pBase.q = buySh(initialCapital * wQ, qPx, pBase);
      pBase.i = buySh(initialCapital * wI, iPx, pBase);
      pBase.invested = initialCapital;

      pDip.q = buySh(initialInvest * wQ, qPx, pDip);
      pDip.i = buySh(initialInvest * wI, iPx, pDip);

      pQmTq.m = buySh(initialInvest * wM, mPx, pQmTq);
      pQmTq.t = buySh(initialInvest * wT, tPx, pQmTq);
      flows.push(initialCapital);
    } else {
      let thisDca = effMonthlyDca;
      if (thisDca > 0 && dcaMode === "dipBoost" && curDdPct <= -10) {
        thisDca = effMonthlyDca * 1.5;
      }
      flows.push(thisDca);

      if (thisDca > 0) {
        pQ.sh += buySh(thisDca, qPx, pQ);
        pQ.invested += thisDca;
        pI.sh += buySh(thisDca, iPx, pI);
        pI.invested += thisDca;
        pM.sh += buySh(thisDca, mPx, pM);
        pM.invested += thisDca;
        pT.sh += buySh(thisDca, tPx, pT);
        pT.invested += thisDca;
        pB.sh += thisDca / bPx;
        pB.invested += thisDca;

        pBase.q += buySh(thisDca * wQ, qPx, pBase);
        pBase.i += buySh(thisDca * wI, iPx, pBase);
        pBase.invested += thisDca;

        const isDipTilt = curDdPct <= -10;
        const dcaWeightQ =
          dcaMode === "growthTilt" && isDipTilt
            ? 1.0
            : usePyramid && isDipTilt
              ? Math.min(1, wQ + 0.2)
              : wQ;
        pDip.q += buySh(thisDca * dcaWeightQ, qPx, pDip);
        pDip.i += buySh(thisDca * (1 - dcaWeightQ), iPx, pDip);
        pDip.invested += thisDca;

        if (belowSma) {
          pQmTq.m += buySh(thisDca * wM, mPx, pQmTq);
          pQmTq.tbillHedge += thisDca * wT;
        } else {
          const dcaWeightT =
            dcaMode === "growthTilt" && isDipTilt
              ? 1.0
              : usePyramid && isDipTilt
                ? Math.min(1, wT + 0.2)
                : wT;
          pQmTq.t += buySh(thisDca * dcaWeightT, tPx, pQmTq);
          pQmTq.m += buySh(thisDca * (1 - dcaWeightT), mPx, pQmTq);
        }
        pQmTq.invested += thisDca;
      }
    }

    if (belowSma) {
      pQmTq.hedgeMonths++;
      if (pQmTq.t > 0) {
        const sellVal = pQmTq.t * tPx;
        const fee = calcFutuStockFee(sellVal, tPx, useFutuFees);
        pQmTq.fees += fee;
        pQmTq.log.stockTrades += 1;
        pQmTq.log.stockFees += fee;
        pQmTq.tbillHedge += Math.max(0, sellVal - fee);
        pQmTq.t = 0;
      }
    } else if (pQmTq.tbillHedge > 0) {
      pQmTq.t += buySh(pQmTq.tbillHedge, tPx, pQmTq);
      pQmTq.tbillHedge = 0;
    }

    let firedThisMonth = false;
    if (usePyramid) {
      if (pDip.cash > 1) {
        for (const tier of tiersDip) {
          if (!tier.fired && curDdPct <= tier.dd) {
            const amt = Math.min(pDip.cash, reserveTotal * tier.pct);
            if (amt > 0) {
              pDip.q += buySh(amt * tier.qWeight, qPx, pDip);
              pDip.i += buySh(amt * (1 - tier.qWeight), iPx, pDip);
              pDip.cash -= amt;
              tier.fired = true;
              firedThisMonth = true;
              triggerCount++;
            }
          }
        }
      }
      if (pQmTq.cash > 1) {
        for (const tier of tiersQmTq) {
          if (!tier.fired && curDdPct <= tier.dd) {
            const amt = Math.min(pQmTq.cash, reserveTotal * tier.pct);
            if (amt > 0) {
              if (belowSma) {
                pQmTq.m += buySh(amt, mPx, pQmTq);
              } else {
                pQmTq.t += buySh(amt * tier.tWeight, tPx, pQmTq);
                pQmTq.m += buySh(amt * (1 - tier.tWeight), mPx, pQmTq);
              }
              pQmTq.cash -= amt;
              tier.fired = true;
            }
          }
        }
      }
    }

    const taxRate = useTax30 ? 0.3 : 0.0;
    const grossQ = pQ.sh * row.qqqDiv;
    const dQ = grossQ * divKeep;
    if (grossQ > 0) {
      pQ.log.taxPaid += grossQ * taxRate;
      pQ.sh += dQ / qPx;
      pQ.divs += dQ;
    }
    const grossI = pI.sh * row.qqqiDiv;
    const dI = grossI * divKeep;
    if (grossI > 0) {
      pI.log.taxPaid += grossI * taxRate;
      pI.sh += dI / iPx;
      pI.divs += dI;
    }
    const grossM = pM.sh * row.qqqmDiv;
    const dM = grossM * divKeep;
    if (grossM > 0) {
      pM.log.taxPaid += grossM * taxRate;
      pM.sh += dM / mPx;
      pM.divs += dM;
    }
    const grossT = pT.sh * row.tqqqDiv;
    const dT = grossT * divKeep;
    if (grossT > 0) {
      pT.log.taxPaid += grossT * taxRate;
      pT.sh += dT / tPx;
      pT.divs += dT;
    }
    const dB = pB.sh * row.bgfDiv;
    if (dB > 0) {
      pB.sh += dB / bPx;
      pB.divs += dB;
    }

    const dBaseQ = pBase.q * row.qqqDiv * divKeep;
    const dBaseI = pBase.i * row.qqqiDiv * divKeep;
    if (dBaseQ > 0) {
      pBase.q += dBaseQ / qPx;
      pBase.divs += dBaseQ;
    }
    if (dBaseI > 0) {
      pBase.i += dBaseI / iPx;
      pBase.divs += dBaseI;
    }

    const gDipQ = pDip.q * row.qqqDiv;
    const dDipQ = gDipQ * divKeep;
    const gDipI = pDip.i * row.qqqiDiv;
    const dDipI = gDipI * divKeep;
    if (gDipQ > 0) {
      pDip.log.taxPaid += gDipQ * taxRate;
      pDip.q += dDipQ / qPx;
      pDip.divsTotal += dDipQ;
    }
    if (gDipI > 0) {
      pDip.log.taxPaid += gDipI * taxRate;
      pDip.qqqiDivsTotal += dDipI;
      pDip.divsTotal += dDipI;
      if (useDivToDip && curDdPct <= -5) {
        pDip.q += buySh(dDipI, qPx, pDip);
      } else {
        pDip.q += buySh(dDipI * wQ, qPx, pDip);
        pDip.i += buySh(dDipI * wI, iPx, pDip);
      }
    }

    const gQmM = pQmTq.m * row.qqqmDiv;
    const dQmM = gQmM * divKeep;
    const gQmT = pQmTq.t * row.tqqqDiv;
    const dQmT = gQmT * divKeep;
    if (gQmM > 0) {
      pQmTq.log.taxPaid += gQmM * taxRate;
      pQmTq.m += dQmM / mPx;
      pQmTq.divsTotal += dQmM;
    }
    if (gQmT > 0) {
      pQmTq.log.taxPaid += gQmT * taxRate;
      pQmTq.t += dQmT / tPx;
      pQmTq.divsTotal += dQmT;
    }

    const shouldRebal =
      idx > 0 &&
      !belowSma &&
      ((rebalanceFreq === "quarterly" && idx % 3 === 0) ||
        (rebalanceFreq === "semiannual" && idx % 6 === 0));
    if (shouldRebal) {
      const curMVal = pQmTq.m * mPx;
      const curTVal = pQmTq.t * tPx;
      const investedEq = curMVal + curTVal;
      const deltaM = Math.abs(investedEq * wM - curMVal);
      const deltaT = Math.abs(investedEq * wT - curTVal);
      const rFee =
        calcFutuStockFee(deltaM, mPx, useFutuFees) +
        calcFutuStockFee(deltaT, tPx, useFutuFees);
      pQmTq.fees += rFee;
      pQmTq.log.stockTrades += 2;
      pQmTq.log.stockFees += rFee;
      const netEq = Math.max(0, investedEq - rFee);
      pQmTq.m = (netEq * wM) / mPx;
      pQmTq.t = (netEq * wT) / tPx;
    }

    let thisMonthPrem = 0;
    if (useTqqqCc && pQmTq.t > 0 && idx < series.length - 1) {
      const iv = estimateTqqqIv(curDdPct);
      if (ccCycleDays === 7) {
        const nextTPx = series[idx + 1].tqqq;
        const weeklyFactor = Math.pow(Math.max(0.25, nextTPx / tPx), 1 / 4);
        let simPx = tPx;
        let monthNetPrem = 0;
        for (let w = 0; w < 4; w++) {
          const coveredShares = pQmTq.t * ccCov;
          const K = simPx * (1 + ccOtm);
          const cPx = bsCallPrice(simPx, K, 7 / 365, 0.042, iv) * 0.94;
          const optFee = calcFutuOptFee(coveredShares, useFutuFees);
          pQmTq.fees += optFee;
          pQmTq.log.optTrades += 1;
          pQmTq.log.optFees += optFee;
          const grossW = cPx * coveredShares;
          monthNetPrem += Math.max(0, grossW - optFee);
          const weekEndPx = simPx * weeklyFactor;
          if (weekEndPx > K) {
            const intrinsic = (weekEndPx - K) * coveredShares;
            pQmTq.t = Math.max(0, pQmTq.t - intrinsic / weekEndPx);
          }
          simPx = weekEndPx;
        }
        thisMonthPrem = monthNetPrem;
        pQmTq.ccPremTotal += thisMonthPrem;
        if (thisMonthPrem > 0) {
          if (curDdPct <= -10) pQmTq.t += buySh(thisMonthPrem, tPx, pQmTq);
          else pQmTq.m += buySh(thisMonthPrem, mPx, pQmTq);
        }
      } else {
        const K = tPx * (1 + ccOtm);
        const cPx = bsCallPrice(tPx, K, 30 / 365, 0.042, iv) * 0.95;
        const coveredShares = pQmTq.t * ccCov;
        const optFee = calcFutuOptFee(coveredShares, useFutuFees);
        pQmTq.fees += optFee;
        pQmTq.log.optTrades += 1;
        pQmTq.log.optFees += optFee;
        thisMonthPrem = Math.max(0, cPx * coveredShares - optFee);
        pQmTq.ccPremTotal += thisMonthPrem;
        pQmTq.activeStrike = K;
        pQmTq.activeTShares = coveredShares;
        if (thisMonthPrem > 0) {
          if (curDdPct <= -10) pQmTq.t += buySh(thisMonthPrem, tPx, pQmTq);
          else pQmTq.m += buySh(thisMonthPrem, mPx, pQmTq);
        }
      }
    }

    const vQ = pQ.sh * qPx;
    const vI = pI.sh * iPx;
    const vM = pM.sh * mPx;
    const vT = pT.sh * tPx;
    const vB = pB.sh * bPx;
    const vBase = pBase.q * qPx + pBase.i * iPx;
    const vDip = pDip.q * qPx + pDip.i * iPx + pDip.cash;
    const vQmTq = pQmTq.m * mPx + pQmTq.t * tPx + pQmTq.cash + pQmTq.tbillHedge;

    peakVal.q = Math.max(peakVal.q, vQ);
    peakVal.i = Math.max(peakVal.i, vI);
    peakVal.m = Math.max(peakVal.m, vM);
    peakVal.t = Math.max(peakVal.t, vT);
    peakVal.b = Math.max(peakVal.b, vB);
    peakVal.dip = Math.max(peakVal.dip, vDip);
    peakVal.qmtq = Math.max(peakVal.qmtq, vQmTq);

    const cDdQ = (vQ / peakVal.q - 1) * 100;
    const cDdI = (vI / peakVal.i - 1) * 100;
    const cDdM = (vM / peakVal.m - 1) * 100;
    const cDdT = (vT / peakVal.t - 1) * 100;
    const cDdB = (vB / peakVal.b - 1) * 100;
    const cDdDip = (vDip / peakVal.dip - 1) * 100;
    const cDdQmTq = (vQmTq / peakVal.qmtq - 1) * 100;

    maxDd.q = Math.min(maxDd.q, cDdQ);
    maxDd.i = Math.min(maxDd.i, cDdI);
    maxDd.m = Math.min(maxDd.m, cDdM);
    maxDd.t = Math.min(maxDd.t, cDdT);
    maxDd.b = Math.min(maxDd.b, cDdB);
    maxDd.dip = Math.min(maxDd.dip, cDdDip);
    maxDd.qmtq = Math.min(maxDd.qmtq, cDdQmTq);

    labels.push(row.ym);
    curveQ.push(Math.round(vQ));
    curveI.push(Math.round(vI));
    curveM.push(Math.round(vM));
    curveT.push(Math.round(vT));
    curveB.push(Math.round(vB));
    curveBase.push(Math.round(vBase));
    curveDip.push(Math.round(vDip));
    curveQmTq.push(Math.round(vQmTq));
    triggerPoints.push(firedThisMonth ? Math.round(vDip) : null);
    monthlyQqqiCash.push(Math.round(dDipI));
    monthlyTqqqPrem.push(Math.round(thisMonthPrem));
    cumDivPctCost.push(
      Number(((pDip.qqqiDivsTotal / Math.max(1, pDip.invested)) * 100).toFixed(2))
    );
    ddQ.push(Number(cDdQ.toFixed(2)));
    ddI.push(Number(cDdI.toFixed(2)));
    ddB.push(Number(cDdB.toFixed(2)));
    ddDip.push(Number(cDdDip.toFixed(2)));
    ddQmTq.push(Number(cDdQmTq.toFixed(2)));
  }

  const mQmTq = computeRiskMetrics(
    curveQmTq,
    flows,
    pQmTq.invested,
    maxDd.qmtq,
    pQmTq.divsTotal + pQmTq.ccPremTotal,
    pQmTq.fees
  );
  const mDip = computeRiskMetrics(
    curveDip,
    flows,
    pDip.invested,
    maxDd.dip,
    pDip.divsTotal,
    pDip.fees
  );
  const mM = computeRiskMetrics(curveM, flows, pM.invested, maxDd.m, pM.divs, pM.fees);
  const mQ = computeRiskMetrics(curveQ, flows, pQ.invested, maxDd.q, pQ.divs, pQ.fees);
  const mI = computeRiskMetrics(curveI, flows, pI.invested, maxDd.i, pI.divs, pI.fees);
  const mT = computeRiskMetrics(curveT, flows, pT.invested, maxDd.t, pT.divs, pT.fees);
  const mB = computeRiskMetrics(curveB, flows, pB.invested, maxDd.b, pB.divs, 0);

  const scorecard: ScorecardRow[] = [
    { name: `自訂 QQQM×TQQQ (${qqqmPct}/${100 - qqqmPct})`, shortName: "QQQM×TQQQ", color: "#E879F9", tag: "highlight-qmtq", ...mQmTq },
    { name: `自訂 QQQ×QQQI (${qqqPct}/${100 - qqqPct}·抄底)`, shortName: "QQQ×QQQI", color: "#F59E0B", tag: "highlight-dip", ...mDip },
    { name: "100% QQQM（低費率 0.15%）", shortName: "100% QQQM", color: "#818CF8", tag: "", ...mM },
    { name: "100% QQQ（基準 0.18%）", shortName: "100% QQQ", color: "#38BDF8", tag: "", ...mQ },
    { name: "100% QQQI（高息 0.68%）", shortName: "100% QQQI", color: "#10B981", tag: "", ...mI },
    { name: "100% 貝萊德高息 MDis（UCITS 0%稅）", shortName: "貝萊德MDis", color: "#2DD4BF", tag: "highlight-bgf", ...mB },
    { name: "100% TQQQ（純 3× 槓桿）", shortName: "100% TQQQ", color: "#F43F5E", tag: "", ...mT },
  ];

  const finalDip = curveDip[curveDip.length - 1] || 0;
  const finalBase = curveBase[curveBase.length - 1] || 0;
  const finalQmTq = curveQmTq[curveQmTq.length - 1] || 0;

  const feeBreakdown: FeeBreakdownRow[] = [
    { name: `自訂 QQQ×QQQI (${qqqPct}/${100 - qqqPct}·抄底)`, invested: pDip.invested, er: `${(wQ * 0.18 + wI * 0.68).toFixed(2)}%`, ...pDip.log },
    { name: `自訂 QQQM×TQQQ (${qqqmPct}/${100 - qqqmPct}·${ccCycleDays}日期權)`, invested: pQmTq.invested, er: `${(wM * 0.15 + wT * 0.78).toFixed(2)}%`, ...pQmTq.log },
    { name: "100% 貝萊德高息 MDis（大象財富）", invested: pB.invested, er: "1.81% (淨值內扣)", ...pB.log },
    { name: "100% QQQ（基準）", invested: pQ.invested, er: "0.18%", ...pQ.log },
    { name: "100% QQQI（高息）", invested: pI.invested, er: "0.68%", ...pI.log },
    { name: "100% QQQM（低費率）", invested: pM.invested, er: "0.15%", ...pM.log },
    { name: "100% TQQQ（3× 槓桿）", invested: pT.invested, er: "0.78%", ...pT.log },
  ];

  return {
    series,
    labels,
    curveQ,
    curveI,
    curveM,
    curveT,
    curveB,
    curveBase,
    curveDip,
    curveQmTq,
    triggerPoints,
    monthlyQqqiCash,
    monthlyTqqqPrem,
    cumDivPctCost,
    ddQ,
    ddI,
    ddB,
    ddDip,
    ddQmTq,
    triggerCount,
    scorecard,
    feeBreakdown,
    hedgeMonths: pQmTq.hedgeMonths,
    customTiers,
    rawTierSum: rawSum,
    params,
    summary: {
      finalDip,
      finalBase,
      finalQmTq,
      diffVsBase: finalDip - finalBase,
      diffQmTqVsDip: finalQmTq - finalDip,
      totalInvested: pDip.invested,
      totalReturnPct: pDip.invested > 0 ? (finalDip / pDip.invested - 1) * 100 : 0,
      totalQqqiDiv: pDip.qqqiDivsTotal,
      totalDivsAll: pDip.divsTotal,
      lastMonthDiv: monthlyQqqiCash[monthlyQqqiCash.length - 1] || 0,
      maxDdDip: maxDd.dip,
      maxDdQ: maxDd.q,
      maxDdQmTq: maxDd.qmtq,
      pureCapitalGain: Math.max(0, finalDip - pDip.invested - pDip.divsTotal),
    },
  };
}

export function buildScenarioSnapshot(
  res: CustomBacktestResult,
  label: string
): ScenarioSnapshot {
  const p = res.params;
  const tiersStr = res.customTiers.map((t) => `${t.dd}%`).join("/");
  const dcaStr = p.useDca ? `$${p.monthlyDca.toLocaleString()}/月` : "關閉月供";
  const dipM = res.scorecard[1];
  const qmM = res.scorecard[0];
  return {
    label,
    desc: `${p.qqqPct}/${100 - p.qqqPct} · ${dcaStr} · 備用${p.reservePoolPct}% (${tiersStr})`,
    totalInvested: res.summary.totalInvested,
    dipFinal: dipM.finalVal,
    dipRet: dipM.retPct,
    dipCagr: dipM.cagr,
    dipSharpe: dipM.sharpe,
    dipDd: dipM.maxDd,
    dipIncome: dipM.income,
    qmtqFinal: qmM.finalVal,
    qmtqCagr: qmM.cagr,
    qmtqDd: qmM.maxDd,
  };
}

export function buildBacktestCsv(res: CustomBacktestResult): string {
  const header = [
    "月份",
    "QQQ價",
    "QQQI價",
    "QQQM價",
    "TQQQ價",
    "貝萊德MDis淨值",
    "100%QQQ資產",
    "100%QQQI資產",
    "100%貝萊德MDis資產",
    "QQQxQQQI抄底資產",
    "QQQMxTQQQ資產",
    "當月QQQI派息",
    "當月TQQQ期權金",
    "QQQxQQQI回撤%",
    "QQQMxTQQQ回撤%",
  ];
  const lines = [header.join(",")];
  for (let i = 0; i < res.labels.length; i++) {
    const s = res.series[i];
    lines.push(
      [
        res.labels[i],
        s.qqq,
        s.qqqi,
        s.qqqm,
        s.tqqq,
        s.bgf,
        res.curveQ[i],
        res.curveI[i],
        res.curveB[i],
        res.curveDip[i],
        res.curveQmTq[i],
        res.monthlyQqqiCash[i],
        res.monthlyTqqqPrem[i],
        res.ddDip[i],
        res.ddQmTq[i],
      ].join(",")
    );
  }
  return "\uFEFF" + lines.join("\n");
}

/* ================================================================
   6. PAGE 3 ENGINE: OPTIMAL DCA 5-FACTOR SCORING ENGINE
   ================================================================ */

export function evaluateOptimalDca(
  ticker: "QQQ" | "QQQM",
  inputs: OptCheckerInputs
): OptEvaluationResult {
  const budget = Math.max(100, inputs.budget || 2000);
  const dayNum = Math.min(31, Math.max(1, inputs.dayOfMonth || 1));
  const price = Math.max(1, inputs.price || OPT_DATASETS[ticker].latestPrice);
  const high52 = Math.max(price, inputs.high52 || OPT_DATASETS[ticker].high52);
  const rsi = inputs.rsi;
  const ma20Bias = inputs.ma20Bias;
  const vix = inputs.vix;
  const belowMa200 = inputs.belowMa200 === "below";
  const ddPct = (price / high52 - 1) * 100;

  const rsiTag =
    rsi < 35
      ? "極度超賣"
      : rsi < 45
        ? "偏低吸納"
        : rsi <= 60
          ? "中性區間"
          : rsi <= 70
            ? "偏強留意"
            : "短線過熱";

  const factors: OptFactorResult[] = [];

  // Factor 1: Calendar Window (Max 12)
  let f1Pts = 6;
  let f1Status = "中性窗口";
  let f1Tone: ToneKind = "sky";
  if (dayNum <= 5) {
    f1Pts = 12;
    f1Status = "1–5日黃金窗口";
    f1Tone = "emerald";
  } else if (ticker === "QQQ" && dayNum <= 10) {
    f1Pts = 9;
    f1Status = "月初上半段";
    f1Tone = "sky";
  } else if (ticker === "QQQM" && dayNum >= 19 && dayNum <= 22) {
    f1Pts = 9;
    f1Status = "20日次優窗口";
    f1Tone = "sky";
  } else if (
    (ticker === "QQQ" && dayNum >= 24) ||
    (ticker === "QQQM" && dayNum >= 13 && dayNum <= 16)
  ) {
    f1Pts = 3;
    f1Status = ticker === "QQQ" ? "月底勝率最低" : "月中勝率偏低";
    f1Tone = "amber";
  }
  factors.push({
    title: "1. 月曆勝率窗口",
    val: `每月 ${dayNum} 日`,
    pts: f1Pts,
    maxPts: 12,
    badge: f1Status,
    tone: f1Tone,
  });

  // Factor 2: RSI(14) (Max 20)
  let f2Pts = 10;
  let f2Status = "中性動能";
  let f2Tone: ToneKind = "sky";
  if (rsi < 35) {
    f2Pts = 20;
    f2Status = "超賣強買訊號";
    f2Tone = "emerald";
  } else if (rsi < 45) {
    f2Pts = 16;
    f2Status = "偏低適合出手";
    f2Tone = "emerald";
  } else if (rsi > 70) {
    f2Pts = 2;
    f2Status = "超買防追高";
    f2Tone = "rose";
  } else if (rsi > 62) {
    f2Pts = 6;
    f2Status = "偏熱宜克制";
    f2Tone = "amber";
  }
  factors.push({
    title: "2. 日線 RSI(14)",
    val: `RSI ${rsi}`,
    pts: f2Pts,
    maxPts: 20,
    badge: f2Status,
    tone: f2Tone,
  });

  // Factor 3: MA20 Deviation (Max 16)
  let f3Pts = 8;
  let f3Status = "貼近均線";
  let f3Tone: ToneKind = "sky";
  if (ma20Bias <= -3.0) {
    f3Pts = 16;
    f3Status = "明顯折價區";
    f3Tone = "emerald";
  } else if (ma20Bias < 0) {
    f3Pts = 12;
    f3Status = "低於 MA20";
    f3Tone = "emerald";
  } else if (ma20Bias >= 4.0) {
    f3Pts = 2;
    f3Status = "正乖離過大";
    f3Tone = "rose";
  }
  factors.push({
    title: "3. MA20 乖離率",
    val: `${ma20Bias > 0 ? "+" : ""}${ma20Bias.toFixed(1)}%`,
    pts: f3Pts,
    maxPts: 16,
    badge: f3Status,
    tone: f3Tone,
  });

  // Factor 4: Drawdown & 200-DMA (Max 20)
  let f4Pts = 5;
  let f4Status = "高位區間";
  let f4Tone: ToneKind = "neutral";
  if (ddPct <= -15 || (belowMa200 && ddPct <= -10)) {
    f4Pts = 20;
    f4Status = "深跌黃金坑";
    f4Tone = "emerald";
  } else if (ddPct <= -10 || belowMa200) {
    f4Pts = 16;
    f4Status = "觸發加碼區";
    f4Tone = "emerald";
  } else if (ddPct <= -5) {
    f4Pts = 10;
    f4Status = "溫和回調";
    f4Tone = "sky";
  }
  factors.push({
    title: "4. 回撤與 200 日線",
    val: `${ddPct.toFixed(1)}% · ${belowMa200 ? "破線" : "線上"}`,
    pts: f4Pts,
    maxPts: 20,
    badge: f4Status,
    tone: f4Tone,
  });

  // Factor 5: VIX Sentiment (Max 12)
  let f5Pts = 5;
  let f5Status = "情緒平穩";
  let f5Tone: ToneKind = "neutral";
  if (vix >= 28) {
    f5Pts = 12;
    f5Status = "極度恐慌買點";
    f5Tone = "emerald";
  } else if (vix >= 20) {
    f5Pts = 9;
    f5Status = "波動升溫機會";
    f5Tone = "amber";
  }
  factors.push({
    title: "5. VIX 恐慌情緒",
    val: `VIX ${vix}`,
    pts: f5Pts,
    maxPts: 12,
    badge: f5Status,
    tone: f5Tone,
  });

  // Factor 6: QQQ Valuation Model Score (Max 20) & Historical 12M Win-Rate
  const valuationScore = Math.max(
    0,
    Math.min(100, Math.round(inputs.valuationScore ?? 56))
  );
  const f6Pts = Math.round((valuationScore / 100) * 20);
  let valWinRatePct = 76;
  let valTierLabel = "合理中性";
  let f6Tone: ToneKind = "sky";
  if (valuationScore >= 72) {
    valWinRatePct = 91;
    valTierLabel = "深度低估";
    f6Tone = "emerald";
  } else if (valuationScore >= 54) {
    valWinRatePct = 84;
    valTierLabel = "合理偏低";
    f6Tone = "emerald";
  } else if (valuationScore < 36) {
    valWinRatePct = 61;
    valTierLabel = "估值偏貴";
    f6Tone = "rose";
  }
  factors.push({
    title: "6. QQQ 估值分數",
    val: `${valuationScore}分 · 勝率${valWinRatePct}%`,
    pts: f6Pts,
    maxPts: 20,
    badge: valTierLabel,
    tone: f6Tone,
  });

  const totalScore = f1Pts + f2Pts + f3Pts + f4Pts + f5Pts + f6Pts;
  const estWinRate = Math.min(
    94,
    Math.max(40, Math.round(32 + totalScore * 0.48 + valWinRatePct * 0.16))
  );

  let mult = 1.0;
  let verdictTitle = "";
  let verdictDesc = "";
  let tone: ToneKind = "sky";

  if (totalScore >= 80) {
    mult = 2.0;
    verdictTitle = "極佳抄底加碼日（強烈建議投入 2.0× 月供）";
    verdictDesc = `技術指標與 QQQ 估值（${valuationScore} 分 / 歷史 12M 勝率 ${valWinRatePct}%）同步亮綠燈，屬高勝率低位吸納區，建議動用備用金翻倍買入 ${ticker}。`;
    tone = "emerald";
  } else if (totalScore >= 62) {
    mult = 1.5;
    verdictTitle = "優質買入日（建議投入 1.5× 加碼月供）";
    verdictDesc = `現價具備明確安全邊際（QQQ 估值 ${valuationScore} 分 · 12M 勝率 ${valWinRatePct}%），適合今日執行 ${ticker} 基礎月供並加碼 50%。`;
    tone = "emerald";
  } else if (totalScore >= 42) {
    mult = 1.0;
    verdictTitle = "適合執行標準月供（投入 1.0× 基礎額）";
    verdictDesc = `市況與估值（${valuationScore} 分）處於合理區間，按紀律投入 100% 基礎月供 ${ticker} 即可，保留備用池靜待未來回撤 ≥ 10%。`;
    tone = "sky";
  } else {
    mult = 0.75;
    verdictTitle = "短線偏熱（建議先買 75% 防踏空，留 25% 等回調）";
    verdictDesc = `RSI 偏高或估值安全墊偏薄（${valuationScore} 分），切忌空手踏空！先執行 75% ${ticker} 底倉，其餘 25% 留待回調至 MA20 再補入。`;
    tone = "amber";
  }

  const recAmt = Math.round(budget * mult);
  const estShares = recAmt / price;

  return {
    totalScore,
    estWinRate,
    valuationScore,
    valWinRatePct,
    valTierLabel,
    ddPct,
    rsiTag,
    mult,
    recAmt,
    estShares,
    verdictTitle,
    verdictDesc,
    tone,
    factors,
  };
}

export function getOptDatasetWithLive(
  ticker: "QQQ" | "QQQM",
  liveSig?: DailySignalSnapshot
): OptAssetDataset {
  const base = OPT_DATASETS[ticker];
  if (!liveSig) return base;
  return {
    ...base,
    latestPrice: liveSig.price,
    high52: liveSig.high52,
    dipPrice: Number((liveSig.high52 * 0.812).toFixed(2)),
    hotPrice: Number((liveSig.high52 * 0.995).toFixed(2)),
  };
}
