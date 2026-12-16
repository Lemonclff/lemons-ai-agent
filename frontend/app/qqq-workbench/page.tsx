"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Layers,
  Sparkles,
  BarChart3,
  SlidersHorizontal,
  RefreshCw,
  Download,
  RotateCcw,
  Scale,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageContainer, PageHeader } from "@/components/ui/layout-components";
import { Badge } from "@/components/ui/badge";
import type {
  DailySignalSnapshot,
  QqqWorkbenchApiPayload,
} from "@/app/api/qqq-workbench/route";
import type { QqqValuationPayload } from "@/app/api/qqq-valuation/route";
import {
  FALLBACK_LIVE_SERIES,
  DEFAULT_CUSTOM_PARAMS,
  OPT_DATASETS,
  mergeMonthlyApiSeries,
  runCustomPortfoliosBacktest,
  buildScenarioSnapshot,
  buildBacktestCsv,
  type CustomBacktestParams,
  type MarketRow,
  type OptCheckerInputs,
  type ScenarioSnapshot,
} from "./engine";
import { OptimalDcaTab } from "./components/OptimalDcaTab";

const TabSkeleton = () => (
  <div className="rounded-2xl border-2 border-black bg-[#171e19] text-white shadow-[6px_6px_0px_0px_#000] p-8 flex items-center justify-center gap-3 min-h-[220px]">
    <RefreshCw size={20} className="animate-spin text-[#ffe17c]" />
    <span className="text-xs font-extrabold tracking-wide">載入量化模組中…</span>
  </div>
);

const QqqValuationPanel = dynamic(
  () => import("@/components/quant/QqqValuationPanel").then((m) => m.QqqValuationPanel),
  { ssr: false, loading: TabSkeleton }
);
const SingleAssetsTab = dynamic(
  () => import("./components/SingleAssetsTab").then((m) => m.SingleAssetsTab),
  { ssr: false, loading: TabSkeleton }
);
const CustomPortfoliosTab = dynamic(
  () => import("./components/CustomPortfoliosTab").then((m) => m.CustomPortfoliosTab),
  { ssr: false, loading: TabSkeleton }
);

type MainTab = "optimal" | "valuation" | "single" | "custom";

const MAIN_TABS: Array<{
  id: MainTab;
  label: string;
  mobileLabel: string;
  icon: React.ElementType;
  activeCls: string;
}> = [
  {
    id: "optimal",
    label: "QQQ／QQQM 最佳月供檢測",
    mobileLabel: "每日月供",
    icon: Sparkles,
    activeCls: "bg-cyan-500/18 text-cyan-400 border-cyan-500/45",
  },
  {
    id: "valuation",
    label: "QQQ 估值分析",
    mobileLabel: "QQQ估值",
    icon: Scale,
    activeCls: "bg-amber-500/18 text-amber-400 border-amber-500/45",
  },
  {
    id: "single",
    label: "五大獨立標的定投比較",
    mobileLabel: "五大定投",
    icon: BarChart3,
    activeCls: "bg-emerald-500/18 text-emerald-400 border-emerald-500/45",
  },
  {
    id: "custom",
    label: "QQQ×QQQI vs QQQM×TQQQ 組合",
    mobileLabel: "組合回測",
    icon: SlidersHorizontal,
    activeCls: "bg-fuchsia-500/18 text-fuchsia-400 border-fuchsia-500/45",
  },
];

