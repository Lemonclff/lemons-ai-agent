"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Scale,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Activity,
  Gauge,
  Target,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { cn } from "@/lib/utils";
import type { QqqValuationPayload } from "@/app/api/qqq-valuation/route";

interface QqqValuationPanelProps {
  /** Increment from parent whenever user clicks parent sync button */
  refreshKey?: number;
  /** Pre-fetched valuation payload from parent to avoid duplicate fetches & lag */
  initialData?: QqqValuationPayload | null;
  context?: "workbench" | "bear";
  onNotify?: (msg: string) => void;
}

const SCENARIO_MULTIPLES = [
  { pe: 20, label: "20x 熊市深度折價", tag: "極端低估" },
  { pe: 24, label: "24x 合理偏低區", tag: "吸引買點" },
  { pe: 27.5, label: "27.5x 10年中位數", tag: "歷史中軸" },
  { pe: 32, label: "32x 牛市溢價區", tag: "樂觀情境" },
  { pe: 36, label: "36x 泡沫警戒線", tag: "過熱區間" },
];

export function QqqValuationPanel({
  refreshKey = 0,
  initialData = null,
  context = "workbench",
  onNotify,
}: QqqValuationPanelProps) {
  const [data, setData] = useState<QqqValuationPayload | null>(initialData);
  const [loading, setLoading] = useState(!initialData);
  const [epsGrowthPct, setEpsGrowthPct] = useState(12);

  useEffect(() => {
    if (initialData) {
      setData(initialData);
      setLoading(false);
    }
  }, [initialData]);

  const fetchValuation = useCallback(
    async (force: boolean) => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/qqq-valuation?${force ? "refresh=1&" : ""}t=${Date.now()}`,
          { cache: "no-store" }
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload: QqqValuationPayload = await res.json();
        setData(payload);
        if (force && onNotify) {
          onNotify(
            payload.isLive
              ? `QQQ 估值模型已更新（${payload.marketDate} · $${payload.price}）`
              : "QQQ 估值源暫時受限，顯示最新驗證快照"
          );
        }
      } catch {
        if (force && onNotify) onNotify("QQQ 估值抓取失敗，請稍後再試");
      } finally {
        setLoading(false);
      }
    },
    [onNotify]
  );

  // Only fetch if parent didn't already provide fresh data, or when refreshKey increments
  useEffect(() => {
    if (refreshKey > 0) {
      fetchValuation(true);
    } else if (!initialData) {
      fetchValuation(false);
    }
  }, [fetchValuation, refreshKey, initialData]);

  const scenarioRows = useMemo(() => {
    if (!data) return [];
    const nextEps = data.impliedEps * (1 + epsGrowthPct / 100);
    return SCENARIO_MULTIPLES.map((item) => {
      const targetPrice = Number((nextEps * item.pe).toFixed(2));
      const diffPct = Number((((targetPrice - data.price) / data.price) * 100).toFixed(1));
      return {
        ...item,
        targetPrice,
        diffPct,
      };
    });
  }, [data, epsGrowthPct]);

  if (!data) {
    return (
      <div className="rounded-2xl border-2 border-black bg-[#171e19] text-white shadow-[6px_6px_0px_0px_#000] p-6 sm:p-8 flex flex-col items-center justify-center gap-3 min-h-[240px]">
        <RefreshCw size={24} className="animate-spin text-[#ffe17c]" />
        <p className="text-sm font-extrabold tracking-tight">
          正在拉取 QQQ 10 年週線與即時 P/E 估值數據…
        </p>
      </div>
    );
  }

  const tierBg =
    data.tier === "deep-value"
      ? "bg-[#ffe17c] text-black"
      : data.tier === "attractive"
      ? "bg-[#b7c6c2] text-black"
      : data.tier === "fair"
      ? "bg-white text-black"
      : "bg-[#171e19] text-[#ffe17c]";

  const contextTip =
    context === "bear"
      ? "結合熊市戰情室：若同時滿足「納指回撤 ≥ -20%」且「QQQ 估值分數 ≥ 65 / P/E ≤ 23x」，歷史 12 個月勝率顯著拉升。"
      : "結合 Q⁴ 月供工作台：估值分數 ≥ 60 時適合強化 QQQ／QQQM 紀律月供；分數 < 40 時宜降低 TQQQ 槓桿比重並保留抄底現金。";

  return (
    <div className="space-y-5">
      {/* 1. Hero Valuation Verdict Card */}
      <section className="rounded-2xl border-2 border-black bg-[#ffe17c] text-black shadow-[8px_8px_0px_0px_#000] overflow-hidden">
        <div className="bg-[#171e19] text-white px-4 py-2.5 border-b-2 border-black flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57] border border-black" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e] border border-black" />
            <span className="h-3 w-3 rounded-full bg-[#28c840] border border-black" />
            <span className="ml-1 text-xs font-extrabold tracking-wide text-[#ffe17c] uppercase">
              QQQ 多維度估值引擎 · {data.marketDate}
            </span>
          </div>

          <button
            type="button"
            onClick={() => fetchValuation(true)}
            disabled={loading}
            className="neo-btn inline-flex items-center gap-1.5 bg-[#ffe17c] text-black px-3 min-h-[34px] text-xs font-extrabold disabled:opacity-60"
          >
            <RefreshCw size={12} className={cn(loading && "animate-spin")} />
            <span>{loading ? "更新中…" : "刷新估值"}</span>
          </button>
        </div>

        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Score Box */}
          <div className="lg:col-span-3 flex items-center lg:flex-col justify-between lg:justify-center gap-3 rounded-2xl border-2 border-black bg-[#171e19] text-white p-4 shadow-[4px_4px_0px_0px_#000]">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#b7c6c2]">
                綜合估值性價比
              </div>
              <div className="flex items-baseline gap-1 mt-1">
                <span className="font-display text-4xl sm:text-5xl font-extrabold text-[#ffe17c] tabular-nums">
                  {data.score}
                </span>
                <span className="text-sm font-bold text-[#b7c6c2]">/ 100</span>
              </div>
            </div>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border-2 border-black px-3 py-1 text-xs font-extrabold",
                tierBg
              )}
            >
              <Scale size={12} />
              {data.verdictTitle}
            </span>
          </div>

          {/* Live Price & Fair Value Narrative */}
          <div className="lg:col-span-9 space-y-3">
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-black/70">
                  QQQ 現價
                </span>
                <span className="font-display text-3xl sm:text-4xl font-extrabold tabular-nums">
                  ${data.price.toFixed(2)}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-0.5 rounded-lg border-2 border-black px-2 py-0.5 text-xs font-extrabold tabular-nums",
                    data.changePct >= 0
                      ? "bg-[#b7c6c2] text-black"
                      : "bg-[#171e19] text-[#ffe17c]"
                  )}
                >
                  {data.changePct >= 0 ? (
                    <TrendingUp size={12} />
                  ) : (
                    <TrendingDown size={12} />
                  )}
                  {data.changePct >= 0 ? "+" : ""}
                  {data.changePct.toFixed(2)}%
                </span>
              </div>

              <div className="text-xs sm:text-sm font-extrabold">
                10年公允中軸：
                <span className="underline decoration-2 underline-offset-2 tabular-nums">
                  ${data.fairValue.toFixed(2)}
                </span>
                <span className="ml-1.5 text-black/80 tabular-nums">
                  ({data.fairGapPct >= 0 ? "+" : ""}
                  {data.fairGapPct}% · {data.zScore >= 0 ? "+" : ""}
                  {data.zScore}σ)
                </span>
              </div>
            </div>

            <p className="text-sm font-bold leading-relaxed text-black/90">
              {data.verdictSummary} {data.actionGuide}
            </p>

            <div className="rounded-xl border-2 border-black bg-white px-3.5 py-2.5 text-xs font-bold text-black flex items-start gap-2 shadow-[3px_3px_0px_0px_#000]">
              <ShieldCheck size={15} className="shrink-0 mt-0.5" />
              <span>{contextTip}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4 Core Valuation Metric Cards (2x2 Mobile, 4-col Desktop) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: P/E & 10Y Percentile */}
        <div className="rounded-2xl border-2 border-black bg-white text-black p-3.5 sm:p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-black/70">
              本益比 TTM P/E
            </span>
            <span className="rounded-md border border-black bg-[#ffe17c] px-1.5 py-0.5 text-[10px] font-extrabold">
              {data.pePercentile}% 分位
            </span>
          </div>
          <div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums">
              {data.peTrailing.toFixed(2)}x
            </div>
            <div className="text-[11px] font-bold text-black/70 mt-0.5">
              預估 Forward ≈ {data.peForwardEst.toFixed(1)}x · 中位 {data.pe10yMedian}x
            </div>
          </div>
          <div className="space-y-1">
            <div className="h-2.5 w-full rounded-full border-2 border-black bg-[#f4f4f5] overflow-hidden">
              <div
                className="h-full bg-[#171e19]"
                style={{ width: `${Math.max(6, data.pePercentile)}%` }}
              />
            </div>
            <div className="flex justify-between text-[10px] font-bold text-black/60 tabular-nums">
              <span>低 {data.pe10yLow}x</span>
              <span>{data.peSource}</span>
              <span>高 {data.pe10yHigh}x</span>
            </div>
          </div>
        </div>

        {/* Card 2: ERP vs US10Y */}
        <div className="rounded-2xl border-2 border-black bg-[#b7c6c2] text-black p-3.5 sm:p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-black/80">
              風險溢價 ERP
            </span>
            <Gauge size={14} strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums">
              {data.erpPct >= 0 ? "+" : ""}
              {data.erpPct.toFixed(2)}%
            </div>
            <div className="text-[11px] font-bold text-black/80 mt-0.5 tabular-nums">
              盈餘殖利率 {data.earningsYieldPct.toFixed(2)}% − 美債 {data.us10y.toFixed(2)}%
            </div>
          </div>
          <div className="text-[11px] font-extrabold border-t-2 border-black/20 pt-1.5">
            {data.erpPct >= 0.5
              ? "股票相對美債具顯著吸引力"
              : data.erpPct >= -0.5
              ? "股債性價比大致均衡"
              : "高美債利率壓縮短線溢價"}
          </div>
        </div>

        {/* Card 3: 200D & 200W MA Bias */}
        <div className="rounded-2xl border-2 border-black bg-white text-black p-3.5 sm:p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-black/70">
              均線乖離安全墊
            </span>
            <Activity size={14} strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold tabular-nums">
              {data.bias200dPct >= 0 ? "+" : ""}
              {data.bias200dPct.toFixed(1)}%
            </div>
            <div className="text-[11px] font-bold text-black/70 mt-0.5 tabular-nums">
              200日線 ${data.sma200d.toFixed(1)} · 50日線 ${data.sma50d.toFixed(1)}
            </div>
          </div>
          <div className="text-[11px] font-extrabold border-t-2 border-black/15 pt-1.5 tabular-nums">
            200週線 ${data.sma200w.toFixed(1)}（{data.bias200wPct >= 0 ? "+" : ""}
            {data.bias200wPct.toFixed(1)}%）
          </div>
        </div>

        {/* Card 4: 10Y Channel & 52W Range */}
        <div className="rounded-2xl border-2 border-black bg-[#171e19] text-white p-3.5 sm:p-4 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#b7c6c2]">
              10年回歸通道
            </span>
            <Target size={14} className="text-[#ffe17c]" />
          </div>
          <div>
            <div className="font-display text-2xl sm:text-3xl font-extrabold text-[#ffe17c] tabular-nums">
              {data.zScore >= 0 ? "+" : ""}
              {data.zScore.toFixed(2)}σ
            </div>
            <div className="text-[11px] font-bold text-[#b7c6c2] mt-0.5 tabular-nums">
              10年複合成長 CAGR ≈ {data.cagr10yPct}%
            </div>
          </div>
          <div className="text-[11px] font-bold text-white/90 border-t border-white/15 pt-1.5 tabular-nums">
            -1σ ${data.bandMinus1.toFixed(0)} · +1σ ${data.bandPlus1.toFixed(0)}
          </div>
        </div>
      </section>

      {/* 3. 10-Year Valuation Channel Chart + 4-Dimension Score Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Chart */}
        <div className="lg:col-span-8 rounded-2xl border-2 border-black bg-white text-black p-4 sm:p-5 shadow-[6px_6px_0px_0px_#000] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-base sm:text-lg font-extrabold">
                QQQ 10 年對數回歸估值通道（週線）
              </h3>
              <p className="text-xs font-bold text-black/65">
                對數線性公允中軸 · ±1σ 估值區間 · 200 週長線牛熊分界
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-black border border-black" />
                QQQ 現價
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ffe17c] border border-black" />
                公允中軸
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#b7c6c2] border border-black" />
                ±1σ / 200W
              </span>
            </div>
          </div>

          {data.chartSeries.length > 0 ? (
            <div className="h-[260px] sm:h-[310px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data.chartSeries}
                  margin={{ top: 8, right: 10, left: -12, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4e4e7" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 11, fontWeight: 700, fill: "#171e19" }}
                    minTickGap={34}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fontWeight: 700, fill: "#171e19" }}
                    tickFormatter={(v) => `$${v}`}
                    domain={["auto", "auto"]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#171e19",
                      border: "2px solid #000",
                      borderRadius: "12px",
                      color: "#fff",
                      fontSize: "12px",
                      fontWeight: 700,
                      boxShadow: "4px 4px 0px 0px #000",
                    }}
                    formatter={(val: unknown, name: unknown) => {
                      const num = typeof val === "number" ? `$${val.toFixed(2)}` : String(val);
                      const labelMap: Record<string, string> = {
                        price: "QQQ 價格",
                        fair: "10年公允中軸",
                        plus1: "+1σ 偏貴線",
                        minus1: "-1σ 低估線",
                        sma200w: "200 週均線",
                      };
                      const key = String(name ?? "");
                      return [num, labelMap[key] || key];
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="plus1"
                    stroke="#71717a"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="fair"
                    stroke="#ca8a04"
                    strokeWidth={2}
                    strokeDasharray="6 3"
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="minus1"
                    stroke="#15803d"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="sma200w"
                    stroke="#64748b"
                    strokeWidth={1.8}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="price"
                    stroke="#000000"
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                  <ReferenceLine
                    y={data.price}
                    stroke="#000000"
                    strokeDasharray="2 2"
                    strokeOpacity={0.35}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[220px] flex items-center justify-center text-xs font-bold text-black/60 border-2 border-dashed border-black/30 rounded-xl">
              暫無歷史週線序列，請點擊右上角「刷新估值」重新拉取
            </div>
          )}

          {/* Key Price Levels Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            {[
              { label: "-2σ 極端便宜", val: `$${data.bandMinus2.toFixed(0)}`, bg: "bg-[#ffe17c]" },
              { label: "-1σ 低估吸納", val: `$${data.bandMinus1.toFixed(0)}`, bg: "bg-[#b7c6c2]" },
              { label: "公允中軸", val: `$${data.fairValue.toFixed(0)}`, bg: "bg-[#f4f4f5]" },
              { label: "+1σ 估值偏貴", val: `$${data.bandPlus1.toFixed(0)}`, bg: "bg-[#171e19] text-white" },
            ].map((b) => (
              <div
                key={b.label}
                className={cn(
                  "rounded-xl border-2 border-black px-3 py-2 flex items-center justify-between text-xs font-extrabold",
                  b.bg
                )}
              >
                <span>{b.label}</span>
                <span className="tabular-nums">{b.val}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 4-Dimension Breakdown */}
        <div className="lg:col-span-4 rounded-2xl border-2 border-black bg-[#171e19] text-white p-4 sm:p-5 shadow-[6px_6px_0px_0px_#000] flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-base sm:text-lg font-extrabold text-[#ffe17c]">
              四維度估值拆解
            </h3>
            <p className="text-xs font-bold text-[#b7c6c2] mt-0.5">
              分數越高代表折價越深、安全邊際越厚
            </p>
          </div>

          <div className="space-y-3.5">
            {data.dimensions.map((dim) => {
              const barColor =
                dim.status === "cheap"
                  ? "bg-[#ffe17c]"
                  : dim.status === "fair"
                  ? "bg-[#b7c6c2]"
                  : "bg-white/60";
              return (
                <div
                  key={dim.key}
                  className="rounded-xl border-2 border-black bg-[#272727] p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs font-extrabold">
                    <span>
                      {dim.label}{" "}
                      <span className="text-[#b7c6c2] font-bold">
                        ({dim.weightPct}%)
                      </span>
                    </span>
                    <span className="text-[#ffe17c] tabular-nums">
                      {dim.score} / 100
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full border border-black bg-[#171e19] overflow-hidden">
                    <div
                      className={cn("h-full", barColor)}
                      style={{ width: `${Math.max(5, dim.score)}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-extrabold text-white tabular-nums">
                    {dim.reading}
                  </div>
                  <div className="text-[11px] font-medium text-[#b7c6c2]">
                    {dim.note}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Interactive 12-Month Target Price & P/E Scenario Matrix */}
      <section className="rounded-2xl border-2 border-black bg-white text-black p-4 sm:p-5 shadow-[6px_6px_0px_0px_#000] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-display text-base sm:text-lg font-extrabold flex items-center gap-2">
              <SlidersHorizontal size={17} />
              未來 12 個月 EPS 成長 × P/E 目標價推演
            </h3>
            <p className="text-xs font-bold text-black/65 mt-0.5">
              基準隱含 EPS ≈ ${data.impliedEps.toFixed(2)}（由現價 ÷ TTM P/E 推算）· 調整明年盈利增速觀察潛在空間
            </p>
          </div>

          <div className="rounded-xl border-2 border-black bg-[#ffe17c] px-3.5 py-2 flex items-center gap-3 min-w-[230px]">
            <span className="text-xs font-extrabold whitespace-nowrap">
              預估 EPS 增速
            </span>
            <input
              type="range"
              min={0}
              max={25}
              step={1}
              value={epsGrowthPct}
              onChange={(e) => setEpsGrowthPct(Number(e.target.value))}
              aria-label="預估 EPS 增速百分比"
              className="w-full accent-black cursor-pointer"
            />
            <span className="font-display text-sm font-extrabold tabular-nums min-w-[42px] text-right">
              +{epsGrowthPct}%
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {scenarioRows.map((row) => {
            const isUpside = row.diffPct >= 0;
            const isMedian = row.pe === 27.5;
            return (
              <div
                key={row.pe}
                className={cn(
                  "rounded-xl border-2 border-black p-3 flex flex-col justify-between gap-1.5",
                  isMedian
                    ? "bg-[#ffe17c] shadow-[4px_4px_0px_0px_#000]"
                    : "bg-[#f4f4f5] shadow-[3px_3px_0px_0px_#000]"
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-extrabold">{row.pe}x P/E</span>
                  <span className="rounded-md border border-black bg-white px-1.5 py-0.5 text-[10px] font-extrabold">
                    {row.tag}
                  </span>
                </div>
                <div className="font-display text-2xl font-extrabold tabular-nums">
                  ${row.targetPrice.toFixed(1)}
                </div>
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-[11px] font-bold text-black/70">
                    相對現價
                  </span>
                  <span
                    className={cn(
                      "rounded-md border border-black px-1.5 py-0.5 tabular-nums",
                      isUpside
                        ? "bg-[#b7c6c2] text-black"
                        : "bg-[#171e19] text-[#ffe17c]"
                    )}
                  >
                    {isUpside ? "+" : ""}
                    {row.diffPct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
