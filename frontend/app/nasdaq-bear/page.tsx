"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import dynamic from "next/dynamic";
import {
  Activity,
  Award,
  History,
  BarChart3,
  CheckSquare,
  ExternalLink,
  Scale,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageContainer, PageHeader } from "@/components/ui/layout-components";
import { Badge } from "@/components/ui/badge";
import type { NasdaqBearLiveData } from "@/app/api/nasdaq-bear/route";
import {
  DEFAULT_LIVE_DATA,
  DATA_SOURCES,
  evaluateSignalLogic,
  evaluateLiveVerdict,
  type SignalInputs,
} from "./data";
import { LiveMarketHeader } from "./components/LiveMarketHeader";
import { OverviewTab } from "./components/OverviewTab";

const TabSkeleton = () => (
  <div className="rounded-2xl border-2 border-black bg-[#171e19] text-white shadow-[6px_6px_0px_0px_#000] p-8 flex items-center justify-center gap-3 min-h-[220px]">
    <RefreshCw size={20} className="animate-spin text-[#ffe17c]" />
    <span className="text-xs font-extrabold tracking-wide">載入分析模組中…</span>
  </div>
);

const QqqValuationPanel = dynamic(
  () => import("@/components/quant/QqqValuationPanel").then((m) => m.QqqValuationPanel),
  { ssr: false, loading: TabSkeleton }
);
const HistoryTab = dynamic(
  () => import("./components/HistoryTab").then((m) => m.HistoryTab),
  { ssr: false, loading: TabSkeleton }
);
const StrategiesTab = dynamic(
  () => import("./components/StrategiesTab").then((m) => m.StrategiesTab),
  { ssr: false, loading: TabSkeleton }
);
const SopTab = dynamic(
  () => import("./components/SopTab").then((m) => m.SopTab),
  { ssr: false, loading: TabSkeleton }
);

type TabId = "overview" | "valuation" | "history" | "strategies" | "sop";

const TABS: Array<{
  id: TabId;
  label: string;
  mobileLabel: string;
  icon: React.ElementType;
}> = [
  { id: "overview", label: "最高勝率總覽", mobileLabel: "總覽", icon: Award },
  { id: "valuation", label: "QQQ 估值分析", mobileLabel: "QQQ估值", icon: Scale },
  { id: "history", label: "歷史熊市庫", mobileLabel: "歷史庫", icon: History },
  { id: "strategies", label: "策略與模擬", mobileLabel: "策略", icon: BarChart3 },
  { id: "sop", label: "每日開收市 SOP", mobileLabel: "SOP", icon: CheckSquare },
];

function liveDataToSignalInputs(
  d: NasdaqBearLiveData,
  keepBreadth?: number
): SignalInputs {
  const breadth =
    typeof keepBreadth === "number" && Number.isFinite(keepBreadth)
      ? keepBreadth
      : d.breadth50;
  return {
    close: Number(d.ixic.close.toFixed(2)),
    ath: Number(d.ixic.ath.toFixed(2)),
    vix: Number(d.vix.close.toFixed(2)),
    breadth: Number(breadth.toFixed(1)),
    hasFTD: !!d.ixic.ftd,
    hasUpVol: false,
    hasVixCool: !!(d.vix.above40Recent && d.vix.close < 30),
    hasMA: !!(d.ixic.sma200 && d.ixic.close > d.ixic.sma200),
  };
}

