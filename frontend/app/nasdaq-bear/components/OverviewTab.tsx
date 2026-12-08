"use client";

import { useState } from "react";
import {
  TrendingDown,
  Rocket,
  ShieldCheck,
  Radar,
  Sparkles,
  Play,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  Legend,
  ReferenceLine,
} from "recharts";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";
import type { NasdaqBearLiveData } from "@/app/api/nasdaq-bear/route";
import { BEAR_EVENTS, STRATEGIES } from "../data";

interface OverviewTabProps {
  liveData: NasdaqBearLiveData;
  onGoToSop: () => void;
}

export function OverviewTab({ liveData, onGoToSop }: OverviewTabProps) {
  const { isDark } = useTheme();
  const [chartMode, setChartMode] = useState<"dd_recovery" | "days">("dd_recovery");

  const completedEvents = BEAR_EVENTS.filter((e) => e.type !== "ongoing");

  const historyChartData = completedEvents.map((e) => ({
    id: e.id,
    name: e.name,
    maxDD: e.maxDD,
    ret1y: e.ret1y ?? 0,
    daysToBottom: e.daysToBottom ?? 0,
    type: e.type,
  }));

  const strategyChartData = STRATEGIES.map((s) => ({
    name: s.shortName,
    win1y: s.win1y,
    maxDD: s.maxDD,
    selected: s.selected,
  }));

  const axisTickColor = isDark ? "#94a3b8" : "#64748b";
  const axisLabelColor = isDark ? "#e2e8f0" : "#1e293b";
  const gridColor = isDark ? "rgba(148,163,184,0.14)" : "rgba(15,23,42,0.08)";
  const tooltipStyle = {
    backgroundColor: isDark ? "#0f172a" : "#ffffff",
    border: isDark ? "1px solid rgba(148,163,184,0.25)" : "1px solid rgba(15,23,42,0.12)",
    borderRadius: "12px",
    color: isDark ? "#f1f5f9" : "#0f172a",
    fontSize: "12px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.25)",
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* KPI Strip: 2x2 compact on mobile, 4-col on xl */}
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 sm:gap-4">
        <div className="card-surface p-3.5 sm:p-4">
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-[var(--color-text-muted)]">
            <span className="truncate">1990 至今熊市</span>
            <TrendingDown size={15} className="text-rose-400 shrink-0" />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl sm:text-2xl font-bold text-[var(--color-text-primary)] tabular-nums">
              9 次
            </span>
            <span className="text-[11px] text-[var(--color-text-muted)]">
              快5 / 慢3 / 進行1
            </span>
          </div>
          <p className="mt-1.5 text-[11px] sm:text-xs text-[var(--color-text-secondary)] leading-relaxed">
            快熊平均 3–38 天見底；結構慢熊需 10–30 個月。
          </p>
        </div>

        <div className="card-surface p-3.5 sm:p-4">
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-[var(--color-text-muted)]">
            <span className="truncate">NDX ≥15% 回撤 1Y</span>
            <Rocket size={15} className="text-cyan-400 shrink-0" />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl sm:text-2xl font-bold text-cyan-400 tabular-nums">
              100%
            </span>
            <span className="text-[11px] font-semibold text-emerald-400">
              均漲 +51%
            </span>
          </div>
          <p className="mt-1.5 text-[11px] sm:text-xs text-[var(--color-text-secondary)] leading-relaxed">
            近 20 年 8 次事件 2 年均漲 +85%，見底 1 年中位數 +64%。
          </p>
        </div>

        <div className="rounded-2xl border-2 border-black bg-[#ffe17c] text-black p-3.5 sm:p-4 shadow-[4px_4px_0px_0px_#000]">
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-black font-extrabold">
            <span className="truncate">最高勝率黃金組合</span>
            <ShieldCheck size={15} className="text-black shrink-0" />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span className="text-xl sm:text-2xl font-extrabold text-black tabular-nums">
              &gt;90%
            </span>
            <span className="text-[11px] font-bold text-black/80">
              浮虧 -8~-15%
            </span>
          </div>
          <p className="mt-1.5 text-[11px] sm:text-xs text-black/80 font-medium leading-relaxed">
            左側回撤空間 + 右側 FTD 追隨日 + 廣度／VIX 回落。
          </p>
        </div>

        <div className="card-surface p-3.5 sm:p-4">
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-[var(--color-text-muted)]">
            <span className="truncate">即時回撤 ({liveData.marketDate})</span>
            <Radar size={15} className="text-amber-400 shrink-0" />
          </div>
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <span
              className={cn(
                "text-xl sm:text-2xl font-bold tabular-nums",
                liveData.ixic.ddPct <= -20
                  ? "text-rose-400"
                  : liveData.ixic.ddPct <= -15
                    ? "text-amber-400"
                    : "text-amber-400"
              )}
            >
              {liveData.ixic.ddPct.toFixed(1)}%
            </span>
            <span className="text-[11px] text-[var(--color-text-secondary)] tabular-nums">
              {liveData.ixic.close.toLocaleString("en-US", { maximumFractionDigits: 0 })}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] sm:text-xs text-[var(--color-text-secondary)] leading-relaxed">
            ATH {liveData.ixic.ath.toLocaleString("en-US", { maximumFractionDigits: 0 })} · 近低反彈 +{liveData.ixic.reboundPct.toFixed(1)}%。
          </p>
        </div>
      </div>

      {/* Winning Strategy Spotlight */}
      <div className="rounded-2xl border-2 border-black bg-[#b7c6c2] text-black p-4 sm:p-6 shadow-[8px_8px_0px_0px_#000] space-y-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white border-2 border-black px-3 py-1 text-[11px] sm:text-xs font-extrabold text-black shadow-[2px_2px_0px_0px_#000]">
              <Sparkles size={13} />
              <span>首選核心策略：三維共振「空間 × 動能 × 廣度／恐慌」分級系統</span>
            </div>
            <h2 className="font-display text-lg sm:text-2xl font-extrabold text-black leading-snug">
              為何單一指標不夠，而「三維共振組合」勝率最高且浮虧最低？
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-black/85 font-medium">
              歷史實證顯示：純左側 -20% 接刀在 2000／2008 年面臨 -44% 至 -72% 的腰斬風險；純 VIX &gt; 40 雖有 83%–90% 勝率，卻完全漏掉 2022 陰跌熊市（VIX 最高收盤僅 36.45）；純 FTD 在結構慢熊中會出現中位數 4–6 次假突破。將三者結合為分級倉位與止損濾網，可同時覆蓋「快熊閃崩」與「慢熊陰跌」。
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToSop}
            className="neo-btn inline-flex shrink-0 items-center justify-center gap-2 bg-black text-[#ffe17c] px-5 min-h-[46px] text-sm font-extrabold w-full lg:w-auto"
          >
            <Play size={15} />
            <span>開啟每日信號判定器</span>
          </button>
        </div>

        {/* 3-Tier Execution Cards */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-xl bg-white text-black border-2 border-black shadow-[4px_4px_0px_0px_#000] p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold tracking-wider text-black">
                STEP 1 · 三級左側試探
              </span>
              <span className="rounded-lg bg-[#ffe17c] border-2 border-black px-2 py-0.5 text-xs font-extrabold text-black tabular-nums">
                25% 現金
              </span>
            </div>
            <p className="text-xs leading-relaxed text-black/80">
              收盤回撤達 <strong className="text-black">-20% ~ -25%</strong>，且觸發{" "}
              <strong className="text-black">VIX 首破 40</strong> 或{" "}
              <strong className="text-black">站上 50DMA 比例 &lt; 15%</strong>。首選 QQQ／QQQM 原型 ETF，避開高波動期槓桿損耗。
            </p>
          </div>

          <div className="rounded-xl bg-white text-black border-2 border-black shadow-[4px_4px_0px_0px_#000] p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold tracking-wider text-black">
                STEP 2 · 二級深度加倉
              </span>
              <span className="rounded-lg bg-[#b7c6c2] border-2 border-black px-2 py-0.5 text-xs font-extrabold text-black tabular-nums">
                25% 現金
              </span>
            </div>
            <p className="text-xs leading-relaxed text-black/80">
              收盤回撤達 <strong className="text-black">≤ -30%</strong>，或{" "}
              <strong className="text-black">VIX 曾破 40 後首次收盤回落 &lt; 30</strong>{" "}
              並收出長下影線／看漲吞沒。鎖定歷史深度價值區間。
            </p>
          </div>

          <div className="rounded-xl bg-[#ffe17c] text-black border-2 border-black shadow-[4px_4px_0px_0px_#000] p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-extrabold tracking-wider text-black">
                STEP 3 · 一級高勝率主倉
              </span>
              <span className="rounded-lg bg-black border-2 border-black px-2 py-0.5 text-xs font-extrabold text-[#ffe17c] tabular-nums">
                50% 現金
              </span>
            </div>
            <p className="text-xs leading-relaxed text-black/85">
              回撤 ≥ -20% 後確認{" "}
              <strong className="text-black">FTD 追隨日（第 4–10 日漲 ≥+1.7% 且量增）</strong>，疊加{" "}
              <strong className="text-black">上漲量 ≥80%／廣度修復／站回 50 或 200DMA</strong>。
              <strong className="text-red-800"> 跌破起漲低點即減半止損。</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Chart 1: Historical Bear Markets */}
        <div className="card-surface p-4 sm:p-5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between mb-4">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                歷次納指熊市：最大回撤 vs 見底後 1 年漲幅
              </h3>
              <p className="text-xs text-[var(--color-text-muted)]">
                1990–2025 已完成週期（點擊切換探底天數）
              </p>
            </div>
            <div className="inline-flex rounded-xl bg-[var(--color-surface-elevated)] p-1 self-start">
              <button
                type="button"
                onClick={() => setChartMode("dd_recovery")}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-xs font-semibold transition",
                  chartMode === "dd_recovery"
                    ? "bg-cyan-500/20 text-cyan-400 shadow-sm"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                )}
              >
                回撤與反彈
              </button>
              <button
                type="button"
                onClick={() => setChartMode("days")}
                className={cn(
                  "rounded-lg px-2.5 py-1.5 text-xs font-semibold transition",
                  chartMode === "days"
                    ? "bg-cyan-500/20 text-cyan-400 shadow-sm"
                    : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                )}
              >
                探底天數
              </button>
            </div>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === "dd_recovery" ? (
                <BarChart
                  data={historyChartData}
                  margin={{ top: 8, right: 8, left: -16, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="id"
                    tick={{ fill: axisTickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: axisTickColor, fontSize: 11 }}
                    tickFormatter={(v) => `${v}%`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine y={0} stroke={gridColor} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value, name) => {
                      const num = Number(value ?? 0);
                      return [`${num > 0 ? "+" : ""}${num}%`, String(name ?? "")];
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Bar
                    dataKey="maxDD"
                    name="最大回撤 (%)"
                    fill="#f43f5e"
                    radius={[5, 5, 5, 5]}
                    maxBarSize={24}
                  />
                  <Bar
                    dataKey="ret1y"
                    name="見底後 1 年漲幅 (%)"
                    fill="#10b981"
                    radius={[5, 5, 5, 5]}
                    maxBarSize={24}
                  />
                </BarChart>
              ) : (
                <BarChart
                  data={historyChartData}
                  margin={{ top: 8, right: 8, left: -12, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="id"
                    tick={{ fill: axisTickColor, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: axisTickColor, fontSize: 11 }}
                    tickFormatter={(v) => `${v}天`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [`${Number(value ?? 0)} 天`, "跌破 -20% 至最終見底"]}
                  />
                  <Bar
                    dataKey="daysToBottom"
                    name="探底天數（橘＝慢熊 / 藍＝快熊）"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  >
                    {historyChartData.map((entry) => (
                      <Cell
                        key={entry.id}
                        fill={entry.type === "structural" ? "#f59e0b" : "#06b6d4"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Strategy Win Rate vs Max Post-Entry Drawdown */}
        <div className="card-surface p-4 sm:p-5">
          <div className="mb-4">
            <h3 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
              七大進場策略：1 年勝率 vs 最大潛在浮虧
            </h3>
            <p className="text-xs text-[var(--color-text-muted)]">
              綠色標示為本系統選取之「最高勝率三維共振組合」
            </p>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={strategyChartData}
                layout="vertical"
                margin={{ top: 4, right: 12, left: 6, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  tickFormatter={(v) => `${v}%`}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={102}
                  tick={{ fill: axisLabelColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value, name) => {
                    const label = String(name ?? "");
                    const num = Number(value ?? 0);
                    return [label.includes("浮虧") ? `-${num}%` : `${num}%`, label];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar dataKey="win1y" name="1 年勝率 (%)" radius={[0, 5, 5, 0]} barSize={10}>
                  {strategyChartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.selected ? "#10b981" : "#38bdf8"}
                    />
                  ))}
                </Bar>
                <Bar
                  dataKey="maxDD"
                  name="最大浮虧 (%)"
                  fill="#f43f5e"
                  radius={[0, 5, 5, 0]}
                  barSize={10}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
