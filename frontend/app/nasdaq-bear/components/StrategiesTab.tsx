"use client";

import { useState, useMemo } from "react";
import { Calculator, Sparkles, ShieldCheck, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  STRATEGIES,
  SIM_SCENARIOS,
  runCapitalSimulation,
  formatUSD,
} from "../data";

const CAPITAL_PRESETS = [
  { label: "$50K", value: 50000 },
  { label: "$100K", value: 100000 },
  { label: "$250K", value: 250000 },
  { label: "$500K", value: 500000 },
];

export function StrategiesTab() {
  const [capitalStr, setCapitalStr] = useState("100000");
  const [scenarioKey, setScenarioKey] = useState("2022");

  const sim = useMemo(() => {
    const num = parseFloat(capitalStr);
    return runCapitalSimulation(num, scenarioKey);
  }, [capitalStr, scenarioKey]);

  const ddSaved = Math.abs(sim.naive.worstDD) - Math.abs(sim.composite.worstDD);

  return (
    <div className="space-y-5 sm:space-y-6">
      <div>
        <h2 className="text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
          各進場策略歷史勝率與風險對比
        </h2>
        <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
          綜合 1990–2026 回測文獻（FinLab VIX／QQQ 實證、William O&apos;Neil FTD 研究、Nasdaq 官方數據）。
        </p>
      </div>

      {/* Mobile Cards (< md) */}
      <div className="md:hidden space-y-3">
        {STRATEGIES.map((s) => (
          <div
            key={s.id}
            className={cn(
              "rounded-2xl border p-4 space-y-3",
              s.selected
                ? "border-2 border-black bg-[#ffe17c] text-black shadow-[4px_4px_0px_0px_#000]"
                : "border-2 border-black bg-[var(--color-surface-secondary)] shadow-[4px_4px_0px_0px_#000]"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  {s.selected && <Sparkles size={14} className="text-emerald-400 shrink-0" />}
                  <h3
                    className={cn(
                      "text-sm font-bold leading-snug",
                      s.selected ? "text-emerald-400" : "text-[var(--color-text-primary)]"
                    )}
                  >
                    {s.name}
                  </h3>
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                  {s.rule}
                </p>
              </div>
            </div>

            {/* Visual Bars */}
            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[var(--color-text-muted)]">1Y 勝率</span>
                  <span className="font-bold text-emerald-400">{s.win1y}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--color-surface-elevated)] overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      s.selected ? "bg-emerald-400" : "bg-cyan-400"
                    )}
                    style={{ width: `${s.win1y}%` }}
                  />
                </div>
                <div className="text-[10px] text-[var(--color-text-muted)]">{s.win1yLabel}</div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[var(--color-text-muted)]">最大浮虧</span>
                  <span
                    className={cn(
                      "font-bold",
                      s.maxDD <= 15 ? "text-emerald-400" : "text-rose-400"
                    )}
                  >
                    {s.maxDDLabel}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--color-surface-elevated)] overflow-hidden">
                  <div
                    className={cn(
                      "h-full rounded-full",
                      s.maxDD <= 15 ? "bg-emerald-400" : "bg-rose-400"
                    )}
                    style={{ width: `${Math.min(100, s.maxDD)}%` }}
                  />
                </div>
                <div className="text-[10px] text-[var(--color-text-muted)]">
                  6M: {s.win6m} · 2Y: {s.win2y}
                </div>
              </div>
            </div>

            <p className="text-[11px] text-[var(--color-text-muted)] pt-2 border-t border-[var(--color-border)] leading-relaxed">
              {s.note}
            </p>
          </div>
        ))}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="hidden md:block card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[var(--color-surface)]/80 text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
              <tr>
                <th className="px-4 py-3">進場策略</th>
                <th className="px-3 py-3">核心觸發條件</th>
                <th className="px-3 py-3 text-right">6M 勝率</th>
                <th className="px-3 py-3 text-right">1Y 勝率 / 均報</th>
                <th className="px-3 py-3 text-right">2Y 勝率</th>
                <th className="px-3 py-3 text-right">最大潛在浮虧</th>
                <th className="px-4 py-3">實戰評語與盲點</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] tabular-nums">
              {STRATEGIES.map((s) => (
                <tr
                  key={s.id}
                  className={cn(
                    "transition-colors",
                    s.selected
                      ? "bg-emerald-500/10"
                      : "hover:bg-[var(--color-surface-elevated)]/50"
                  )}
                >
                  <td
                    className={cn(
                      "px-4 py-3 font-semibold",
                      s.selected ? "text-emerald-400" : "text-[var(--color-text-primary)]"
                    )}
                  >
                    {s.name}
                  </td>
                  <td className="px-3 py-3 text-[var(--color-text-secondary)] max-w-xs">
                    {s.rule}
                  </td>
                  <td className="px-3 py-3 text-right text-[var(--color-text-primary)]">
                    {s.win6m}
                  </td>
                  <td
                    className={cn(
                      "px-3 py-3 text-right font-bold",
                      s.selected ? "text-emerald-400" : "text-cyan-400"
                    )}
                  >
                    {s.win1yLabel}
                  </td>
                  <td className="px-3 py-3 text-right text-emerald-400">{s.win2y}</td>
                  <td
                    className={cn(
                      "px-3 py-3 text-right font-semibold",
                      s.maxDD <= 15 ? "text-emerald-400" : "text-rose-400"
                    )}
                  >
                    {s.maxDDLabel}
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-text-muted)] max-w-xs">
                    {s.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Capital Deployment Simulator */}
      <div className="rounded-2xl border-2 border-black bg-[#b7c6c2] text-black p-4 sm:p-6 shadow-[8px_8px_0px_0px_#000] space-y-5">
        <div>
          <h3 className="text-base font-bold text-[var(--color-text-primary)] flex items-center gap-2">
            <Calculator size={18} className="text-emerald-400" />
            <span>最高勝率策略「分批資金部署模擬器」</span>
          </h3>
          <p className="text-xs text-[var(--color-text-secondary)] mt-1 leading-relaxed">
            輸入預備抄底現金並選擇歷史熊市情境，即時比較「三維共振分級部署」與「-20% 單次全倉接刀」的浮虧與 1 年後市值。
          </p>
        </div>

        {/* Controls */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="sim-capital"
              className="block text-xs font-semibold text-[var(--color-text-secondary)]"
            >
              預備抄底總資金（USD）
            </label>
            <input
              id="sim-capital"
              type="number"
              inputMode="numeric"
              min={1000}
              step={5000}
              value={capitalStr}
              onChange={(e) => setCapitalStr(e.target.value)}
              className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-3.5 min-h-[44px] text-sm font-bold text-[var(--color-text-primary)] tabular-nums focus:border-emerald-400 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {CAPITAL_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setCapitalStr(String(p.value))}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-xs font-semibold tabular-nums transition pressable",
                    Number(capitalStr) === p.value
                      ? "bg-emerald-500/20 border-emerald-500/45 text-emerald-400"
                      : "bg-[var(--color-surface)]/70 border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="sim-scenario"
              className="block text-xs font-semibold text-[var(--color-text-secondary)]"
            >
              選擇歷史熊市情境
            </label>
            <select
              id="sim-scenario"
              value={scenarioKey}
              onChange={(e) => setScenarioKey(e.target.value)}
              className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-3.5 min-h-[44px] text-sm text-[var(--color-text-primary)] focus:border-emerald-400 focus:outline-none"
            >
              {Object.values(SIM_SCENARIOS).map((sc) => (
                <option key={sc.key} value={sc.key}>
                  {sc.optionLabel}
                </option>
              ))}
            </select>
            <div className="text-[11px] text-[var(--color-text-muted)]">
              最大回撤 {sim.scenario.troughDD}% · 見底後 1 年漲幅 +{sim.scenario.ret1yFromTrough}%
            </div>
          </div>
        </div>

        {/* Side-by-Side Comparison Results */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Winning Composite Strategy */}
          <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/40 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <ShieldCheck size={15} />
                <span>最高勝率三維共振組合</span>
              </span>
              <span className="rounded-lg bg-emerald-500/20 border border-emerald-500/35 px-2 py-0.5 text-[11px] font-bold text-emerald-400 tabular-nums">
                實際投入 {sim.investedPct}%
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div className="rounded-xl bg-[var(--color-surface)]/70 border border-[var(--color-border)] p-3">
                <div className="text-[11px] text-[var(--color-text-muted)]">
                  見底後 1 年總市值
                </div>
                <div className="mt-1 text-lg sm:text-xl font-bold text-[var(--color-text-primary)]">
                  {formatUSD(sim.composite.endVal)}
                </div>
                <div className="text-xs font-bold text-emerald-400">
                  {sim.composite.retPct >= 0 ? "+" : ""}
                  {sim.composite.retPct.toFixed(1)}%
                </div>
              </div>

              <div className="rounded-xl bg-[var(--color-surface)]/70 border border-[var(--color-border)] p-3">
                <div className="text-[11px] text-[var(--color-text-muted)]">
                  持倉最大浮虧風險
                </div>
                <div
                  className={cn(
                    "mt-1 text-lg sm:text-xl font-bold",
                    Math.abs(sim.composite.worstDD) <= 15
                      ? "text-emerald-400"
                      : "text-amber-400"
                  )}
                >
                  {sim.composite.worstDD.toFixed(1)}%
                </div>
                <div className="text-[11px] text-[var(--color-text-muted)]">
                  保留現金 {formatUSD(sim.cashLeft)}
                </div>
              </div>
            </div>

            {/* Tranche chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {sim.tranches.map((t) => (
                <span
                  key={t.label}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-surface)]/80 border border-emerald-500/25 px-2.5 py-1 text-[11px] text-[var(--color-text-secondary)] tabular-nums"
                >
                  <strong className="text-emerald-400">{t.label}</strong>
                  <span>{t.pct}%</span>
                  <span className="opacity-70">(@{t.dd}%)</span>
                </span>
              ))}
            </div>

            <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed pt-2 border-t border-emerald-500/20">
              {sim.scenario.summary}
            </p>
          </div>

          {/* Naive Control Group */}
          <div className="rounded-xl bg-[var(--color-surface)]/75 border border-[var(--color-border)] p-4 space-y-3.5 flex flex-col justify-between">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-text-secondary)]">
                  <AlertTriangle size={14} className="text-rose-400" />
                  <span>對照組：-20% 單次全倉買入</span>
                </span>
                <span className="rounded-lg bg-[var(--color-surface-elevated)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-text-muted)]">
                  實際投入 100%
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 tabular-nums">
                <div className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] p-3">
                  <div className="text-[11px] text-[var(--color-text-muted)]">
                    見底後 1 年總市值
                  </div>
                  <div className="mt-1 text-lg sm:text-xl font-bold text-[var(--color-text-primary)]">
                    {formatUSD(sim.naive.endVal)}
                  </div>
                  <div className="text-xs font-bold text-cyan-400">
                    {sim.naive.retPct >= 0 ? "+" : ""}
                    {sim.naive.retPct.toFixed(1)}%
                  </div>
                </div>

                <div className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] p-3">
                  <div className="text-[11px] text-[var(--color-text-muted)]">
                    持倉最大浮虧風險
                  </div>
                  <div className="mt-1 text-lg sm:text-xl font-bold text-rose-400">
                    {sim.naive.worstDD.toFixed(1)}%
                  </div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">
                    無右側止損濾網
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] p-3 text-xs text-[var(--color-text-secondary)] leading-relaxed">
              風險差距：在「{sim.scenario.title}」中，三維組合將最大浮虧由{" "}
              <strong className="text-rose-400 tabular-nums">
                {sim.naive.worstDD.toFixed(1)}%
              </strong>{" "}
              壓縮至{" "}
              <strong className="text-emerald-400 tabular-nums">
                {sim.composite.worstDD.toFixed(1)}%
              </strong>
              {ddSaved > 0 && (
                <span>
                  （降低{" "}
                  <strong className="text-emerald-400 tabular-nums">
                    {ddSaved.toFixed(1)}%
                  </strong>{" "}
                  心理回撤壓力）。
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
