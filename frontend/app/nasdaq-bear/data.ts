import type { NasdaqBearLiveData } from "@/app/api/nasdaq-bear/route";

export type BearEventType = "quick" | "structural" | "ongoing";

export interface BearEvent {
  id: string;
  name: string;
  type: BearEventType;
  typeLabel: string;
  peakDate: string;
  trigger20: string;
  troughDate: string;
  maxDD: number;
  daysToBottom: number | null;
  ret3m: string;
  ret6m: string;
  ret1y: number | null;
  ret1yLabel: string;
  ret2y: string;
  macro: string;
  sourceName: string;
  sourceUrl: string;
}

export interface StrategyItem {
  id: string;
  name: string;
  shortName: string;
  rule: string;
  win6m: string;
  win1y: number;
  win1yLabel: string;
  win2y: string;
  maxDD: number;
  maxDDLabel: string;
  note: string;
  selected: boolean;
}

export interface SimScenario {
  key: string;
  optionLabel: string;
  title: string;
  troughDD: number;
  ret1yFromTrough: number;
  naiveEntryDD: number;
  tier3Hit: boolean;
  tier3DD: number | null;
  tier2Hit: boolean;
  tier2DD: number | null;
  tier1Hit: boolean;
  tier1DD: number | null;
  summary: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  desc: string;
}

export interface SignalInputs {
  close: number;
  ath: number;
  vix: number;
  breadth: number;
  hasFTD: boolean;
  hasUpVol: boolean;
  hasVixCool: boolean;
  hasMA: boolean;
}

export type SignalTone = "emerald" | "cyan" | "amber" | "rose" | "neutral";

export interface SignalResult {
  dd: number;
  tier: string;
  shortTier: string;
  tone: SignalTone;
  deploy: string;
  action: string;
  stopRule: string;
}

export interface ExitFactorItem {
  id: number;
  label: string;
  detail: string;
  status: "pass" | "partial" | "fail";
}

export interface LiveVerdictResult {
  exitScore: number;
  exitedBear: boolean;
  pullbackAdd: boolean;
  finalAction: string;
  finalPill: string;
  tone: SignalTone;
  factors: ExitFactorItem[];
}

