"use client";

import { useState, useMemo } from "react";
import { Award, ShieldCheck, Check } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";
import {
  fmtUsd,
  runSingleAssetsBacktest,
  type MarketRow,
} from "../engine";

interface SingleAssetsTabProps {
  liveSeries: MarketRow[];
}

const PREDICT_SCENARIOS = [
  { val: -35, label: "極端熊 (-35%)", tone: "rose" },
  { val: -20, label: "溫和熊 (-20%)", tone: "rose" },
  { val: 0, label: "僅看實盤", tone: "sky" },
  { val: 1, label: "橫盤 (+1%)", tone: "neutral" },
  { val: 20, label: "溫和牛 (+20%)", tone: "emerald" },
  { val: 40, label: "AI大牛 (+40%)", tone: "emerald" },
] as const;

export function SingleAssetsTab({ liveSeries }: SingleAssetsTabProps) {
  const { isDark } = useTheme();
  const [startMonth, setStartMonth] = useState("2024-02");
  const [initialCap, setInitialCap] = useState(20000);
  const [baseDca, setBaseDca] = useState(1500);
  const [bearMult, setBearMult] = useState(2);
  const [useFutu, setUseFutu] = useState(true);
  const [useTax30, setUseTax30] = useState(false);
  const [predictShock, setPredictShock] = useState(0);

  const bt = useMemo(
    () =>
      runSingleAssetsBacktest(liveSeries, {
        startMonth,
        initialCap,
        baseDca,
        bearMult,
        useFutu,
        useTax30,
        predictShock,
      }),
    [liveSeries, startMonth, initialCap, baseDca, bearMult, useFutu, useTax30, predictShock]
  );

  const bestVal = Math.max(...bt.results.map((r) => r.finalVal));
  const bestSharpe = Math.max(...bt.results.map((r) => r.sharpe));
  const bestDd = Math.max(...bt.results.map((r) => r.maxDd));

  const growthData = useMemo(
    () =>
      bt.labels.map((ym, i) => ({
        ym,
        QQQ: bt.results[0].curve[i],
        QQQM: bt.results[1].curve[i],
        QQQI: bt.results[2].curve[i],
        TQQQ: bt.results[3].curve[i],
        BGF: bt.results[4].curve[i],
      })),
    [bt]
  );

  const ddData = useMemo(
    () =>
      bt.labels.map((ym, i) => ({
        ym,
        QQQ: bt.results[0].ddCurve[i],
        QQQM: bt.results[1].ddCurve[i],
        QQQI: bt.results[2].ddCurve[i],
        TQQQ: bt.results[3].ddCurve[i],
        BGF: bt.results[4].ddCurve[i],
      })),
    [bt]
  );

  const divData = useMemo(
    () =>
      bt.results.map((r) => ({
        name: r.key === "bgf" ? "貝萊德MDis" : r.name,
        income: Math.round(r.income),
        color: r.color,
      })),
    [bt]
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

  return (
    <div className="space-y-5">
      {/* Controls Panel */}
      <div className="card-surface p-4 sm:p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
              五大獨立標的定投與未來 12 個月牛／熊預測
            </h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              同一起點、月供與熊市加碼規則公平對決（貝萊德 MDis 享大象財富 $0 佣金及 0% 美股預扣稅）。
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setUseFutu((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 min-h-[38px] text-xs font-semibold transition pressable",
                useFutu
                  ? "bg-amber-500/15 border-amber-500/45 text-amber-400"
                  : "bg-[var(--color-surface)]/60 border-[var(--color-border)] text-[var(--color-text-muted)]"
              )}
            >
              {useFutu && <Check size={13} />}
              <span>計入富途佣金</span>
            </button>
            <button
              type="button"
              onClick={() => setUseTax30((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl border px-3 min-h-[38px] text-xs font-semibold transition pressable",
                useTax30
                  ? "bg-cyan-500/15 border-cyan-500/45 text-cyan-400"
                  : "bg-[var(--color-surface)]/60 border-[var(--color-border)] text-[var(--color-text-muted)]"
              )}
            >
              {useTax30 && <Check size={13} />}
              <span>扣 30% 股息稅</span>
            </button>
          </div>
        </div>

        {/* 4 Parameter Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 pt-3 border-t border-[var(--color-border)]">
          <div>
            <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
              定投開始月份
            </label>
            <select
              value={startMonth}
              onChange={(e) => setStartMonth(e.target.value)}
              className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-3 min-h-[42px] text-xs font-medium text-[var(--color-text-primary)] focus:border-cyan-400 focus:outline-none"
            >
              <option value="2024-02">2024-02（完整實盤）</option>
              <option value="2025-02">2025-02（關稅崩盤前高點）</option>
              <option value="2025-04">2025-04（關稅崩盤底部）</option>
              <option value="2026-01">2026-01（2026 年初起供）</option>
            </select>
          </div>

          <div className="rounded-xl bg-[var(--color-surface)]/55 border border-[var(--color-border)] px-3 py-2 flex flex-col justify-center gap-1.5">
            <div className="flex justify-between items-baseline">
              <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                初始本金（可設 $0）
              </label>
              <span className="font-mono text-xs font-bold text-cyan-400 tabular-nums">
                {fmtUsd(initialCap)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={300000}
              step={5000}
              value={initialCap}
              onChange={(e) => setInitialCap(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>

          <div className="rounded-xl bg-[var(--color-surface)]/55 border border-[var(--color-border)] px-3 py-2 flex flex-col justify-center gap-1.5">
            <div className="flex justify-between items-baseline">
              <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                每月基礎定投
              </label>
              <span className="font-mono text-xs font-bold text-emerald-400 tabular-nums">
                {fmtUsd(baseDca)} / 月
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={10000}
              step={100}
              value={baseDca}
              onChange={(e) => setBaseDca(Number(e.target.value))}
              className="w-full accent-emerald-400 cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-amber-400 mb-1.5">
              熊市加碼倍數（回撤 ≥ 10%）
            </label>
            <select
              value={bearMult}
              onChange={(e) => setBearMult(Number(e.target.value))}
              className="w-full rounded-xl bg-[var(--color-surface)] border border-amber-500/40 px-3 min-h-[42px] text-xs font-semibold text-amber-400 focus:border-amber-400 focus:outline-none"
            >
              <option value={1}>1.0×（不加碼，固定月供）</option>
              <option value={1.5}>1.5×（熊市多投 50%）</option>
              <option value={2}>2.0×（熊市每月翻倍）</option>
              <option value={3}>3.0×（熊市三倍重倉）</option>
            </select>
          </div>
        </div>

        {/* Future 12M Bull/Bear Prediction Pills */}
        <div className="pt-3 border-t border-[var(--color-border)] space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[var(--color-text-primary)]">
              未來 12 個月牛／熊預測路徑
            </span>
            <span className="text-[11px] font-mono text-amber-400 tabular-nums">
              {bearMult > 1
                ? `熊市 ${bearMult}× 觸發 ${bt.bearMonthsCount} 個月`
                : "固定月供模式"}
            </span>
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 -mx-1 px-1">
            {PREDICT_SCENARIOS.map((sc) => {
              const active = predictShock === sc.val;
              const activeCls =
                sc.tone === "rose"
                  ? "bg-rose-500/20 border-rose-500/50 text-rose-400"
                  : sc.tone === "emerald"
                    ? "bg-emerald-500/20 border-emerald-500/50 text-emerald-400"
                    : "bg-cyan-500/20 border-cyan-500/50 text-cyan-400";
              return (
                <button
                  key={sc.val}
                  type="button"
                  onClick={() => setPredictShock(sc.val)}
                  className={cn(
                    "shrink-0 rounded-xl border px-3 min-h-[38px] text-xs font-semibold transition pressable",
                    active
                      ? activeCls
                      : "bg-[var(--color-surface)]/65 border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                  )}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 5 Standalone Asset Cards (2-col mobile, 5-col lg) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 tabular-nums">
        {bt.results.map((r, i) => (
          <div
            key={r.key}
            className={cn(
              "card-surface p-3.5 flex flex-col justify-between",
              i === 4 && "col-span-2 lg:col-span-1"
            )}
            style={{ borderTop: `3px solid ${r.color}` }}
          >
            <div>
              <div className="flex items-start justify-between gap-1">
                <span className="text-sm font-bold text-[var(--color-text-primary)]">
                  {r.name}
                </span>
                <div className="flex flex-wrap justify-end gap-1">
                  {r.finalVal === bestVal && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                      <Award size={10} /> 冠軍
                    </span>
                  )}
                  {r.sharpe === bestSharpe && (
                    <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-400 text-[10px] font-bold">
                      <ShieldCheck size={10} /> 夏普
                    </span>
                  )}
                </div>
              </div>
              <div className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
                {r.sub} · {r.er}
              </div>

              <div className="font-mono text-lg sm:text-xl font-bold text-[var(--color-text-primary)] mt-2.5">
                {fmtUsd(r.finalVal)}
              </div>
              <div className="flex items-center justify-between text-xs font-mono mt-0.5">
                <span
                  className={cn(
                    "font-bold",
                    r.retPct >= 0 ? "text-emerald-400" : "text-rose-400"
                  )}
                >
                  {r.retPct >= 0 ? "+" : ""}
                  {r.retPct.toFixed(1)}%
                </span>
                <span className="text-[var(--color-text-muted)]">
                  CAGR {r.cagr.toFixed(1)}%
                </span>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-[var(--color-border)] space-y-1 text-[11px] font-mono">
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">累計派息</span>
                <span className="text-emerald-400 font-semibold">{fmtUsd(r.income)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">最大回撤</span>
                <span className="text-rose-400 font-semibold">{r.maxDd.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[var(--color-text-muted)]">佣金+稅</span>
                <span className={r.fees > 0 ? "text-amber-400" : "text-teal-400"}>
                  {r.fees > 0 ? `-${fmtUsd(r.fees)}` : "$0"}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Growth Chart */}
      <div className="card-surface p-4 sm:p-5">
        <div className="mb-3">
          <h3 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
            五大獨立標的定投總資產走勢對比
          </h3>
          <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
            單一標的執行定投＋熊市加碼後的淨資產累積曲線{predictShock !== 0 ? "（含未來 12 個月推演）" : ""}
          </p>
        </div>
        <div className="h-72 sm:h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={growthData} margin={{ top: 8, right: 8, left: -8, bottom: 4 }}>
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
                formatter={(v, name) => [fmtUsd(Number(v ?? 0)), String(name ?? "")]}
              />
              <Legend wrapperStyle={{ fontSize: "11px" }} />
              <Line isAnimationActive={false} type="monotone" dataKey="QQQ" stroke="#38BDF8" strokeWidth={2.2} dot={false} />
              <Line isAnimationActive={false} type="monotone" dataKey="QQQM" stroke="#818CF8" strokeWidth={2} strokeDasharray="5 3" dot={false} />
              <Line isAnimationActive={false} type="monotone" dataKey="QQQI" stroke="#10B981" strokeWidth={2.2} dot={false} />
              <Line isAnimationActive={false} type="monotone" dataKey="TQQQ" stroke="#E879F9" strokeWidth={2.2} dot={false} />
              <Line isAnimationActive={false} type="monotone" dataKey="BGF" name="貝萊德 MDis" stroke="#2DD4BF" strokeWidth={2.4} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Drawdown + Dividends Row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="card-surface p-4 sm:p-5">
          <div className="mb-3">
            <h3 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
              抗跌力對比（回撤深度 Underwater）
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              比較五檔獨立標的在跌市波段中的最大賬面回撤
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={ddData} margin={{ top: 8, right: 8, left: -14, bottom: 4 }}>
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
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Area isAnimationActive={false} type="monotone" dataKey="TQQQ" stroke="#E879F9" fill="#E879F9" fillOpacity={0.12} strokeWidth={1.8} />
                <Area isAnimationActive={false} type="monotone" dataKey="QQQ" stroke="#38BDF8" fill="#38BDF8" fillOpacity={0.1} strokeWidth={1.8} />
                <Area isAnimationActive={false} type="monotone" dataKey="QQQI" stroke="#10B981" fill="#10B981" fillOpacity={0.1} strokeWidth={1.8} />
                <Area isAnimationActive={false} type="monotone" dataKey="BGF" name="貝萊德 MDis" stroke="#2DD4BF" fill="#2DD4BF" fillOpacity={0.14} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface p-4 sm:p-5">
          <div className="mb-3">
            <h3 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
              累計實收現金派息對比（稅後）
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              直觀呈現 QQQI 與免預扣稅之貝萊德高息 MDis 現金流差異
            </p>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={divData} margin={{ top: 8, right: 8, left: -8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: axisTickColor, fontSize: 10 }}
                  tickFormatter={(v) => `$${Number(v).toLocaleString()}`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(v) => [fmtUsd(Number(v ?? 0)), "累計實收息"]}
                />
                <Bar isAnimationActive={false} dataKey="income" radius={[6, 6, 0, 0]} maxBarSize={44}>
                  {divData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Full Summary Table (Desktop) */}
      <div className="hidden md:block card-surface p-4 sm:p-5">
        <div className="mb-3">
          <h3 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
            五大獨立標的定投完整成績單
          </h3>
          <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
            所有數據均已扣除設定之富途佣金與預扣稅
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs tabular-nums">
            <thead>
              <tr className="border-b border-[var(--color-border)] text-[var(--color-text-muted)] font-mono">
                <th className="py-2.5 pr-3">獨立標的</th>
                <th className="py-2.5 px-2 text-right">期末淨資產</th>
                <th className="py-2.5 px-2 text-right">總投入本金</th>
                <th className="py-2.5 px-2 text-right">累計淨回報</th>
                <th className="py-2.5 px-2 text-right">年化 CAGR</th>
                <th className="py-2.5 px-2 text-right">夏普 Sharpe</th>
                <th className="py-2.5 px-2 text-right">最大回撤</th>
                <th className="py-2.5 px-2 text-right">累計實收息</th>
                <th className="py-2.5 px-2 text-right">富途佣金+稅</th>
                <th className="py-2.5 pl-2 text-right">內扣費率</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] font-mono">
              {bt.results.map((r) => (
                <tr key={r.key} className="hover:bg-[var(--color-surface-elevated)]/40 transition-colors">
                  <td className="py-2.5 pr-3 font-sans font-bold whitespace-nowrap" style={{ color: r.color }}>
                    {r.name}{" "}
                    <span className="text-[10px] font-normal text-[var(--color-text-muted)]">
                      ({r.sub})
                    </span>
                  </td>
                  <td className={cn("py-2.5 px-2 text-right", r.finalVal === bestVal ? "text-emerald-400 font-bold" : "text-[var(--color-text-primary)]")}>
                    {fmtUsd(r.finalVal)}
                  </td>
                  <td className="py-2.5 px-2 text-right text-[var(--color-text-secondary)]">
                    {fmtUsd(r.invested)}
                    {r.extraBear > 0 && (
                      <span className="text-[10px] text-amber-400 ml-1">
                        (+{fmtUsd(r.extraBear)})
                      </span>
                    )}
                  </td>
                  <td className={cn("py-2.5 px-2 text-right font-semibold", r.retPct >= 0 ? "text-emerald-400" : "text-rose-400")}>
                    {r.retPct >= 0 ? "+" : ""}
                    {r.retPct.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-2 text-right text-cyan-400">
                    {r.cagr >= 0 ? "+" : ""}
                    {r.cagr.toFixed(1)}%
                  </td>
                  <td className={cn("py-2.5 px-2 text-right", r.sharpe === bestSharpe ? "text-emerald-400 font-bold" : "text-[var(--color-text-primary)]")}>
                    {r.sharpe.toFixed(2)}
                  </td>
                  <td className={cn("py-2.5 px-2 text-right", r.maxDd === bestDd ? "text-emerald-400 font-bold" : "text-rose-400")}>
                    {r.maxDd.toFixed(1)}%
                  </td>
                  <td className="py-2.5 px-2 text-right text-emerald-400">{fmtUsd(r.income)}</td>
                  <td className={cn("py-2.5 px-2 text-right", r.fees > 0 ? "text-amber-400" : "text-teal-400")}>
                    {r.fees > 0 ? `-${fmtUsd(r.fees)}` : "$0"}
                  </td>
                  <td className="py-2.5 pl-2 text-right text-[var(--color-text-muted)]">{r.er}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