export default function QqqWorkbenchPage() {
  const [activeTab, setActiveTab] = useState<MainTab>("optimal");

  // Live data state
  const [liveSeries, setLiveSeries] = useState<MarketRow[]>(FALLBACK_LIVE_SERIES);
  const [isLive, setIsLive] = useState(false);
  const [statusLabel, setStatusLabel] = useState("正在同步最新市場數據…");
  const [loading, setLoading] = useState(false);
  const [valuationRefreshKey, setValuationRefreshKey] = useState(0);
  const [valuation, setValuation] = useState<QqqValuationPayload | null>(null);
  const [dailySignals, setDailySignals] = useState<{
    QQQ?: DailySignalSnapshot;
    QQQM?: DailySignalSnapshot;
  }>({});

  // Page 3 (Optimal DCA) state
  const [optTicker, setOptTicker] = useState<"QQQ" | "QQQM">("QQQ");
  const [optInputs, setOptInputs] = useState<OptCheckerInputs>({
    budget: 2000,
    dayOfMonth: 3,
    price: OPT_DATASETS.QQQ.latestPrice,
    high52: OPT_DATASETS.QQQ.high52,
    rsi: 48,
    ma20Bias: 0.5,
    vix: 18,
    belowMa200: "below",
    valuationScore: 56,
  });

  // Page 2 (Custom Portfolios) state
  const [customParams, setCustomParams] =
    useState<CustomBacktestParams>(DEFAULT_CUSTOM_PARAMS);
  const [scenarioA, setScenarioA] = useState<ScenarioSnapshot | null>(null);
  const [scenarioB, setScenarioB] = useState<ScenarioSnapshot | null>(null);

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const optTickerRef = useRef<"QQQ" | "QQQM">(optTicker);
  optTickerRef.current = optTicker;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const syncLiveMarket = useCallback(
    async (forceRefresh: boolean) => {
      setLoading(true);
      if (forceRefresh) {
        setValuationRefreshKey((k) => k + 1);
      }
      try {
        const qs = `${forceRefresh ? "refresh=1&" : ""}t=${Date.now()}`;
        const [wbRes, valRes] = await Promise.all([
          fetch(`/api/qqq-workbench?${qs}`, { cache: "no-store" }),
          fetch(`/api/qqq-valuation?${qs}`, { cache: "no-store" }).catch(() => null),
        ]);
        if (!wbRes.ok) throw new Error(`HTTP ${wbRes.status}`);
        const payload: QqqWorkbenchApiPayload = await wbRes.json();

        let liveValScore: number | undefined;
        if (valRes && valRes.ok) {
          const valPayload: QqqValuationPayload = await valRes.json();
          setValuation(valPayload);
          liveValScore = valPayload.score;
        }

        const syncClock = new Date().toLocaleTimeString("zh-Hant", { hour12: false });
        if (payload.ok && payload.monthly) {
          const merged = mergeMonthlyApiSeries(payload.monthly);
          if (merged) {
            setLiveSeries(merged);
            setIsLive(true);
            setStatusLabel(`即時 API 已同步（${payload.latestDate} · ${syncClock}）`);
          }
        } else {
          setIsLive(false);
          setStatusLabel("離線驗證快照（2024/02–2026/11）");
        }

        if (payload.dailySignals) {
          setDailySignals(payload.dailySignals);
          const activeSig = payload.dailySignals[optTickerRef.current];
          if (activeSig) {
            setOptInputs((prev) => ({
              ...prev,
              dayOfMonth: activeSig.dayOfMonth || prev.dayOfMonth,
              price: activeSig.price,
              high52: activeSig.high52,
              rsi: Math.min(85, Math.max(15, activeSig.rsi14)),
              ma20Bias: Math.min(12, Math.max(-12, activeSig.ma20Bias)),
              vix: Math.min(50, Math.max(10, activeSig.vix)),
              belowMa200: activeSig.belowMa200,
              valuationScore: liveValScore ?? prev.valuationScore,
            }));
          }
        } else if (typeof liveValScore === "number") {
          setOptInputs((prev) => ({ ...prev, valuationScore: liveValScore }));
        }

        if (forceRefresh) {
          showToast(
            payload.isLive
              ? `已同步最新即時行情與技術指標（${payload.latestDate}）`
              : "即時行情暫時受限，已保留驗證快照"
          );
        }
      } catch {
        setIsLive(false);
        setStatusLabel("離線驗證快照（2024/02–2026/11）");
        if (forceRefresh) showToast("同步失敗，已保留驗證快照");
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    syncLiveMarket(false);
  }, [syncLiveMarket]);

  // Compute Custom Portfolios result memoized
  const customResult = useMemo(
    () => runCustomPortfoliosBacktest(liveSeries, customParams),
    [liveSeries, customParams]
  );

  // Switch QQQ vs QQQM in Page 3
  const handleSwitchOptTicker = (next: "QQQ" | "QQQM") => {
    setOptTicker(next);
    const liveSig = dailySignals[next];
    if (liveSig) {
      setOptInputs((prev) => ({
        ...prev,
        dayOfMonth: liveSig.dayOfMonth || prev.dayOfMonth,
        price: liveSig.price,
        high52: liveSig.high52,
        rsi: Math.min(85, Math.max(15, liveSig.rsi14)),
        ma20Bias: Math.min(12, Math.max(-12, liveSig.ma20Bias)),
        vix: Math.min(50, Math.max(10, liveSig.vix)),
        belowMa200: liveSig.belowMa200,
      }));
      showToast(`已切換至 ${next}（最新現價 $${liveSig.price}）`);
    } else {
      const ds = OPT_DATASETS[next];
      setOptInputs((prev) => ({
        ...prev,
        price: ds.latestPrice,
        high52: ds.high52,
      }));
      showToast(`已切換至 ${next}（${ds.yearsLabel}實盤數據）`);
    }
  };

  const handleExportCsv = () => {
    const csv = buildBacktestCsv(customResult);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "qqq-qqqi-qqqm-tqqq-backtest.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("已匯出 UTF-8 CSV 完整回測明細");
  };

  const handleResetDefaults = () => {
    setCustomParams(DEFAULT_CUSTOM_PARAMS);
    setScenarioA(null);
    setScenarioB(null);
    showToast("已重設所有組合回測參數為預設值");
  };

  const handleLockA = () => {
    setScenarioA(buildScenarioSnapshot(customResult, "方案 A（已鎖定）"));
    showToast("已鎖定目前設定為「方案 A」，可修改參數並排對比");
  };

  const handleLockB = () => {
    setScenarioB(buildScenarioSnapshot(customResult, "方案 B（已鎖定）"));
    showToast("已鎖定目前設定為「方案 B」進行靜態對比");
  };

  return (
    <PageContainer className="pb-6">
      {/* Header */}
      <PageHeader
        badge={
          <Badge variant="accent" size="sm" className="gap-1.5">
            <Layers size={11} />
            Q⁴ 量化回測工作台
          </Badge>
        }
        title="QQQ × QQQI vs QQQM × TQQQ 量化對比"
        description="7日週期權結算 · 富途佣金與費用逐項拆解 · 彈性月供與自訂抄底 · 納入貝萊德高息 MDis (0%預扣稅)"
      />

      {/* Live Status & Action Bar */}
      <div className="rounded-2xl border-2 border-black bg-[#171e19] text-white shadow-[6px_6px_0px_0px_#000] p-3.5 sm:p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border-2 border-black px-3 py-1 text-[11px] font-extrabold",
              isLive ? "bg-[#ffe17c] text-black" : "bg-[#b7c6c2] text-black"
            )}
          >
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full border border-black",
                isLive ? "bg-[#28c840]" : "bg-[#febc2e]"
              )}
            />
            <span>{statusLabel}</span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="neo-btn inline-flex items-center gap-1.5 bg-[#b7c6c2] text-black px-3 min-h-[38px] text-xs font-extrabold"
          >
            <Download size={13} />
            <span>匯出 CSV</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="neo-btn inline-flex items-center gap-1.5 bg-white text-black px-3 min-h-[38px] text-xs font-extrabold"
          >
            <RotateCcw size={13} />
            <span>重設</span>
          </button>

          <button
            type="button"
            onClick={() => syncLiveMarket(true)}
            disabled={loading}
            className="neo-btn flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 bg-[#ffe17c] text-black px-3.5 min-h-[38px] text-xs font-extrabold disabled:opacity-60"
          >
            <RefreshCw size={13} className={cn(loading && "animate-spin")} />
            <span>{loading ? "同步中…" : "重新整理行情"}</span>
          </button>
        </div>
      </div>

      {/* Sticky Mobile-First 4-Page Segmented Switcher */}
      <div className="sticky top-[calc(4rem+env(safe-area-inset-top,0px))] sm:top-[calc(5rem+env(safe-area-inset-top,0px))] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 bg-[var(--color-surface)] border-b-2 border-black sm:border-b-0 sm:py-0">
        <div
          role="tablist"
          aria-label="Q4 量化回測工作台分頁"
          className="grid grid-cols-4 sm:inline-flex gap-1.5 p-1.5 rounded-2xl bg-[#171e19] border-2 border-black shadow-[4px_4px_0px_0px_#000] w-full sm:w-auto"
        >
          {MAIN_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 rounded-xl px-2 sm:px-4 py-2 min-h-[46px] sm:min-h-[40px] text-[11px] sm:text-xs font-extrabold border-2 transition-all duration-150",
                  active
                    ? "bg-[#ffe17c] text-black border-black shadow-[2px_2px_0px_0px_#000]"
                    : "border-transparent text-[#b7c6c2] hover:bg-[#272727] hover:text-white"
                )}
              >
                <Icon size={15} strokeWidth={2.5} className="shrink-0" />
                <span className="sm:hidden truncate max-w-full">{tab.mobileLabel}</span>
                <span className="hidden sm:inline whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Page Panel */}
      <div className="page-enter" key={activeTab}>
        {activeTab === "optimal" && (
          <OptimalDcaTab
            ticker={optTicker}
            onChangeTicker={handleSwitchOptTicker}
            inputs={optInputs}
            onChangeInputs={setOptInputs}
            liveSig={dailySignals[optTicker]}
            valuation={valuation}
            onOpenValuation={() => setActiveTab("valuation")}
            onNotify={showToast}
          />
        )}

        {activeTab === "valuation" && (
          <QqqValuationPanel
            refreshKey={valuationRefreshKey}
            initialData={valuation}
            context="workbench"
            onNotify={showToast}
          />
        )}

        {activeTab === "single" && <SingleAssetsTab liveSeries={liveSeries} />}

        {activeTab === "custom" && (
          <CustomPortfoliosTab
            liveSeries={liveSeries}
            params={customParams}
            result={customResult}
            scenarioA={scenarioA}
            scenarioB={scenarioB}
            onChangeParams={setCustomParams}
            onLockA={handleLockA}
            onLockB={handleLockB}
            onNotify={showToast}
          />
        )}
      </div>

      {/* Mobile-safe Floating Toast */}
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-50 transition-all duration-200",
          "bottom-[calc(var(--bottom-nav-height)+16px+env(safe-area-inset-bottom,0px))] md:bottom-6",
          toastMsg ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        )}
      >
        <div className="rounded-xl bg-[#ffe17c] border-2 border-black px-4 py-2.5 text-xs font-extrabold text-black shadow-[4px_4px_0px_0px_#000] whitespace-nowrap">
          {toastMsg}
        </div>
      </div>
    </PageContainer>
  );
}