export const DEFAULT_LIVE_DATA: NasdaqBearLiveData = {
  source: "內建最新實盤快照",
  isLive: false,
  marketDate: "2026-12-02",
  fetchedAt: "2026-12-02T21:00:00.000Z",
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

export const BEAR_EVENTS: BearEvent[] = [
  {
    id: "1990",
    name: "1990 海灣戰爭與油價衝擊",
    type: "quick",
    typeLabel: "事件型快熊",
    peakDate: "1990-07 (470.30)",
    trigger20: "1990-08 下旬",
    troughDate: "1990-10 中旬 (323.00)",
    maxDD: -31.3,
    daysToBottom: 50,
    ret3m: "轉強反彈",
    ret6m: "突破 500 點",
    ret1y: 56.9,
    ret1yLabel: "+56.9% (1991全年)",
    ret2y: "+81.1%",
    macro:
      "伊拉克入侵科威特引發油價飆升 161% 與短暫經濟衰退，待油價見頂與局勢明朗後迅速修復。",
    sourceName: "Wikipedia / Century Financial",
    sourceUrl: "https://en.wikipedia.org/wiki/Nasdaq_Composite",
  },
  {
    id: "1998",
    name: "1998 俄債違約／LTCM 危機",
    type: "quick",
    typeLabel: "事件型快熊",
    peakDate: "1998-07 (>2,000)",
    trigger20: "1998-08-31 (VIX 44.28)",
    troughDate: "1998-10 初 (1,465.61)",
    maxDD: -29.5,
    daysToBottom: 38,
    ret3m: "+49.6%",
    ret6m: "創歷史新高",
    ret1y: 85.6,
    ret1yLabel: "+85.6% (1999全年)",
    ret2y: "泡沫見頂回落",
    macro:
      "俄羅斯主權違約引發長期資本管理公司（LTCM）流動性危機，紐約聯儲協調救助並連續降息後引爆大行情。",
    sourceName: "FedPrimeRate / FinLab",
    sourceUrl: "https://www.fedprimerate.com/nasdaq-composite-history-chart.htm",
  },
  {
    id: "2000",
    name: "2000–2002 科網泡沫破裂",
    type: "structural",
    typeLabel: "結構性慢熊",
    peakDate: "2000-03-10 (5,048.62)",
    trigger20: "2000-04-14",
    troughDate: "2002-10-09 (1,114.11)",
    maxDD: -77.9,
    daysToBottom: 908,
    ret3m: "+19.9%",
    ret6m: "震盪築底",
    ret1y: 50.0,
    ret1yLabel: "+50.0% (2003全年)",
    ret2y: "+62.9%",
    macro:
      "高估值互聯網泡沫破裂疊加 9/11 衝擊與企業會計醜聞，長達 2.5 年探底，歷時 15 年才收復前高。",
    sourceName: "Wikipedia / Canadian Mining Report",
    sourceUrl: "https://en.wikipedia.org/wiki/Dot-com_bubble",
  },
  {
    id: "2008",
    name: "2007–2009 全球金融海嘯",
    type: "structural",
    typeLabel: "結構性慢熊",
    peakDate: "2007-10-31 (2,861.51)",
    trigger20: "2008-02-06",
    troughDate: "2009-03-09 (1,268.64)",
    maxDD: -55.6,
    daysToBottom: 397,
    ret3m: "+40%+",
    ret6m: "+61.4%",
    ret1y: 78.9,
    ret1yLabel: "+78.9% (至2009底)",
    ret2y: "+109.1%",
    macro:
      "次貸危機與雷曼兄弟破產引發系統性信用凍結，直至聯儲局啟動 QE 與銀行壓力測試後見底。",
    sourceName: "MDPI Encyclopedia / FedPrimeRate",
    sourceUrl: "https://encyclopedia.pub/entry/37569",
  },
  {
    id: "2018",
    name: "2018 Q4 美聯儲加息縮表",
    type: "quick",
    typeLabel: "事件型快熊",
    peakDate: "2018-08-29 (8,109.69)",
    trigger20: "2018-12-21",
    troughDate: "2018-12-24 (6,192.92)",
    maxDD: -23.6,
    daysToBottom: 3,
    ret3m: "+24.8%",
    ret6m: "+29.3%",
    ret1y: 44.9,
    ret1yLabel: "+44.9% (至2019底)",
    ret2y: "+108.1%",
    macro:
      "聯儲局第四度加息與政府停擺引發平安夜閃崩，跌破 -20% 僅 1 個交易日即見底，鮑威爾轉鴿後強勢反彈。",
    sourceName: "CBS News / Macrotrends",
    sourceUrl:
      "https://www.cbsnews.com/news/stock-market-today-worst-week-since-2008-12-21-2018/",
  },
  {
    id: "2020",
    name: "2020 COVID-19 疫情熔斷",
    type: "quick",
    typeLabel: "事件型快熊",
    peakDate: "2020-02-19 (9,817.18)",
    trigger20: "2020-03-12 (7,201.80)",
    troughDate: "2020-03-23 (6,860.67)",
    maxDD: -30.1,
    daysToBottom: 11,
    ret3m: "+46.6%",
    ret6m: "+62.8%",
    ret1y: 93.1,
    ret1yLabel: "+93.1%",
    ret2y: "+107.3%",
    macro:
      "全球封城引發史無前例的流動性急凍（VIX 收盤創 82.69 紀錄），聯儲局無限 QE 觸發極速 V 型反轉。",
    sourceName: "Macrotrends / Wikipedia",
    sourceUrl: "https://www.macrotrends.net/1320/nasdaq-historical-chart",
  },
  {
    id: "2022",
    name: "2021–2022 激進加息週期",
    type: "structural",
    typeLabel: "結構性慢熊",
    peakDate: "2021-11-19 (16,057.44)",
    trigger20: "2022-03 上旬",
    troughDate: "2022-12 下旬 (10,088.83)",
    maxDD: -36.4,
    daysToBottom: 295,
    ret3m: "+17%+",
    ret6m: "+31%+",
    ret1y: 43.4,
    ret1yLabel: "+43.4% (2023全年)",
    ret2y: "+84.5%",
    macro:
      "高通膨與 11 次激進加息導致長久期科技股估值重估；全程 VIX 最高收盤僅 36.45，屬典型陰跌慢熊。",
    sourceName: "YCharts / Nasdaq Factsheet",
    sourceUrl: "https://ycharts.com/indices/%5EIXIC/max_drawdown_5y",
  },
  {
    id: "2025",
    name: "2025 關稅衝擊 (Liberation Day)",
    type: "quick",
    typeLabel: "事件型快熊",
    peakDate: "2024-12 / 2025-02",
    trigger20: "2025-04-04 (15,587.79)",
    troughDate: "2025-04-08 (15,267.91)",
    maxDD: -23.0,
    daysToBottom: 4,
    ret3m: "+40.5%",
    ret6m: "+50%+ (6/27創高)",
    ret1y: 41.4,
    ret1yLabel: "+41.4% (至2026-03)",
    ret2y: "未滿 2 年",
    macro:
      "對等關稅宣布觸發兩日暴跌（VIX 收 45.31、VXN 衝至 52.2），90 天關稅暫緩與科技豁免後極速收復新高。",
    sourceName: "Wikipedia / Nasdaq Scorecard",
    sourceUrl:
      "https://www.nasdaq.com/articles/index-monthly-scorecard-april-2025",
  },
  {
    id: "2026",
    name: "2026-11 AI 估值修正與加息預期",
    type: "ongoing",
    typeLabel: "進行中",
    peakDate: "2026-10-06 (27,599.89)",
    trigger20: "2026-11-20 (盤中 -20.6%)",
    troughDate: "觀察中 (12/1 收 24,800.05)",
    maxDD: -20.6,
    daysToBottom: null,
    ret3m: "進行中",
    ret6m: "進行中",
    ret1y: null,
    ret1yLabel: "進行中",
    ret2y: "進行中",
    macro:
      "對沖基金去槓桿、中東局勢推升通膨與 12/9 聯儲局加息預期衝擊半導體與 AI 權重股，但 2027/28 EPS 預期仍上修。",
    sourceName: "RIA / Nasdaq Nov 2026",
    sourceUrl:
      "https://www.nasdaq.com/articles/global-indexes/beyond-the-headlines-of-20-percent-drawdown",
  },
];

export const STRATEGIES: StrategyItem[] = [
  {
    id: "composite",
    name: "★ 空間 + FTD + 廣度／VIX 組合（首選）",
    shortName: "三維共振組合 ★",
    rule: "回撤 ≥-20%/-25% + FTD (≥+1.7%放量) + 廣度推力(50DMA<15%修復/上漲量≥80%)或 VIX 回落",
    win6m: "85%–90%",
    win1y: 92,
    win1yLabel: ">90% / +30%~+45%",
    win2y: "~95%",
    maxDD: 12,
    maxDDLabel: "-8% ~ -15%",
    note: "綜合勝率最高且止損清晰；同時覆蓋快熊（2020/2025）與慢熊（2022）。",
    selected: true,
  },
  {
    id: "vix_cool",
    name: "情緒回落 (VIX >40 → <30)",
    shortName: "VIX 40→30 回落",
    rule: "VIX 曾收盤 >40 後，首次收盤回落 <30 買入（1990–2026 共 10 次）",
    win6m: "80%–90%",
    win1y: 90,
    win1yLabel: "90% / +16.8%",
    win2y: "~90%+",
    maxDD: 29.4,
    maxDDLabel: "-29.4% (2001)",
    note: "成功避開 2008 主跌段（2009-05 僅浮虧 -3.2%），但完全漏掉 2022 熊市。",
    selected: false,
  },
  {
    id: "left_staged",
    name: "左側分批建倉 (-20/-25/-30/-35%)",
    shortName: "左側階梯分批",
    rule: "於 -20% / -25% / -30% / -35% 按 20/25/25/30% 掛單",
    win6m: "75%–85%",
    win1y: 88,
    win1yLabel: "85%–90% / +25%~+35%",
    win2y: "~90%+",
    maxDD: 42,
    maxDDLabel: "-30% ~ -55%",
    note: "拉低成本均價，但在淺熊（2018/2025）資金利用率偏低，極端慢熊仍承壓。",
    selected: false,
  },
  {
    id: "vix_40",
    name: "情緒極值 (VIX 首破 >40)",
    shortName: "VIX >40 即買",
    rule: "VIX 首次收盤 >40 當日收盤買入（1990–2026 共 12 次）",
    win6m: "92% (+13.1%)",
    win1y: 83,
    win1yLabel: "83% / +22.1%",
    win2y: "~90%+",
    maxDD: 38.9,
    maxDDLabel: "-38.9% (2008)",
    note: "短中期反彈彈性大，但 2008-09-29 買入後仍續跌 38.9%，且漏掉 2022。",
    selected: false,
  },
  {
    id: "ma_reclaim",
    name: "右側站回 50 / 200 日均線",
    shortName: "站回 50/200DMA",
    rule: "收盤重新站上 50DMA 或 200DMA 並站穩 3–5 日",
    win6m: "70%–75%",
    win1y: 80,
    win1yLabel: "~80% / +20%~+30%",
    win2y: "~85%+",
    maxDD: 18,
    maxDDLabel: "-10% ~ -18%",
    note: "有效避開主跌段，但熊市反彈易在 200DMA 遇阻假突破，V 型反轉進場較晚。",
    selected: false,
  },
  {
    id: "left_single",
    name: "左側單次全倉 (-20% 即買)",
    shortName: "單次 -20% 全倉",
    rule: "首次收盤跌破 -20% 即 100% 資金一次投入",
    win6m: "~63%",
    win1y: 75,
    win1yLabel: "~75% / +15%~+25%",
    win2y: "~88%",
    maxDD: 72,
    maxDDLabel: "-72% (2000)",
    note: "無法區分快熊與結構慢熊，在 2000 與 2008 年會遭遇毀滅性浮虧。",
    selected: false,
  },
  {
    id: "ftd_only",
    name: "純右側 FTD 追隨日",
    shortName: "純 FTD 追隨日",
    rule: "反彈第 4–10 日收漲 ≥+1.7% 且成交量高於前日",
    win6m: "65%–70%",
    win1y: 70,
    win1yLabel: "~70% (IBD 統計)",
    win2y: "~80%+",
    maxDD: 12,
    maxDDLabel: "-8% ~ -12% (止損)",
    note: "慢熊中位數出現 4–6 次失敗 FTD，必須搭配空間、廣度與起漲低點止損。",
    selected: false,
  },
];

export const SIM_SCENARIOS: Record<string, SimScenario> = {
  "2020": {
    key: "2020",
    optionLabel: "2020 疫情熔斷（快熊：-30.1% · 1Y +93.1%）",
    title: "2020 COVID-19 疫情熔斷（快熊）",
    troughDD: -30.1,
    ret1yFromTrough: 93.1,
    naiveEntryDD: -20.0,
    tier3Hit: true,
    tier3DD: -22.0,
    tier2Hit: true,
    tier2DD: -30.0,
    tier1Hit: true,
    tier1DD: -22.5,
    summary:
      "VIX 破 40 觸發三級試探，-30% 觸發二級加倉，隨後首個 FTD 確認主倉，完美吃滿 V 型反彈。",
  },
  "2022": {
    key: "2022",
    optionLabel: "2022 激進加息（慢熊：-36.4% · VIX未破40 · 1Y +43.4%）",
    title: "2022 激進加息週期（慢熊）",
    troughDD: -36.4,
    ret1yFromTrough: 43.4,
    naiveEntryDD: -20.0,
    tier3Hit: true,
    tier3DD: -24.0,
    tier2Hit: true,
    tier2DD: -30.5,
    tier1Hit: true,
    tier1DD: -33.0,
    summary:
      "VIX 全年未破 40，靠「50DMA 廣度 <15%」與「-30% 深度加倉」及 2023 初 FTD+廣度推力完成低位佈局，大幅優於 -20% 單次接刀。",
  },
  "2025": {
    key: "2025",
    optionLabel: "2025 關稅衝擊（快熊：-23.0% · VIX>45 · 1Y +41.4%）",
    title: "2025 關稅衝擊（快熊）",
    troughDD: -23.0,
    ret1yFromTrough: 41.4,
    naiveEntryDD: -20.0,
    tier3Hit: true,
    tier3DD: -20.5,
    tier2Hit: false,
    tier2DD: null,
    tier1Hit: true,
    tier1DD: -17.5,
    summary:
      "4/4 VIX 收 45.31 觸發三級 25%，4/9 暴漲 +12.16% 及隨後 FTD 與 VIX 回落 <30 觸發主倉，總投入 75% 現金且最大浮虧極低。",
  },
  "2018": {
    key: "2018",
    optionLabel: "2018 Q4 加息（極快熊：-23.6% · 3天見底 · 1Y +44.9%）",
    title: "2018 Q4 加息閃崩（極快熊）",
    troughDD: -23.6,
    ret1yFromTrough: 44.9,
    naiveEntryDD: -20.0,
    tier3Hit: true,
    tier3DD: -21.0,
    tier2Hit: false,
    tier2DD: null,
    tier1Hit: true,
    tier1DD: -18.0,
    summary:
      "平安夜觸底後僅 1 個交易日反轉，1 月初確認 FTD 與廣度修復進場主倉，保留 25% 備用金的同時鎖定低風險反彈。",
  },
  "2008": {
    key: "2008",
    optionLabel: "2008 金融海嘯（極端慢熊：-55.6% · 1Y +78.9%）",
    title: "2007–2009 全球金融海嘯（極端慢熊）",
    troughDD: -55.6,
    ret1yFromTrough: 78.9,
    naiveEntryDD: -20.0,
    tier3Hit: true,
    tier3DD: -25.0,
    tier2Hit: true,
    tier2DD: -35.0,
    tier1Hit: true,
    tier1DD: -48.0,
    summary:
      "單次 -20% 全倉最大浮虧高達 -44.5%；三維組合透過右側止損過濾假突破，將主倉留到 2009 年 3 月真實 FTD 與廣度推力才重倉投入。",
  },
};

export const OPEN_ITEMS: ChecklistItem[] = [
  {
    id: "o1",
    title: "跳空低開承接測試（Gap-Down Reversal）",
    desc: "若低開 ≥-1.5%，觀察 10:30 ET 前是否收復開盤價並站上 VWAP（威科夫彈簧結構）。",
  },
  {
    id: "o2",
    title: "首小時相對成交量（RVOL ≥ 1.5x）",
    desc: "對比過去 20 日首小時均量：放量守住前低為機構承接；放量續跌則當日禁止左側接刀。",
  },
  {
    id: "o3",
    title: "VIX 脈衝與美債 10Y 殖利率聯動",
    desc: "檢查 VIX（或 VXN）衝高後是否留長上影線回落，且 US10Y 盤中不再創高。",
  },
];

export const CLOSE_ITEMS: ChecklistItem[] = [
  {
    id: "c1",
    title: "核對收盤精確回撤水位（DD = Close / ATH - 1）",
    desc: "以 16:05 ET 後收盤價為準，標記 -15% / -20% / -25% / -30% 所屬區間。",
  },
  {
    id: "c2",
    title: "日線 K 棒與 FTD 追隨日檢核",
    desc: "確認是否出現長下影線鎚子線／看漲吞沒，或反彈第 4–10 日收漲 ≥+1.7% 且量高於前日。",
  },
  {
    id: "c3",
    title: "均線乖離率與市場廣度（Breadth）檢核",
    desc: "檢查納指成分股站上 50DMA 比例是否自 <15% 修復，以及單日上漲量佔比是否 ≥80%。",
  },
  {
    id: "c4",
    title: "檢視右側止損保護線（FTD 起漲低點）",
    desc: "若已建立一級右側主倉，確認收盤未跌破 FTD 對應的反彈起漲低點；若跌破則執行減半風控。",
  },
];

export const DATA_SOURCES = [
  {
    label: "Nasdaq Index Insights (2026-11)",
    url: "https://www.nasdaq.com/articles/global-indexes/beyond-the-headlines-of-20-percent-drawdown",
  },
  {
    label: "Nasdaq Scorecard (2025-04)",
    url: "https://www.nasdaq.com/articles/index-monthly-scorecard-april-2025",
  },
  {
    label: "FinLab VIX>40 回測",
    url: "https://finlab.finance/en/blog/vix-us-stock-crash-investing-python",
  },
  {
    label: "FinLab QQQ 逢低買入",
    url: "https://finlab.finance/en/blog/buy-the-dip-strategy",
  },
  {
    label: "Forbes / O'Neil FTD 研究",
    url: "https://www.forbes.com/sites/randywatts/2025/03/07/follow-through-day-study-update/",
  },
  {
    label: "RIA (2026-11)",
    url: "https://realinvestmentadvice.com/resources/blog/nasdaq-registers-fifth-bear-market-in-ten-years/",
  },
  {
    label: "Macrotrends",
    url: "https://www.macrotrends.net/1320/nasdaq-historical-chart",
  },
  {
    label: "MacroMicro 廣度",
    url: "https://en.macromicro.me/charts/96064/nasdaq100-ma50-ma200-breadth",
  },
];

/* ================================================================
   Pure Evaluation Functions
   ================================================================ */

export function evaluateSignalLogic(inputs: SignalInputs): SignalResult {
  const { close, ath, vix, breadth, hasFTD, hasUpVol, hasVixCool, hasMA } = inputs;
  const dd =
    Number.isFinite(close) && Number.isFinite(ath) && ath > 0
      ? (close / ath - 1) * 100
      : 0;

  if (dd <= -20 && hasFTD && (hasUpVol || hasVixCool || hasMA)) {
    return {
      dd,
      tier: "【一級高勝率確認買入信號】",
      shortTier: "一級高勝率確認買入",
      tone: "emerald",
      deploy: "投入剩餘預備現金的 40%–50%（主倉進場）",
      action:
        "同時滿足熊市空間（≤-20%）、右側 FTD 追隨日（≥+1.7%放量）及廣度／情緒／均線確認，屬於歷史 1 年勝率 >90% 之黃金買點。",
      stopRule:
        "強制風控：若後續收盤跌破本次 FTD 對應的反彈起漲低點，立即將該筆右側倉位減半或止損，防範結構慢熊假突破。",
    };
  }

  if (dd <= -30 || (dd <= -20 && hasVixCool)) {
    return {
      dd,
      tier: "【二級左側深度加倉信號】",
      shortTier: "二級左側深度加倉",
      tone: "cyan",
      deploy: "投入預備現金的 25%–30%",
      action:
        "已觸及深度價值區間（回撤 ≤-30%）或恐慌情緒自極值回落（VIX 40→30），適合分批買入 QQQ／QQQM 原型 ETF，等待右側 FTD 確認主倉。",
      stopRule: "將階段性低點設為後續右側主倉的止損參考線。",
    };
  }

  if (dd <= -20 && (vix >= 40 || breadth < 15)) {
    return {
      dd,
      tier: "【三級左側試探信號】",
      shortTier: "三級左側試探",
      tone: "amber",
      deploy: "投入預備現金的 20%–25%",
      action:
        "納指進入熊市區間且出現極端恐慌（VIX ≥40）或廣度出清（站上 50DMA <15%），可建立首筆左側試探倉位，嚴禁在高波動時使用槓桿 ETF。",
      stopRule: "保留 75% 現金等待更深回撤或右側 FTD 放量確認。",
    };
  }

  if (dd <= -20) {
    return {
      dd,
      tier: "【觀察預警信號（熊市啟動）】",
      shortTier: "熊市啟動・警戒觀望",
      tone: "rose",
      deploy: "0% 變動（進入每日盤中監控）",
      action:
        "收盤已跌破 -20%，但尚未出現恐慌極值（VIX <40、廣度 ≥15%）或右側 FTD，勿急於重倉接刀，提防 2000／2008／2022 式陰跌。",
      stopRule: "每日盤前與收盤持續追蹤 FTD 與廣度推力。",
    };
  }

  if (dd <= -15) {
    return {
      dd,
      tier: "【輕度警戒（逼近熊市門檻）】",
      shortTier: "逼近熊市門檻",
      tone: "amber",
      deploy: "0% 變動（備妥現金與掛單計畫）",
      action:
        "回撤位於 -15% 至 -19.9% 之間，準備好分批資金並密切關注早盤 09:30–10:30 ET 機構承接力度。",
      stopRule: "尚未觸發熊市建倉流程。",
    };
  }

  return {
    dd,
    tier: "無買入信號（常態觀望）",
    shortTier: "常態觀望",
    tone: "neutral",
    deploy: "0%（維持現有底倉，保留抄底現金）",
    action: "納指尚未進入 -20% 技術性熊市區間，維持日常紀律觀察。",
    stopRule: "無需啟動右側止損。",
  };
}

export function evaluateLiveVerdict(
  d: NasdaqBearLiveData,
  effectiveBreadth: number,
  sig: SignalResult
): LiveVerdictResult {
  const c1 = d.ixic.reboundPct >= 20;
  const c2 = d.ixic.above200Streak >= 5;
  const c3 = !!d.ixic.goldenCross;
  const c4Full = d.vix.close < 20 && effectiveBreadth > 60;
  const c4Half = !c4Full && d.vix.close < 20;

  const exitScore =
    (c1 ? 1 : 0) + (c2 ? 1 : 0) + (c3 ? 1 : 0) + (c4Full ? 1 : c4Half ? 0.5 : 0);
  const exitedBear = exitScore >= 3;
  const dist50 = d.ixic.sma50 ? (d.ixic.close / d.ixic.sma50 - 1) * 100 : 0;
  const pullbackAdd = exitedBear && dist50 >= -7 && dist50 <= 2;

  let finalAction = "觀望・投入 0%";
  let finalPill = `自動判定：${sig.shortTier}`;
  let tone: SignalTone = sig.tone;

  if (d.ixic.ddPct <= -20 && d.ixic.ftd) {
    finalAction = "一級主倉・投入 50%";
    finalPill = "自動判定：一級高勝率確認買入";
    tone = "emerald";
  } else if (
    d.ixic.ddPct <= -30 ||
    (d.ixic.ddPct <= -20 && d.vix.above40Recent && d.vix.close < 30)
  ) {
    finalAction = "二級加倉・投入 25%";
    finalPill = "自動判定：二級左側深度加倉";
    tone = "cyan";
  } else if (d.ixic.ddPct <= -20 && (d.vix.close >= 40 || effectiveBreadth < 15)) {
    finalAction = "三級試探・投入 25%";
    finalPill = "自動判定：三級左側試探";
    tone = "amber";
  } else if (pullbackAdd) {
    finalAction = "脫離回踩・加倉 25%";
    finalPill = "自動判定：脫離熊市確認・回踩加倉區";
    tone = "emerald";
  } else if (exitedBear) {
    finalAction = "確認脫離・等回踩";
    finalPill = "自動判定：確認脫離熊市（防追高）";
    tone = "cyan";
  }

  const factors: ExitFactorItem[] = [
    {
      id: 1,
      label: "低點反彈 ≥+20%",
      detail: `現 +${d.ixic.reboundPct.toFixed(1)}%`,
      status: c1 ? "pass" : "fail",
    },
    {
      id: 2,
      label: "站穩 200DMA ≥5日",
      detail: `現 ${d.ixic.above200Streak} 日`,
      status: c2 ? "pass" : "fail",
    },
    {
      id: 3,
      label: "50/200DMA 黃金交叉",
      detail: c3 ? "已形成" : "未形成",
      status: c3 ? "pass" : "fail",
    },
    {
      id: 4,
      label: "VIX<20 且廣度>60%",
      detail: `VIX ${d.vix.close.toFixed(1)} · 廣度 ${effectiveBreadth.toFixed(0)}%`,
      status: c4Full ? "pass" : c4Half ? "partial" : "fail",
    },
  ];

  return {
    exitScore,
    exitedBear,
    pullbackAdd,
    finalAction,
    finalPill,
    tone,
    factors,
  };
}

export function runCapitalSimulation(capitalInput: number, scenarioKey: string) {
  const capital = Number.isFinite(capitalInput) && capitalInput > 0 ? capitalInput : 100000;
  const sc = SIM_SCENARIOS[scenarioKey] ?? SIM_SCENARIOS["2022"];

  const troughPrice = 100 * (1 + sc.troughDD / 100);
  const naiveEntryPrice = 100 * (1 + sc.naiveEntryDD / 100);
  const price1YAfterTrough = troughPrice * (1 + sc.ret1yFromTrough / 100);
  const naiveWorstDD = ((troughPrice - naiveEntryPrice) / naiveEntryPrice) * 100;
  const naiveEndVal = capital * (price1YAfterTrough / naiveEntryPrice);
  const naiveRet = ((naiveEndVal - capital) / capital) * 100;

  let invested = 0;
  let shares = 0;
  const tranches: Array<{ label: string; pct: number; dd: number; amount: number }> = [];

  if (sc.tier3Hit && sc.tier3DD !== null) {
    const amt = capital * 0.25;
    const p = 100 * (1 + sc.tier3DD / 100);
    invested += amt;
    shares += amt / p;
    tranches.push({ label: "三級試探", pct: 25, dd: sc.tier3DD, amount: amt });
  }
  if (sc.tier2Hit && sc.tier2DD !== null) {
    const amt = capital * 0.25;
    const p = 100 * (1 + sc.tier2DD / 100);
    invested += amt;
    shares += amt / p;
    tranches.push({ label: "二級加倉", pct: 25, dd: sc.tier2DD, amount: amt });
  }
  if (sc.tier1Hit && sc.tier1DD !== null) {
    const amt = capital * 0.5;
    const p = 100 * (1 + sc.tier1DD / 100);
    invested += amt;
    shares += amt / p;
    tranches.push({ label: "一級主倉", pct: 50, dd: sc.tier1DD, amount: amt });
  }

  const cashLeft = capital - invested;
  const avgCost = invested > 0 ? invested / shares : 100;
  const compWorstDD = Math.min(0, ((troughPrice - avgCost) / avgCost) * 100);
  const compEndVal = cashLeft + shares * price1YAfterTrough;
  const compRet = ((compEndVal - capital) / capital) * 100;

  return {
    scenario: sc,
    capital,
    investedPct: Math.round((invested / capital) * 100),
    cashLeft,
    tranches,
    composite: {
      endVal: compEndVal,
      retPct: compRet,
      worstDD: compWorstDD,
    },
    naive: {
      endVal: naiveEndVal,
      retPct: naiveRet,
      worstDD: naiveWorstDD,
    },
  };
}

export function formatUSD(v: number): string {
  return "$" + Math.round(v).toLocaleString("en-US");
}
