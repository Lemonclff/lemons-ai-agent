"use client";

import { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  ZAxis,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";
import {
  fmtUsd,
  buildScenarioSnapshot,
  type CustomBacktestParams,
  type CustomBacktestResult,
  type MarketRow,
  type ScenarioSnapshot,
} from "../engine";
import { CustomControlsPanel } from "./CustomControlsPanel";

interface CustomPortfoliosTabProps {
  liveSeries: MarketRow[];
  params: CustomBacktestParams;
  result: CustomBacktestResult;
  scenarioA: ScenarioSnapshot | null;
  scenarioB: ScenarioSnapshot | null;
  onChangeParams: (next: CustomBacktestParams) => void;
  onLockA: () => void;
  onLockB: () => void;
  onNotify: (msg: string) => void;
}

type ViewFilter = "all" | "perf" | "fees" | "risk";

export function CustomPortfoliosTab({
  liveSeries,
  params,
  result,
  scenarioA,
  scenarioB,
  onChangeParams,
  onLockA,
  onLockB,
  onNotify,
}: CustomPortfoliosTabProps) {
  const { isDark } = useTheme();
  const [viewMode, setViewMode] = useState<ViewFilter>("all");

  const snapA = useMemo(
    () => scenarioA ?? buildScenarioSnapshot(result, "方案 A（初始基準）"),
    [scenarioA, result]
  );
  const snapB = useMemo(
    () => scenarioB ?? buildScenarioSnapshot(result, "目前即時試算"),
    [scenarioB, result]
  );

  const axisTickColor = isDark ? "#94a3b8" : "#64748b";
  const gridColor = isDark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.08)";
  const tooltipStyle = {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    border: isDark
      ? "1px solid rgba(148,163,184,0.25)"
      : "1px solid rgba(15,23,42,0.12)",
    borderRadius: "12px",
    color: isDark ? "#f1f5f9" : "#0f172a",
    fontSize: "12px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
  };

  // Chart datasets
  const growthChartData = useMemo(
    () =>
      result.labels.map((ym, i) => ({
        ym,
        qmtq: result.curveQmTq[i],
        dip: result.curveDip[i],
        trigger: result.triggerPoints[i],
        base: result.curveBase[i],
        qqq: result.curveQ[i],
        qqqi: result.curveI[i],
        bgf: result.curveB[i],
      })),
    [result]
  );

  const cashflowChartData = useMemo(
    () =>
      result.labels.map((ym, i) => ({
        ym,
        qqqiCash: result.monthlyQqqiCash[i],
        tqqqPrem: result.monthlyTqqqPrem[i],
        cumPct: result.cumDivPctCost[i],
      })),
    [result]
  );

  const drawdownChartData = useMemo(
    () =>
      result.labels.map((ym, i) => ({
        ym,
        qmtq: result.ddQmTq[i],
        qqq: result.ddQ[i],
        dip: result.ddDip[i],
        qqqi: result.ddI[i],
        bgf: result.ddB[i],
      })),
    [result]
  );

  const structureData = useMemo(
    () => [
      { name: "總本金投入", value: Math.round(result.summary.totalInvested), color: "#38BDF8" },
      { name: "純資本利得", value: Math.round(result.summary.pureCapitalGain), color: "#A78BFA" },
      { name: "累計配息再投入", value: Math.round(result.summary.totalDivsAll), color: "#10B981" },
    ],
    [result]
  );

  const frontierData = useMemo(
    () =>
      result.scorecard.map((r) => ({
        name: r.shortName,
        fullName: r.name,
        x: Number(r.vol.toFixed(1)),
        y: Number(r.cagr.toFixed(1)),
        z: r.tag ? 160 : 95,
        color: r.color,
      })),
    [result]
  );

  // Diagnosis winners
  const qmtqRow = result.scorecard[0];
  const dipRow = result.scorecard[1];
  const winnerVal = qmtqRow.finalVal >= dipRow.finalVal ? qmtqRow : dipRow;
  const winnerSharpe = result.scorecard.reduce((a, b) => (b.sharpe > a.sharpe ? b : a));
  const bestVal = Math.max(...result.scorecard.map((r) => r.finalVal));
  const bestSharpe = Math.max(...result.scorecard.map((r) => r.sharpe));
  const bestDd = Math.max(...result.scorecard.map((r) => r.maxDd));

  // Heatmap last 12 months
  const heatmapRows = useMemo(() => {
    const mQmTq = result.scorecard[0].monthlyRets;
    const mDip = result.scorecard[1].monthlyRets;
    const mQ = result.scorecard[3].monthlyRets;
    const total = mDip.length;
    const start = Math.max(0, total - 12);
    const out: Array<{ ym: string; rQ: number; rDip: number; rQm: number }> = [];
    for (let i = total - 1; i >= start; i--) {
      out.push({
        ym: result.labels[i + 1] ?? "",
        rQ: (mQ[i] || 0) * 100,
        rDip: (mDip[i] || 0) * 100,
        rQm: (mQmTq[i] || 0) * 100,
      });
    }
    return out;
  }, [result]);

  // Next-Stage Action Table
  const latest = liveSeries[liveSeries.length - 1];
  const peakQ = Math.max(...liveSeries.map((d) => d.qqq));
  const peakM = Math.max(...liveSeries.map((d) => d.qqqm));
  const reservePool = params.initialCapital * (params.reservePoolPct / 100);

  const showSection = (group: Exclude<ViewFilter, "all">) =>
    viewMode === "all" || viewMode === group;

  const diffFinal = snapB.dipFinal - snapA.dipFinal;

  const renderDiff = (val: number, unit: "$" | "%" | "n", higherBetter = true) => {
    if (Math.abs(val) < 0.01) {
      return <span className="text-[var(--color-text-muted)]">0</span>;
    }
    const good = higherBetter ? val > 0 : val < 0;
    const sign = val > 0 ? "+" : "";
    const text =
      unit === "$"
        ? `${sign}${fmtUsd(val)}`
        : unit === "%"
          ? `${sign}${val.toFixed(1)}%`
          : `${sign}${val.toFixed(2)}`;
    return (
      <span className={cn("font-bold", good ? "text-emerald-400" : "text-rose-400")}>
        {text}
      </span>
    );
  };

  const heatCellCls = (pct: number) => {
    if (pct >= 4) return "bg-emerald-500/25 text-emerald-400 font-bold";
    if (pct > 0) return "bg-emerald-500/10 text-emerald-400";
    if (pct <= -4) return "bg-rose-500/25 text-rose-400 font-bold";
    return "bg-rose-500/10 text-rose-400";
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left Sidebar (Desktop) / Collapsible Drawer Card (Mobile) */}
      <CustomControlsPanel
        params={params}
        rawTierSum={result.rawTierSum}
        liveSeries={liveSeries}
        onChange={onChangeParams}
        onLockA={onLockA}
        onLockB={onLockB}
        onNotify={onNotify}
      />

      {/* Right Main Dashboard */}
      <div className="lg:col-span-8 xl:col-span-9 space-y-5 min-w-0">
        {/* View Filter Pills + Option Mode Chip */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-none p-1 rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)]">
            {[
              { id: "all" as const, label: "完整總覽" },
              { id: "perf" as const, label: "走勢與 A/B" },
              { id: "fees" as const, label: "佣金與評分" },
              { id: "risk" as const, label: "回撤與掛單" },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setViewMode(v.id)}
                className={cn(
                  "shrink-0 rounded-lg px-3 min-h-[36px] text-xs font-semibold transition pressable",
                  viewMode === v.id
                    ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-bold"
                    : "border border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                )}
              >
                {v.label}
              </button>
            ))}
          </div>

          <span className="font-mono text-[11px] px-2.5 py-1.5 rounded-xl bg-fuchsia-500/12 text-fuchsia-400 border border-fuchsia-500/30 self-start sm:self-auto">
            {params.useTqqqCc
              ? `期權：${params.ccCycleDays}日${params.ccCycleDays === 7 ? "週" : "月"}結 · ${Math.round(params.ccOtm * 100)}% OTM · ${Math.round(params.ccCov * 100)}%倉`
              : "期權：已關閉（純持有 TQQQ）"}
          </span>
        </div>

        {/* 4 KPI Summary Cards (2x2 on mobile, 4-col on xl) */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 tabular-nums">
          <div className="card-surface p-3.5 sm:p-4">
            <div className="text-[11px] text-[var(--color-text-muted)] font-medium truncate">
              QQQ×QQQI 淨資產
            </div>
            <div className="font-mono text-lg sm:text-2xl font-bold text-amber-400 mt-1">
              {fmtUsd(result.summary.finalDip)}
            </div>
            <div className="text-[11px] text-[var(--color-text-secondary)] mt-1 truncate">
              較一般定投 {result.summary.diffVsBase >= 0 ? "+" : ""}
              {fmtUsd(result.summary.diffVsBase)}
            </div>
          </div>

          <div className="card-surface p-3.5 sm:p-4 border-fuchsia-500/35">
            <div className="text-[11px] text-fuchsia-400 font-medium truncate">
              QQQM×TQQQ 淨資產
            </div>
            <div className="font-mono text-lg sm:text-2xl font-bold text-fuchsia-400 mt-1">
              {fmtUsd(result.summary.finalQmTq)}
            </div>
            <div className="text-[11px] text-[var(--color-text-secondary)] mt-1 truncate">
              對比 QQQ×QQQI {result.summary.diffQmTqVsDip >= 0 ? "+" : ""}
              {fmtUsd(result.summary.diffQmTqVsDip)}
            </div>
          </div>

          <div className="card-surface p-3.5 sm:p-4">
            <div className="text-[11px] text-[var(--color-text-muted)] font-medium truncate">
              總回報 / 實收現金流
            </div>
            <div className="font-mono text-lg sm:text-2xl font-bold text-cyan-400 mt-1">
              {result.summary.totalReturnPct >= 0 ? "+" : ""}
              {result.summary.totalReturnPct.toFixed(1)}%
            </div>
            <div className="flex items-center justify-between text-[11px] text-[var(--color-text-secondary)] mt-1 gap-1">
              <span className="truncate">本 {fmtUsd(result.summary.totalInvested)}</span>
              <span className="text-emerald-400 font-mono shrink-0">
                息 {fmtUsd(result.summary.totalQqqiDiv)}
              </span>
            </div>
          </div>

          <div className="card-surface p-3.5 sm:p-4">
            <div className="text-[11px] text-[var(--color-text-muted)] font-medium truncate">
              最大回撤對比
            </div>
            <div className="flex items-baseline gap-1.5 mt-1 font-mono">
              <span className="text-lg sm:text-2xl font-bold text-amber-400">
                {result.summary.maxDdDip.toFixed(1)}%
              </span>
              <span className="text-[10px] text-[var(--color-text-muted)]">vs</span>
              <span className="text-base sm:text-xl font-bold text-rose-400">
                {result.summary.maxDdQmTq.toFixed(1)}%
              </span>
            </div>
            <div className="text-[11px] text-[var(--color-text-secondary)] mt-1 truncate">
              100% QQQ {result.summary.maxDdQ.toFixed(1)}%
            </div>
          </div>
        </div>

        {/* Automated Quant Verdict Banner */}
        <div className="rounded-2xl px-4 py-3.5 bg-[#171e19] text-white border-2 border-black shadow-[4px_4px_0px_0px_#000] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-start sm:items-center gap-2 leading-relaxed text-[#d4ddd9]">
            <span className="px-2.5 py-0.5 rounded-md bg-[#ffe17c] text-black border border-black font-mono text-[10px] font-extrabold shrink-0 mt-0.5 sm:mt-0">
              QUANT 診斷
            </span>
            <span>
              總資產勝出：<strong className="text-[#ffe17c]">{winnerVal.name}</strong>（
              {fmtUsd(winnerVal.finalVal)}）；風險性價比冠軍：
              <strong className="text-white">{winnerSharpe.name}</strong>（Sharpe{" "}
              {winnerSharpe.sharpe.toFixed(2)}）。
            </span>
          </div>
          <span className="font-mono text-[11px] font-bold text-[#b7c6c2] shrink-0">
            {params.useSma200
              ? `200日線避險：觸發 ${result.hedgeMonths} 個月`
              : "200日線避險：關閉"}
          </span>
        </div>

        {/* Scenario A vs B Side-by-Side Comparator */}
        {showSection("perf") && (
          <div className="card-surface p-4 sm:p-5 border-cyan-500/30 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                  最終結果並排對比台（方案 A vs 方案 B）
                </h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  鎖定一組參數為方案 A，再調整月供、抄底點或風控即時檢視差異
                </p>
              </div>
              <span
                className={cn(
                  "font-mono text-xs px-2.5 py-1 rounded-xl border self-start sm:self-auto",
                  Math.abs(diffFinal) < 10
                    ? "bg-[var(--color-surface-elevated)] border-[var(--color-border)] text-[var(--color-text-secondary)]"
                    : diffFinal > 0
                      ? "bg-fuchsia-500/15 border-fuchsia-500/35 text-fuchsia-400"
                      : "bg-cyan-500/15 border-cyan-500/35 text-cyan-400"
                )}
              >
                {Math.abs(diffFinal) < 10
                  ? "兩方案一致（調整參數即可比較）"
                  : diffFinal > 0
                    ? `${snapB.label} 領先 ${fmtUsd(diffFinal)}`
                    : `${snapA.label} 領先 ${fmtUsd(Math.abs(diffFinal))}`}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[var(--color-text-muted)] font-mono">
                    <th className="py-2 pr-3">比較指標</th>
                    <th className="py-2 px-2 text-right text-cyan-400">{snapA.label}</th>
                    <th className="py-2 px-2 text-right text-fuchsia-400">{snapB.label}</th>
                    <th className="py-2 pl-2 text-right">差異 (B−A)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] font-mono">
                  <tr>
                    <td className="py-2 pr-3 font-sans text-[var(--color-text-secondary)] whitespace-nowrap">
                      參數摘要
                    </td>
                    <td className="py-2 px-2 text-right font-sans text-[11px] text-[var(--color-text-secondary)]">
                      {snapA.desc}
                    </td>
                    <td className="py-2 px-2 text-right font-sans text-[11px] text-[var(--color-text-secondary)]">
                      {snapB.desc}
                    </td>
                    <td className="py-2 pl-2 text-right text-[var(--color-text-muted)]">—</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-sans text-[var(--color-text-secondary)] whitespace-nowrap">
                      總投入本金
                    </td>
                    <td className="py-2 px-2 text-right text-cyan-400">{fmtUsd(snapA.totalInvested)}</td>
                    <td className="py-2 px-2 text-right text-fuchsia-400">{fmtUsd(snapB.totalInvested)}</td>
                    <td className="py-2 pl-2 text-right">{renderDiff(snapB.totalInvested - snapA.totalInvested, "$", false)}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-sans text-[var(--color-text-secondary)] whitespace-nowrap">
                      QQQ×QQQI 期末資產
                    </td>
                    <td className="py-2 px-2 text-right text-cyan-400 font-bold">{fmtUsd(snapA.dipFinal)}</td>
                    <td className="py-2 px-2 text-right text-fuchsia-400 font-bold">{fmtUsd(snapB.dipFinal)}</td>
                    <td className="py-2 pl-2 text-right">{renderDiff(snapB.dipFinal - snapA.dipFinal, "$", true)}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-sans text-[var(--color-text-secondary)] whitespace-nowrap">
                      QQQ×QQQI 回報 / CAGR
                    </td>
                    <td className="py-2 px-2 text-right text-cyan-400">
                      {snapA.dipRet.toFixed(1)}% / {snapA.dipCagr.toFixed(1)}%
                    </td>
                    <td className="py-2 px-2 text-right text-fuchsia-400">
                      {snapB.dipRet.toFixed(1)}% / {snapB.dipCagr.toFixed(1)}%
                    </td>
                    <td className="py-2 pl-2 text-right">{renderDiff(snapB.dipCagr - snapA.dipCagr, "%", true)}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-sans text-[var(--color-text-secondary)] whitespace-nowrap">
                      QQQ×QQQI 夏普 / 回撤
                    </td>
                    <td className="py-2 px-2 text-right text-cyan-400">
                      {snapA.dipSharpe.toFixed(2)} / {snapA.dipDd.toFixed(1)}%
                    </td>
                    <td className="py-2 px-2 text-right text-fuchsia-400">
                      {snapB.dipSharpe.toFixed(2)} / {snapB.dipDd.toFixed(1)}%
                    </td>
                    <td className="py-2 pl-2 text-right">{renderDiff(snapB.dipSharpe - snapA.dipSharpe, "n", true)}</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-sans text-[var(--color-text-secondary)] whitespace-nowrap">
                      QQQM×TQQQ 資產 (回撤)
                    </td>
                    <td className="py-2 px-2 text-right text-cyan-400">
                      {fmtUsd(snapA.qmtqFinal)} ({snapA.qmtqDd.toFixed(1)}%)
                    </td>
                    <td className="py-2 px-2 text-right text-fuchsia-400">
                      {fmtUsd(snapB.qmtqFinal)} ({snapB.qmtqDd.toFixed(1)}%)
                    </td>
                    <td className="py-2 pl-2 text-right">{renderDiff(snapB.qmtqFinal - snapA.qmtqFinal, "$", true)}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Chart 1: Portfolio Growth */}
        {showSection("perf") && (
          <div className="card-surface p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                  圖表 1：總資產成長與雙組策略正面對決
                </h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  對比 QQQM×TQQQ、QQQ×QQQI 抄底（紅點為觸發點）、貝萊德 MDis 與 100% 基準
                </p>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/35">
                觸發金字塔抄底 {result.triggerCount} 次
              </span>
            </div>
            <div className="h-72 sm:h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={growthChartData}
                  margin={{ top: 8, right: 8, left: -8, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="ym"
                    tick={{ fill: axisTickColor, fontSize: 10 }}
                    minTickGap={24}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: axisTickColor, fontSize: 10 }}
                    tickFormatter={(v) => `$${Math.round(Number(v) / 1000)}k`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v, name) =>
                      v == null ? [null, null] : [fmtUsd(Number(v)), String(name ?? "")]
                    }
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Line isAnimationActive={false} type="monotone" dataKey="qmtq" name="QQQM×TQQQ" stroke="#E879F9" strokeWidth={2.6} dot={false} />
                  <Line isAnimationActive={false} type="monotone" dataKey="dip" name="QQQ×QQQI(抄底)" stroke="#F59E0B" strokeWidth={2.5} dot={false} />
                  <Line
                    isAnimationActive={false}
                    type="monotone"
                    dataKey="trigger"
                    name="抄底觸發點"
                    stroke="transparent"
                    dot={{ r: 5, fill: "#ef4444", stroke: "#fef08a", strokeWidth: 1.5 }}
                    activeDot={{ r: 7 }}
                    connectNulls={false}
                  />
                  <Line isAnimationActive={false} type="monotone" dataKey="base" name="一般定投" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="5 4" dot={false} />
                  <Line isAnimationActive={false} type="monotone" dataKey="qqq" name="100% QQQ" stroke="#38BDF8" strokeWidth={1.8} dot={false} />
                  <Line isAnimationActive={false} type="monotone" dataKey="qqqi" name="100% QQQI" stroke="#10B981" strokeWidth={1.8} dot={false} />
                  <Line isAnimationActive={false} type="monotone" dataKey="bgf" name="貝萊德MDis" stroke="#2DD4BF" strokeWidth={2.1} strokeDasharray="6 3" dot={false} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Quant Scorecard (7 Strategies) */}
        {showSection("fees") && (
          <div className="card-surface p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                  全策略機構級量化績效對比表（Quant Scorecard）
                </h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  七大策略之年化 CAGR、波動率、夏普、索提諾、最大回撤、卡瑪與實收息
                </p>
              </div>
              <span className="font-mono text-[11px] px-2.5 py-1 rounded-xl bg-[var(--color-surface-elevated)] border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                {params.useTax30 ? "30%股息稅" : "稅前0%"} · 佣金：{params.useFutuFees ? "已計入" : "關閉"}
              </span>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-2.5 tabular-nums">
              {result.scorecard.map((r) => (
                <div
                  key={r.name}
                  className={cn(
                    "rounded-xl border p-3 space-y-2",
                    r.tag === "highlight-qmtq"
                      ? "bg-fuchsia-500/10 border-fuchsia-500/35"
                      : r.tag === "highlight-dip"
                        ? "bg-amber-500/10 border-amber-500/35"
                        : r.tag === "highlight-bgf"
                          ? "bg-teal-500/10 border-teal-500/35"
                          : "bg-[var(--color-surface)]/60 border-[var(--color-border)]"
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold" style={{ color: r.color }}>
                      {r.name}
                    </span>
                    <span className="font-mono text-sm font-bold text-[var(--color-text-primary)]">
                      {fmtUsd(r.finalVal)}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-[11px] font-mono">
                    <div>
                      <div className="text-[10px] text-[var(--color-text-muted)]">CAGR</div>
                      <div className="text-cyan-400 font-semibold">
                        {r.cagr >= 0 ? "+" : ""}
                        {r.cagr.toFixed(1)}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--color-text-muted)]">Sharpe</div>
                      <div className="text-[var(--color-text-primary)] font-semibold">
                        {r.sharpe.toFixed(2)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[var(--color-text-muted)]">最大回撤</div>
                      <div className="text-rose-400 font-semibold">{r.maxDd.toFixed(1)}%</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-[var(--color-text-muted)]">息/期權金</div>
                      <div className="text-emerald-400 font-semibold">{fmtUsd(r.income)}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[var(--color-text-muted)] font-mono">
                    <th className="py-2.5 pr-3">投資組合策略</th>
                    <th className="py-2.5 px-2 text-right">期末資產</th>
                    <th className="py-2.5 px-2 text-right">累計回報</th>
                    <th className="py-2.5 px-2 text-right">CAGR</th>
                    <th className="py-2.5 px-2 text-right">波動率</th>
                    <th className="py-2.5 px-2 text-right">Sharpe</th>
                    <th className="py-2.5 px-2 text-right">Sortino</th>
                    <th className="py-2.5 px-2 text-right">最大回撤</th>
                    <th className="py-2.5 px-2 text-right">Calmar</th>
                    <th className="py-2.5 px-2 text-right">息/期權金</th>
                    <th className="py-2.5 pl-2 text-right">富途佣金</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] font-mono">
                  {result.scorecard.map((r) => (
                    <tr
                      key={r.name}
                      className={cn(
                        "transition-colors",
                        r.tag === "highlight-qmtq"
                          ? "bg-fuchsia-500/10"
                          : r.tag === "highlight-dip"
                            ? "bg-amber-500/10"
                            : r.tag === "highlight-bgf"
                              ? "bg-teal-500/10"
                              : "hover:bg-[var(--color-surface-elevated)]/40"
                      )}
                    >
                      <td className="py-2.5 pr-3 font-sans font-bold whitespace-nowrap" style={{ color: r.color }}>
                        {r.name}
                      </td>
                      <td className={cn("py-2.5 px-2 text-right", r.finalVal === bestVal ? "text-emerald-400 font-bold" : "text-[var(--color-text-primary)]")}>
                        {fmtUsd(r.finalVal)}
                      </td>
                      <td className={cn("py-2.5 px-2 text-right", r.retPct >= 0 ? "text-emerald-400" : "text-rose-400")}>
                        {r.retPct >= 0 ? "+" : ""}
                        {r.retPct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2 text-right text-cyan-400">
                        {r.cagr >= 0 ? "+" : ""}
                        {r.cagr.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--color-text-secondary)]">
                        {r.vol.toFixed(1)}%
                      </td>
                      <td className={cn("py-2.5 px-2 text-right", r.sharpe === bestSharpe ? "text-emerald-400 font-bold" : "text-[var(--color-text-primary)]")}>
                        {r.sharpe.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--color-text-secondary)]">
                        {r.sortino.toFixed(2)}
                      </td>
                      <td className={cn("py-2.5 px-2 text-right", r.maxDd === bestDd ? "text-emerald-400 font-bold" : "text-rose-400")}>
                        {r.maxDd.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--color-text-secondary)]">
                        {r.calmar.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-2 text-right text-emerald-400">{fmtUsd(r.income)}</td>
                      <td className={cn("py-2.5 pl-2 text-right", r.fees > 0 ? "text-amber-400" : "text-teal-400")}>
                        {r.fees > 0 ? `-${fmtUsd(r.fees)}` : "$0"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Futu Commission, Option Fee & Tax Breakdown */}
        {showSection("fees") && (
          <div className="card-surface p-4 sm:p-5 border-amber-500/30 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-amber-400">
                  富途佣金、期權費與稅負完整明細表
                </h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  正股最低 $1.99/筆（&lt;1股碎股 $0）、期權最低 $2.29/筆、預扣稅與內扣管理費率
                </p>
              </div>
              <span className="font-mono text-[11px] px-2.5 py-1 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
                {params.useFutuFees ? `期權 ${params.ccCycleDays} 日結算` : "富途佣金已關閉"}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs tabular-nums">
                <thead>
                  <tr className="border-b border-[var(--color-border)] text-[var(--color-text-muted)] font-mono">
                    <th className="py-2 pr-3">組合 / 標的</th>
                    <th className="py-2 px-2 text-right">正股次/費</th>
                    <th className="py-2 px-2 text-right">期權次/費</th>
                    <th className="py-2 px-2 text-right">預扣稅</th>
                    <th className="py-2 px-2 text-right">顯性總費</th>
                    <th className="py-2 px-2 text-right">佔本金</th>
                    <th className="py-2 pl-2 text-right">管理費率</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)] font-mono">
                  {result.feeBreakdown.map((f, idx) => {
                    const totalExplicit = f.stockFees + f.optFees + f.taxPaid;
                    const pctCost = f.invested > 0 ? (totalExplicit / f.invested) * 100 : 0;
                    return (
                      <tr
                        key={f.name}
                        className={cn(
                          idx === 0
                            ? "bg-amber-500/10"
                            : idx === 1
                              ? "bg-fuchsia-500/10"
                              : idx === 2
                                ? "bg-teal-500/10"
                                : "hover:bg-[var(--color-surface-elevated)]/40"
                        )}
                      >
                        <td className="py-2 pr-3 font-sans font-semibold text-[var(--color-text-primary)] whitespace-nowrap">
                          {f.name}
                        </td>
                        <td className="py-2 px-2 text-right text-amber-400 whitespace-nowrap">
                          {f.stockTrades}次 · {f.stockFees > 0 ? `-${fmtUsd(f.stockFees)}` : "$0"}
                        </td>
                        <td className="py-2 px-2 text-right text-fuchsia-400 whitespace-nowrap">
                          {f.optTrades}次 · {f.optFees > 0 ? `-${fmtUsd(f.optFees)}` : "$0"}
                        </td>
                        <td className="py-2 px-2 text-right text-cyan-400">
                          {f.taxPaid > 0 ? `-${fmtUsd(f.taxPaid)}` : "$0"}
                        </td>
                        <td
                          className={cn(
                            "py-2 px-2 text-right font-bold",
                            totalExplicit > 0 ? "text-rose-400" : "text-emerald-400"
                          )}
                        >
                          {totalExplicit > 0 ? `-${fmtUsd(totalExplicit)}` : "$0"}
                        </td>
                        <td className="py-2 px-2 text-right text-[var(--color-text-secondary)]">
                          {pctCost.toFixed(2)}%
                        </td>
                        <td className="py-2 pl-2 text-right text-[var(--color-text-muted)] whitespace-nowrap">
                          {f.er}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Charts 2 & 3: Cashflow + Underwater Drawdown */}
        {showSection("risk") && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            <div className="card-surface p-4 sm:p-5">
              <div className="mb-3">
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                  圖表 2：每月現金流（QQQI 息 vs TQQQ 期權金）
                </h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  柱狀比較月度現金流，黃線為累計派息佔總成本回收率 (%)
                </p>
              </div>
              <div className="h-64 sm:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    data={cashflowChartData}
                    margin={{ top: 8, right: 4, left: -12, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="ym"
                      tick={{ fill: axisTickColor, fontSize: 10 }}
                      minTickGap={24}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="left"
                      tick={{ fill: axisTickColor, fontSize: 10 }}
                      tickFormatter={(v) => `$${v}`}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tick={{ fill: "#f59e0b", fontSize: 10 }}
                      tickFormatter={(v) => `${v}%`}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(v, name) => {
                        const lbl = String(name ?? "");
                        const num = Number(v ?? 0);
                        return lbl.includes("%") ? [`${num.toFixed(2)}%`, lbl] : [fmtUsd(num), lbl];
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "10.5px" }} />
                    <Bar isAnimationActive={false} yAxisId="left" dataKey="qqqiCash" name="QQQI 月股息" fill="#10B981" radius={[3, 3, 0, 0]} />
                    <Bar isAnimationActive={false} yAxisId="left" dataKey="tqqqPrem" name="TQQQ 期權金" fill="#E879F9" radius={[3, 3, 0, 0]} />
                    <Line isAnimationActive={false} yAxisId="right" type="monotone" dataKey="cumPct" name="累計回本 (%)" stroke="#F59E0B" strokeWidth={2.2} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card-surface p-4 sm:p-5">
              <div className="mb-3">
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                  圖表 3：歷史回撤深度對比（Underwater）
                </h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  直觀對比五組策略在跌市波段中的抗跌能力
                </p>
              </div>
              <div className="h-64 sm:h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={drawdownChartData}
                    margin={{ top: 8, right: 8, left: -14, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis
                      dataKey="ym"
                      tick={{ fill: axisTickColor, fontSize: 10 }}
                      minTickGap={24}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={["auto", 0]}
                      tick={{ fill: axisTickColor, fontSize: 10 }}
                      tickFormatter={(v) => `${v}%`}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(v, name) => [`${Number(v ?? 0).toFixed(1)}%`, String(name ?? "")]}
                    />
                    <Legend wrapperStyle={{ fontSize: "10.5px" }} />
                    <Area isAnimationActive={false} type="monotone" dataKey="qmtq" name="QQQM×TQQQ" stroke="#E879F9" fill="#E879F9" fillOpacity={0.14} strokeWidth={1.9} />
                    <Area isAnimationActive={false} type="monotone" dataKey="qqq" name="100% QQQ" stroke="#F43F5E" fill="#F43F5E" fillOpacity={0.11} strokeWidth={1.7} />
                    <Area isAnimationActive={false} type="monotone" dataKey="dip" name="QQQ×QQQI" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.11} strokeWidth={1.9} />
                    <Area isAnimationActive={false} type="monotone" dataKey="bgf" name="貝萊德MDis" stroke="#2DD4BF" fill="#2DD4BF" fillOpacity={0.13} strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* Charts 4 & 5: Efficient Frontier Scatter + Capital Structure Doughnut */}
        {showSection("perf") && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="card-surface p-4 sm:p-5 xl:col-span-7">
              <div className="mb-3">
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                  圖表 4：風險與回報效率散點圖（Efficient Frontier）
                </h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  越靠「左上方」（低波動、高年化 CAGR）代表風險調整後性價比越佳
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 12, right: 16, left: -10, bottom: 8 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis
                      type="number"
                      dataKey="x"
                      name="年化波動率"
                      unit="%"
                      tick={{ fill: axisTickColor, fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="number"
                      dataKey="y"
                      name="年化 CAGR"
                      unit="%"
                      tick={{ fill: axisTickColor, fontSize: 10 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <ZAxis type="number" dataKey="z" range={[70, 180]} />
                    <Tooltip
                      contentStyle={tooltipStyle}
                      cursor={{ strokeDasharray: "3 3" }}
                      formatter={(v, name) => [`${v}%`, String(name ?? "")]}
                      labelFormatter={(_l, payload) =>
                        String((payload?.[0]?.payload as { fullName?: string })?.fullName ?? "")
                      }
                    />
                    <Scatter data={frontierData}>
                      {frontierData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
              {/* Compact Legend Pills */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {frontierData.map((f) => (
                  <span
                    key={f.name}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-surface)]/70 border border-[var(--color-border)] px-2 py-0.5 text-[10px] text-[var(--color-text-secondary)] tabular-nums"
                  >
                    <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: f.color }} />
                    <span>{f.name}</span>
                    <span className="font-mono text-[var(--color-text-muted)]">
                      ({f.x}%/{f.y}%)
                    </span>
                  </span>
                ))}
              </div>
            </div>

            <div className="card-surface p-4 sm:p-5 xl:col-span-5 flex flex-col justify-between">
              <div className="mb-2">
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                  圖表 5：QQQ×QQQI 期末資金來源結構
                </h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  拆解總本金、純資本利得與累計稅後配息再投入佔比
                </p>
              </div>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={structureData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={56}
                      outerRadius={84}
                      paddingAngle={3}
                    >
                      {structureData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      formatter={(v, name) => [fmtUsd(Number(v ?? 0)), String(name ?? "")]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[var(--color-border)] text-center tabular-nums">
                {structureData.map((s) => (
                  <div key={s.name}>
                    <div className="flex items-center justify-center gap-1 text-[10px] text-[var(--color-text-muted)]">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                      <span className="truncate">{s.name}</span>
                    </div>
                    <div className="font-mono text-xs font-bold text-[var(--color-text-primary)] mt-0.5">
                      {fmtUsd(s.value)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Heatmap + Next-Stage Bear Limit Order Table */}
        {showSection("risk") && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Heatmap */}
            <div className="card-surface p-4 sm:p-5 xl:col-span-6 space-y-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                  近 12 個月雙組月度回報熱力對照
                </h2>
                <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                  逐月檢視 QQQ×QQQI vs QQQM×TQQQ 單月時間加權回報
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-center border-collapse text-[11px] font-mono tabular-nums">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] text-[var(--color-text-muted)]">
                      <th className="py-2 text-left pr-2">月份</th>
                      <th className="py-2 px-1.5">QQQ</th>
                      <th className="py-2 px-1.5">Q×QI</th>
                      <th className="py-2 px-1.5">QM×TQ</th>
                      <th className="py-2 pl-1.5 text-right">勝出</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)]">
                    {heatmapRows.map((row) => (
                      <tr key={row.ym}>
                        <td className="py-1.5 text-left pr-2 text-[var(--color-text-secondary)] whitespace-nowrap">
                          {row.ym}
                        </td>
                        <td className={cn("py-1.5 px-1.5", heatCellCls(row.rQ))}>
                          {row.rQ >= 0 ? "+" : ""}
                          {row.rQ.toFixed(1)}%
                        </td>
                        <td className={cn("py-1.5 px-1.5", heatCellCls(row.rDip))}>
                          {row.rDip >= 0 ? "+" : ""}
                          {row.rDip.toFixed(1)}%
                        </td>
                        <td className={cn("py-1.5 px-1.5", heatCellCls(row.rQm))}>
                          {row.rQm >= 0 ? "+" : ""}
                          {row.rQm.toFixed(1)}%
                        </td>
                        <td className="py-1.5 pl-1.5 text-right font-sans font-semibold whitespace-nowrap">
                          {row.rQm >= row.rDip ? (
                            <span className="text-fuchsia-400">QM×TQ</span>
                          ) : (
                            <span className="text-amber-400">Q×QI</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Next-Stage Bear Action Table */}
            <div className="card-surface p-4 sm:p-5 xl:col-span-6 space-y-3 flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                    下一階段熊市分批買入動態掛單表
                  </h2>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                    高點 QQQ ${peakQ.toFixed(2)} / QQQM ${peakM.toFixed(2)}
                  </p>
                </div>
                <span className="font-mono text-xs px-2.5 py-1 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/35">
                  {params.reservePoolPct}% 備用池：{fmtUsd(reservePool)}
                </span>
              </div>

              <div className="overflow-x-auto flex-1">
                <table className="w-full text-left border-collapse text-xs tabular-nums">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] text-[var(--color-text-muted)] font-mono">
                      <th className="py-2 pr-2">檔位</th>
                      <th className="py-2 px-2 text-right">QQQ 目標</th>
                      <th className="py-2 px-2 text-right">QQQM 目標</th>
                      <th className="py-2 px-2 text-right">佔比</th>
                      <th className="py-2 px-2 text-right">掛單金額</th>
                      <th className="py-2 pl-2 text-right">狀態</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-border)] font-mono">
                    {result.customTiers.map((t, i) => {
                      const targetQ = peakQ * (1 + t.dd / 100);
                      const targetM = peakM * (1 + t.dd / 100);
                      const orderAmt = reservePool * t.pct;
                      const triggered = latest ? latest.qqq <= targetQ : false;
                      return (
                        <tr key={i} className="hover:bg-[var(--color-surface-elevated)]/40">
                          <td className={cn("py-2.5 pr-2 font-bold", t.dd <= -20 ? "text-rose-400" : "text-amber-400")}>
                            {t.dd}%
                          </td>
                          <td className="py-2.5 px-2 text-right font-semibold text-[var(--color-text-primary)]">
                            ${targetQ.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-2 text-right font-semibold text-indigo-400">
                            ${targetM.toFixed(2)}
                          </td>
                          <td className="py-2.5 px-2 text-right text-[var(--color-text-secondary)]">
                            {Math.round(t.pct * 100)}%
                          </td>
                          <td className="py-2.5 px-2 text-right font-semibold text-cyan-400">
                            {fmtUsd(orderAmt)}
                          </td>
                          <td className="py-2.5 pl-2 text-right font-sans">
                            {triggered ? (
                              <span className="inline-block rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/35 px-2 py-0.5 text-[11px] font-semibold">
                                已達區間
                              </span>
                            ) : (
                              <span className="inline-block rounded-lg bg-[var(--color-surface-elevated)] text-[var(--color-text-muted)] border border-[var(--color-border)] px-2 py-0.5 text-[11px]">
                                待觸發
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