export default function NasdaqBearPage() {
  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [liveData, setLiveData] = useState<NasdaqBearLiveData>(DEFAULT_LIVE_DATA);
  const [signalInputs, setSignalInputs] = useState<SignalInputs>(() =>
    liveDataToSignalInputs(DEFAULT_LIVE_DATA)
  );
  const [loading, setLoading] = useState(false);
  const [lastSyncText, setLastSyncText] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [valuationRefreshKey, setValuationRefreshKey] = useState(0);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const breadthRef = useRef<number>(DEFAULT_LIVE_DATA.breadth50);
  breadthRef.current = signalInputs.breadth;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const fetchLiveMarket = useCallback(
    async (manualTrigger: boolean) => {
      setLoading(true);
      if (manualTrigger) {
        setValuationRefreshKey((k) => k + 1);
      }
      try {
        const res = await fetch(
          `/api/nasdaq-bear?${manualTrigger ? "refresh=1&" : ""}t=${Date.now()}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload: NasdaqBearLiveData = await res.json();
        if (payload?.ixic) {
          setLiveData(payload);
          setSignalInputs(liveDataToSignalInputs(payload, breadthRef.current));
          setLastSyncText(
            new Date().toLocaleTimeString("zh-Hant", { hour12: false })
          );
          if (manualTrigger) {
            showToast(
              payload.isLive
                ? `已同步最新即時行情（${payload.marketDate} · IXIC ${payload.ixic.close.toFixed(0)}）`
                : "即時源暫時受限，已載入最新驗證快照"
            );
          }
        }
      } catch {
        if (manualTrigger) {
          showToast("抓取失敗，暫時保留最新驗證快照");
        }
      } finally {
        setLoading(false);
      }
    },
    [showToast]
  );

  // Initial fetch on mount
  useEffect(() => {
    fetchLiveMarket(false);
  }, [fetchLiveMarket]);

  // Optional 5-min auto refresh
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      fetchLiveMarket(false);
    }, 300_000);
    return () => clearInterval(id);
  }, [autoRefresh, fetchLiveMarket]);

  // Cleanup toast timer
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const liveSignal = useMemo(
    () =>
      evaluateSignalLogic(
        liveDataToSignalInputs(liveData, signalInputs.breadth)
      ),
    [liveData, signalInputs.breadth]
  );

  const liveVerdict = useMemo(
    () => evaluateLiveVerdict(liveData, signalInputs.breadth, liveSignal),
    [liveData, signalInputs.breadth, liveSignal]
  );

  const handleToggleAutoRefresh = (checked: boolean) => {
    setAutoRefresh(checked);
    showToast(checked ? "已開啟每 5 分鐘自動更新" : "已關閉自動定時更新");
  };

  const handleSyncInputsFromLive = () => {
    setSignalInputs(liveDataToSignalInputs(liveData, signalInputs.breadth));
    showToast(`已套用 ${liveData.marketDate} 即時行情`);
  };

  return (
    <PageContainer className="pb-6">
      {/* Page Title Header */}
      <PageHeader
        badge={
          <Badge variant="success" size="sm" className="gap-1.5">
            <Activity size={11} />
            1990–2026 實證量化
          </Badge>
        }
        title="納指熊市（≥-20%）量化戰情室"
        description="IXIC / NDX 歷史回撤週期 · 多維策略勝率對比 · 每日美股開收市 SOP"
      />

      {/* Live API & Automated Verdict Hero */}
      <LiveMarketHeader
        data={liveData}
        verdict={liveVerdict}
        loading={loading}
        lastSyncText={lastSyncText}
        autoRefresh={autoRefresh}
        onToggleAutoRefresh={handleToggleAutoRefresh}
        onManualRefresh={() => fetchLiveMarket(true)}
        onJumpToSop={() => setActiveTab("sop")}
      />

      {/* Mobile-Optimized Segmented Navigation Tabs (Sticky below Navbar) */}
      <div className="sticky top-[calc(4rem+env(safe-area-inset-top,0px))] sm:top-[calc(5rem+env(safe-area-inset-top,0px))] z-20 -mx-4 px-4 sm:mx-0 sm:px-0 py-2 bg-[var(--color-surface)] border-b-2 border-black sm:border-b-0 sm:py-0">
        <div
          role="tablist"
          aria-label="納指熊市戰情室分頁"
          className="grid grid-cols-5 sm:inline-flex gap-1 sm:gap-1.5 p-1.5 rounded-2xl bg-[#171e19] border-2 border-black shadow-[4px_4px_0px_0px_#000] w-full sm:w-auto"
        >
          {TABS.map((tab) => {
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
                  "flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 rounded-xl px-1 sm:px-4 py-2 min-h-[46px] sm:min-h-[40px] text-[10px] sm:text-xs font-extrabold border-2 transition-all duration-150",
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

      {/* Active Tab Panel */}
      <div className="page-enter" key={activeTab}>
        {activeTab === "overview" && (
          <OverviewTab
            liveData={liveData}
            onGoToSop={() => setActiveTab("sop")}
          />
        )}
        {activeTab === "valuation" && (
          <QqqValuationPanel
            refreshKey={valuationRefreshKey}
            context="bear"
            onNotify={showToast}
          />
        )}
        {activeTab === "history" && <HistoryTab />}
        {activeTab === "strategies" && <StrategiesTab />}
        {activeTab === "sop" && (
          <SopTab
            inputs={signalInputs}
            onChangeInputs={setSignalInputs}
            liveData={liveData}
            onSyncFromLive={handleSyncInputsFromLive}
            onNotify={showToast}
          />
        )}
      </div>

      {/* Empirical Data Sources Footer */}
      <footer className="border-t border-[var(--color-border)] pt-5 text-xs text-[var(--color-text-muted)] space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-[var(--color-text-secondary)]">
            實證數據來源：
          </span>
          {DATA_SOURCES.map((src) => (
            <a
              key={src.label}
              href={src.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-secondary)] px-2.5 py-1 text-[11px] text-cyan-400 hover:border-cyan-500/40 transition"
            >
              <span>{src.label}</span>
              <ExternalLink size={10} />
            </a>
          ))}
        </div>
        <p className="text-[11px] text-[var(--color-text-muted)]">
          僅供量化研究與策略紀律參考，不構成投資建議。即時數據由本機伺服器直接向 Yahoo Finance 抓取（3 分鐘快取）。
        </p>
      </footer>

      {/* Mobile-safe Floating Toast */}
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-50 transition-all duration-200",
          "bottom-[calc(var(--bottom-nav-height)+16px+env(safe-area-inset-bottom,0px))] md:bottom-6",
          toastMsg
            ? "translate-y-0 opacity-100"
            : "translate-y-3 opacity-0"
        )}
      >
        <div className="rounded-xl bg-[#ffe17c] border-2 border-black px-4 py-2.5 text-xs font-extrabold text-black shadow-[4px_4px_0px_0px_#000] whitespace-nowrap">
          {toastMsg}
        </div>
      </div>
    </PageContainer>
  );
}
