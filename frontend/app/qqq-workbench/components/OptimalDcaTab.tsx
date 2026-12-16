"use client";

import { useMemo } from "react";
import {
  Sparkles,
  TrendingDown,
  Flame,
  RefreshCw,
  ExternalLink,
  Award,
  AlertTriangle,
  Scale,
  ArrowUpRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from "recharts";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";
import type { DailySignalSnapshot } from "@/app/api/qqq-workbench/route";
import type { QqqValuationPayload } from "@/app/api/qqq-valuation/route";
import {
  evaluateOptimalDca,
  fmtUsd,
  getOptDatasetWithLive,
  type OptCheckerInputs,
  type ToneKind,
} from "../engine";

interface OptimalDcaTabProps {
  ticker: "QQQ" | "QQQM";
  onChangeTicker: (t: "QQQ" | "QQQM") => void;
  inputs: OptCheckerInputs;
  onChangeInputs: (next: OptCheckerInputs) => void;
  liveSig?: DailySignalSnapshot;
  valuation?: QqqValuationPayload | null;
  onOpenValuation?: () => void;
  onNotify: (msg: string) => void;
}

const TONE_BOX: Record<ToneKind, string> = {
  emerald: "bg-emerald-500/12 border-emerald-500/40 text-emerald-400",
  sky: "bg-cyan-500/12 border-cyan-500/40 text-cyan-400",
  amber: "bg-amber-500/12 border-amber-500/40 text-amber-400",
  rose: "bg-rose-500/12 border-rose-500/40 text-rose-400",
  neutral:
    "bg-[var(--color-surface)]/70 border-[var(--color-border)] text-[var(--color-text-secondary)]",
};

export function OptimalDcaTab({
  ticker,
  onChangeTicker,
  inputs,
  onChangeInputs,
  liveSig,
  valuation,
  onOpenValuation,
  onNotify,
}: OptimalDcaTabProps) {
  const { isDark } = useTheme();
  const ds = useMemo(() => getOptDatasetWithLive(ticker, liveSig), [ticker, liveSig]);
  const evalRes = useMemo(() => evaluateOptimalDca(ticker, inputs), [ticker, inputs]);

  const axisTickColor = isDark ? "#94a3b8" : "#64748b";
  const axisLabelColor = isDark ? "#e2e8f0" : "#1e293b";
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

  const applyLatest = () => {
    const liveValScore = valuation?.score ?? inputs.valuationScore ?? 56;
    if (liveSig) {
      onChangeInputs({
        ...inputs,
        dayOfMonth: liveSig.dayOfMonth || 1,
        price: liveSig.price,
        high52: liveSig.high52,
        rsi: Math.min(85, Math.max(15, liveSig.rsi14)),
        ma20Bias: Math.min(12, Math.max(-12, liveSig.ma20Bias)),
        vix: Math.min(50, Math.max(10, liveSig.vix)),
        belowMa200: liveSig.belowMa200,
        valuationScore: liveValScore,
      });
      onNotify(`已帶入 ${liveSig.dateStr} 最新 ${ticker} 實盤與估值指標（${liveValScore}分）`);
    } else {
      onChangeInputs({
        ...inputs,
        dayOfMonth: 3,
        price: ds.latestPrice,
        high52: ds.high52,
        rsi: 48,
        ma20Bias: 0.5,
        vix: 18,
        belowMa200: "below",
        valuationScore: liveValScore,
      });
      onNotify(`已帶入 ${ticker} 驗證快照與估值指標`);
    }
  };

  const applySimDip = () => {
    onChangeInputs({
      ...inputs,
      dayOfMonth: 4,
      price: ds.dipPrice,
      high52: ds.high52,
      rsi: 31,
      ma20Bias: -5.5,
      vix: 31,
      belowMa200: "below",
      valuationScore: 82,
    });
    onNotify(`已模擬 ${ticker} 熊市抄底訊號（RSI 31 · VIX 31 · 估值 82分）`);
  };

  const applySimHot = () => {
    onChangeInputs({
      ...inputs,
      dayOfMonth: 15,
      price: ds.hotPrice,
      high52: ds.high52,
      rsi: 74,
      ma20Bias: 5.5,
      vix: 13,
      belowMa200: "above",
      valuationScore: 28,
    });
    onNotify(`已模擬 ${ticker} 短線過熱訊號（RSI 74 · 估值 28分）`);
  };

  return (
    <div className="space-y-5">
      {/* Asset Switcher: QQQ (11Y) vs QQQM (5Y) */}
      <div className="card-surface p-3.5 sm:p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-2 sm:inline-flex gap-2">
          <button
            type="button"
            onClick={() => onChangeTicker("QQQ")}
            className={cn(
              "rounded-xl border px-3.5 min-h-[42px] text-xs font-bold transition pressable",
              ticker === "QQQ"
                ? "bg-cyan-500/18 border-cyan-500/50 text-cyan-400 shadow-sm"
                : "bg-[var(--color-surface)]/60 border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
            )}
          >
            QQQ（11年實盤 · 2016–2026）
          </button>
          <button
            type="button"
            onClick={() => onChangeTicker("QQQM")}
            className={cn(
              "rounded-xl border px-3.5 min-h-[42px] text-xs font-bold transition pressable",
              ticker === "QQQM"
                ? "bg-indigo-500/20 border-indigo-500/50 text-indigo-400 shadow-sm"
                : "bg-[var(--color-surface)]/60 border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
            )}
          >
            QQQM（5年實盤 · 2022–2026）
          </button>
        </div>

        <div className="rounded-xl bg-cyan-500/10 border border-cyan-500/30 px-3 py-2 text-[11px] font-medium text-cyan-400 leading-relaxed">
          {ds.badgeText}
        </div>
      </div>

      {/* PART A: Interactive Daily Indicator Signal & Win-Rate Checker */}
      <div className="card-surface p-4 sm:p-5 space-y-5 border-cyan-500/30">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-text-primary)] flex items-center gap-2">
              <Sparkles size={17} className="text-cyan-400 shrink-0" />
              <span>今日 {ticker} 月供指標檢測器</span>
            </h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5 leading-relaxed">
              6 大實證因子（月曆日、RSI、MA20 乖離、高點回撤／200日線、VIX、QQQ 估值模型）即時評分並換算今日建議下單金額。
            </p>
          </div>

          {/* Preset pills */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={applyLatest}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/12 px-3 min-h-[38px] text-xs font-semibold text-cyan-400 hover:bg-cyan-500/20 transition pressable"
            >
              <RefreshCw size={13} />
              <span>
                帶入最新{liveSig ? ` (${liveSig.dateStr.slice(5)})` : ""}
              </span>
            </button>
            <button
              type="button"
              onClick={applySimDip}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 min-h-[38px] text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition pressable"
            >
              <TrendingDown size={13} />
              <span>模擬抄底</span>
            </button>
            <button
              type="button"
              onClick={applySimHot}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/12 px-3 min-h-[38px] text-xs font-semibold text-rose-400 hover:bg-rose-500/20 transition pressable"
            >
              <Flame size={13} />
              <span>模擬過熱</span>
            </button>
          </div>
        </div>

        {/* Verdict First on Mobile (order-1 on mobile, right col on xl) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 pt-3 border-t border-[var(--color-border)]">
          {/* Verdict Card */}
          <div className="xl:col-span-5 xl:order-2 rounded-2xl p-4 sm:p-5 bg-[var(--color-surface)]/80 border border-[var(--color-border-strong)] flex flex-col justify-between space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-medium text-[var(--color-text-muted)]">
                  今日月供綜合評分
                </div>
                <div className="flex items-baseline gap-1.5 mt-1 tabular-nums">
                  <span
                    className={cn(
                      "text-4xl font-extrabold tracking-tight",
                      evalRes.tone === "emerald"
                        ? "text-emerald-400"
                        : evalRes.tone === "amber"
                          ? "text-amber-400"
                          : "text-cyan-400"
                    )}
                  >
                    {evalRes.totalScore}
                  </span>
                  <span className="text-xs text-[var(--color-text-muted)]">/ 100 分</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-medium text-[var(--color-text-muted)]">
                  預估買入勝率
                </div>
                <div className="text-2xl font-bold text-cyan-400 mt-1 tabular-nums">
                  {evalRes.estWinRate}%
                </div>
              </div>
            </div>

            {/* Score progress bar */}
            <div className="h-3 w-full rounded-full bg-[var(--color-surface-elevated)] border-2 border-black overflow-hidden">
              <div
                className={cn(
                  "h-full transition-all duration-300 border-r-2 border-black",
                  evalRes.tone === "emerald"
                    ? "bg-[#ffe17c]"
                    : evalRes.tone === "amber"
                      ? "bg-[#ffbc2e]"
                      : "bg-[#b7c6c2]"
                )}
                style={{ width: `${evalRes.totalScore}%` }}
              />
            </div>

            <div className={cn("rounded-xl border p-3.5 space-y-1", TONE_BOX[evalRes.tone])}>
              <div className="text-xs sm:text-sm font-bold leading-snug">
                {evalRes.verdictTitle}
              </div>
              <p className="text-[11px] sm:text-xs text-[var(--color-text-secondary)] leading-relaxed">
                {evalRes.verdictDesc}
              </p>
            </div>

            {/* QQQ Valuation Score & Historical 12M Win-Rate Strip */}
            <div className="rounded-xl border-2 border-black bg-[#ffe17c] text-black p-3 shadow-[3px_3px_0px_0px_#000] space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold">
                  <Scale size={13} strokeWidth={2.5} />
                  QQQ 估值模型評分 &amp; 12M 勝率
                </span>
                {onOpenValuation && (
                  <button
                    type="button"
                    onClick={onOpenValuation}
                    className="inline-flex items-center gap-0.5 rounded-lg border-2 border-black bg-white px-2 py-0.5 text-[10px] font-extrabold text-black hover:bg-[#b7c6c2] transition"
                  >
                    詳細估值
                    <ArrowUpRight size={11} />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
                <div className="rounded-lg border-2 border-black bg-white px-2 py-1.5">
                  <div className="text-[10px] font-bold text-black/65">估值分數</div>
                  <div className="font-display text-base font-extrabold text-black">
                    {evalRes.valuationScore}
                    <span className="text-[10px] font-bold text-black/60">/100</span>
                  </div>
                </div>
                <div className="rounded-lg border-2 border-black bg-[#171e19] text-white px-2 py-1.5">
                  <div className="text-[10px] font-bold text-[#b7c6c2]">12M 歷史勝率</div>
                  <div className="font-display text-base font-extrabold text-[#ffe17c]">
                    {evalRes.valWinRatePct}%
                  </div>
                </div>
                <div className="rounded-lg border-2 border-black bg-[#b7c6c2] text-black px-2 py-1.5">
                  <div className="text-[10px] font-bold text-black/75">
                    {valuation ? `P/E ${valuation.peTrailing.toFixed(1)}x` : "估值位階"}
                  </div>
                  <div className="text-xs font-extrabold mt-0.5 truncate">
                    {valuation
                      ? `${valuation.zScore >= 0 ? "+" : ""}${valuation.zScore}σ`
                      : evalRes.valTierLabel}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
              <div className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] p-2.5">
                <div className="text-[10px] text-[var(--color-text-muted)]">距高點回撤</div>
                <div className="text-sm font-bold text-rose-400 mt-0.5">
                  {evalRes.ddPct.toFixed(1)}%
                </div>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] p-2.5">
                <div className="text-[10px] text-[var(--color-text-muted)]">今日建議金額</div>
                <div className="text-sm font-bold text-amber-400 mt-0.5">
                  {fmtUsd(evalRes.recAmt)}
                </div>
              </div>
              <div className="rounded-xl bg-[var(--color-surface-secondary)] border border-[var(--color-border)] p-2.5">
                <div className="text-[10px] text-[var(--color-text-muted)]">預估買入股數</div>
                <div className="text-sm font-bold text-[var(--color-text-primary)] mt-0.5">
                  {evalRes.estShares.toFixed(2)} 股
                </div>
              </div>
            </div>
          </div>

          {/* 6 Indicator Controls */}
          <div className="xl:col-span-7 xl:order-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Monthly Budget */}
            <div className="rounded-xl bg-[var(--color-surface)]/55 border border-[var(--color-border)] p-3 space-y-2">
              <div className="flex justify-between items-baseline">
                <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                  每月基礎月供預算
                </label>
                <span className="text-xs font-bold text-emerald-400 tabular-nums">
                  {fmtUsd(inputs.budget)} / 月
                </span>
              </div>
              <input
                type="range"
                min={500}
                max={10000}
                step={100}
                value={inputs.budget}
                onChange={(e) =>
                  onChangeInputs({ ...inputs, budget: Number(e.target.value) })
                }
                className="w-full accent-emerald-400 cursor-pointer"
              />
            </div>

            {/* Day of Month */}
            <div className="rounded-xl bg-[var(--color-surface)]/55 border border-[var(--color-border)] p-3 space-y-2">
              <div className="flex justify-between items-baseline">
                <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                  今天是每月幾號
                </label>
                <span className="text-xs font-bold text-cyan-400 tabular-nums">
                  每月 {inputs.dayOfMonth} 日
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={31}
                step={1}
                value={inputs.dayOfMonth}
                onChange={(e) =>
                  onChangeInputs({ ...inputs, dayOfMonth: Number(e.target.value) })
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Price & 52W High */}
            <div className="rounded-xl bg-[var(--color-surface)]/55 border border-[var(--color-border)] p-3 grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[var(--color-text-muted)] mb-1">
                  {ticker} 現價 ($)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={inputs.price}
                  onChange={(e) =>
                    onChangeInputs({ ...inputs, price: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border-strong)] px-2.5 min-h-[38px] text-xs font-bold text-[var(--color-text-primary)] tabular-nums focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[var(--color-text-muted)] mb-1">
                  52 週最高價 ($)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.1"
                  value={inputs.high52}
                  onChange={(e) =>
                    onChangeInputs({ ...inputs, high52: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full rounded-lg bg-[var(--color-surface-secondary)] border border-[var(--color-border-strong)] px-2.5 min-h-[38px] text-xs font-semibold text-[var(--color-text-secondary)] tabular-nums focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            {/* RSI 14 */}
            <div className="rounded-xl bg-[var(--color-surface)]/55 border border-[var(--color-border)] p-3 space-y-2">
              <div className="flex justify-between items-baseline">
                <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                  日線 RSI (14)
                </label>
                <span className="text-xs font-bold text-amber-400 tabular-nums">
                  {inputs.rsi}（{evalRes.rsiTag}）
                </span>
              </div>
              <input
                type="range"
                min={15}
                max={85}
                step={1}
                value={inputs.rsi}
                onChange={(e) =>
                  onChangeInputs({ ...inputs, rsi: Number(e.target.value) })
                }
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            {/* MA20 Bias */}
            <div className="rounded-xl bg-[var(--color-surface)]/55 border border-[var(--color-border)] p-3 space-y-2">
              <div className="flex justify-between items-baseline">
                <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                  MA20 乖離率
                </label>
                <span className="text-xs font-bold text-[var(--color-text-primary)] tabular-nums">
                  {inputs.ma20Bias > 0 ? "+" : ""}
                  {inputs.ma20Bias.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={-12}
                max={12}
                step={0.5}
                value={inputs.ma20Bias}
                onChange={(e) =>
                  onChangeInputs({ ...inputs, ma20Bias: Number(e.target.value) })
                }
                className="w-full accent-indigo-400 cursor-pointer"
              />
            </div>

            {/* VIX & 200-DMA */}
            <div className="rounded-xl bg-[var(--color-surface)]/55 border border-[var(--color-border)] p-3 grid grid-cols-2 gap-3 items-center">
              <div className="space-y-2">
                <div className="flex justify-between items-baseline">
                  <label className="text-[11px] font-medium text-[var(--color-text-secondary)]">
                    VIX 恐慌
                  </label>
                  <span className="text-xs font-bold text-[var(--color-text-primary)] tabular-nums">
                    {inputs.vix}
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={50}
                  step={1}
                  value={inputs.vix}
                  onChange={(e) =>
                    onChangeInputs({ ...inputs, vix: Number(e.target.value) })
                  }
                  className="w-full accent-rose-400 cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[var(--color-text-muted)] mb-1">
                  200 日線位置
                </label>
                <div className="grid grid-cols-2 gap-1 rounded-lg bg-[var(--color-surface-secondary)] p-0.5 border border-[var(--color-border)]">
                  <button
                    type="button"
                    onClick={() => onChangeInputs({ ...inputs, belowMa200: "above" })}
                    className={cn(
                      "rounded-md py-1.5 text-[11px] font-semibold transition",
                      inputs.belowMa200 === "above"
                        ? "bg-cyan-500/20 text-cyan-400"
                        : "text-[var(--color-text-muted)]"
                    )}
                  >
                    線上
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeInputs({ ...inputs, belowMa200: "below" })}
                    className={cn(
                      "rounded-md py-1.5 text-[11px] font-semibold transition",
                      inputs.belowMa200 === "below"
                        ? "bg-emerald-500/20 text-emerald-400"
                        : "text-[var(--color-text-muted)]"
                    )}
                  >
                    破線
                  </button>
                </div>
              </div>
            </div>

            {/* QQQ Valuation Score Slider (Factor 6) */}
            <div className="sm:col-span-2 rounded-xl bg-[#ffe17c]/25 border-2 border-black p-3 space-y-2">
              <div className="flex flex-wrap justify-between items-baseline gap-1">
                <label className="text-xs font-extrabold text-[var(--color-text-primary)] flex items-center gap-1.5">
                  <Scale size={13} />
                  QQQ 估值模型分數（P/E 分位 + 10年回歸通道 + ERP）
                </label>
                <span className="text-xs font-extrabold text-[var(--color-text-primary)] tabular-nums">
                  {evalRes.valuationScore} 分（{evalRes.valTierLabel} · 12M 勝率 {evalRes.valWinRatePct}%）
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={95}
                step={1}
                value={inputs.valuationScore ?? 56}
                onChange={(e) =>
                  onChangeInputs({
                    ...inputs,
                    valuationScore: Number(e.target.value),
                  })
                }
                className="w-full accent-black cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* 6-Factor Signal Checklist Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
          {evalRes.factors.map((f) => (
            <div key={f.title} className={cn("rounded-xl border p-3 space-y-1.5", TONE_BOX[f.tone])}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-[var(--color-text-primary)]">{f.title}</span>
                <span className="font-mono font-bold tabular-nums">
                  {f.pts}/{f.maxPts}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono text-[var(--color-text-secondary)] tabular-nums">
                  {f.val}
                </span>
                <span className="font-semibold">{f.badge}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PART B: Empirical Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {/* Chart A: Buy-Day Win Rate & Avg Cost */}
        <div className="card-surface p-4 sm:p-5">
          <div className="mb-3">
            <h3 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
              {ticker} {ds.yearsLabel}實盤：每月 1–28 日買入勝率與平均成本
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              {ds.periodLabel}各扣款日「低於月均價勝率」（柱）與「平均買入成本」（線）
            </p>
          </div>
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={ds.days}
                margin={{ top: 8, right: 4, left: -16, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="shortDay"
                  tick={{ fill: axisTickColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  domain={[ds.yWinMin, ds.yWinMax]}
                  tick={{ fill: axisTickColor, fontSize: 10 }}
                  tickFormatter={(v) => `${v}%`}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[ds.yCostMin, ds.yCostMax]}
                  tick={{ fill: "#f59e0b", fontSize: 10 }}
                  tickFormatter={(v) => `$${Number(v).toFixed(0)}`}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value, name) => {
                    const num = Number(value ?? 0);
                    const lbl = String(name ?? "");
                    return lbl.includes("成本")
                      ? [`$${num.toFixed(2)}`, lbl]
                      : [`${num.toFixed(1)}%`, lbl];
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "11px" }} />
                <Bar
                  yAxisId="left"
                  dataKey="win"
                  name={`${ticker} 勝月均價率 (%)`}
                  radius={[5, 5, 0, 0]}
                  maxBarSize={28}
                  isAnimationActive={false}
                >
                  {ds.days.map((d) => (
                    <Cell
                      key={d.day}
                      fill={d.win >= 55 ? "#38bdf8" : "#6366f1"}
                    />
                  ))}
                </Bar>
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="cost"
                  name={`${ds.yearsLabel}平均成本 ($)`}
                  stroke="#f59e0b"
                  strokeWidth={2.4}
                  dot={{ r: 3.5, fill: "#f59e0b" }}
                  isAnimationActive={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart B: 5 Indicator-Enhanced DCA Strategies */}
        <div className="card-surface p-4 sm:p-5">
          <div className="mb-3">
            <h3 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
              {ticker} 五種指標強化月供策略 {ds.yearsLabel}總回報對比
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5 leading-relaxed">
              {ds.chartBSub}
            </p>
          </div>
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ds.indicators}
                layout="vertical"
                margin={{ top: 4, right: 14, left: 4, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis
                  type="number"
                  domain={[ds.xIndMin, ds.xIndMax]}
                  tick={{ fill: axisTickColor, fontSize: 10 }}
                  tickFormatter={(v) => `+${v}%`}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="shortLbl"
                  width={92}
                  tick={{ fill: axisLabelColor, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value, _name, item) => {
                    const p = item?.payload as { finalStr?: string; profit?: string } | undefined;
                    return [
                      `+${Number(value ?? 0).toFixed(2)}%（期末 ${p?.finalStr ?? ""} · 淨賺 ${p?.profit ?? ""}）`,
                      `${ticker} 累計回報`,
                    ];
                  }}
                />
                <Bar isAnimationActive={false} dataKey="ret" radius={[0, 6, 6, 0]} barSize={22}>
                  {ds.indicators.map((entry) => (
                    <Cell key={entry.lbl} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* PART C: Day-of-Month Table + 4-Tier Execution SOP */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Empirical Day Table (Cards on mobile, Table on md+) */}
        <div className="card-surface p-4 sm:p-5 xl:col-span-6 space-y-3">
          <div>
            <h3 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
              {ticker} 每月各買入日 {ds.yearsLabel}實盤成績表（$1,000／月基準）
            </h3>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5 leading-relaxed">
              {ds.tableSub}
            </p>
          </div>

          {/* Mobile compact cards */}
          <div className="sm:hidden space-y-2 tabular-nums">
            {ds.days.map((r) => (
              <div
                key={r.day}
                className={cn(
                  "rounded-xl border p-3 flex items-center justify-between gap-2",
                  r.best
                    ? "bg-cyan-500/12 border-cyan-500/40"
                    : r.worst
                      ? "bg-rose-500/10 border-rose-500/35"
                      : "bg-[var(--color-surface)]/55 border-[var(--color-border)]"
                )}
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--color-text-primary)]">
                    <span>{r.day}</span>
                    {r.best && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-cyan-500/20 px-1.5 py-0.5 text-[10px] text-cyan-400">
                        <Award size={10} /> 最優
                      </span>
                    )}
                    {r.worst && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] text-rose-400">
                        <AlertTriangle size={10} /> 最差
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
                    均價 ${r.cost.toFixed(2)} · 期末 {fmtUsd(r.finalVal)}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-emerald-400">
                    +{r.ret.toFixed(2)}%
                  </div>
                  <div
                    className={cn(
                      "text-[11px] font-semibold",
                      r.win >= 55
                        ? "text-cyan-400"
                        : r.win < 40
                          ? "text-rose-400"
                          : "text-[var(--color-text-secondary)]"
                    )}
                  >
                    勝率 {r.win.toFixed(1)}%
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop/Tablet table */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs tabular-nums">
              <thead>
                <tr className="border-b border-[var(--color-border)] text-[var(--color-text-muted)] font-mono">
                  <th className="py-2 pr-2">扣款日</th>
                  <th className="py-2 px-2 text-right">投入本金</th>
                  <th className="py-2 px-2 text-right">期末資產</th>
                  <th className="py-2 px-2 text-right">累計回報</th>
                  <th className="py-2 px-2 text-right">平均成本</th>
                  <th className="py-2 pl-2 text-right">勝月均價率</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] font-mono">
                {ds.days.map((r) => (
                  <tr
                    key={r.day}
                    className={cn(
                      "transition-colors",
                      r.best
                        ? "bg-cyan-500/12"
                        : r.worst
                          ? "bg-rose-500/10"
                          : "hover:bg-[var(--color-surface-elevated)]/50"
                    )}
                  >
                    <td className="py-2.5 pr-2 font-sans font-semibold text-[var(--color-text-primary)] whitespace-nowrap">
                      {r.day}
                      {r.best && (
                        <span className="ml-1.5 text-[10px] text-cyan-400 font-bold">
                          ★最優
                        </span>
                      )}
                      {r.worst && (
                        <span className="ml-1.5 text-[10px] text-rose-400 font-bold">
                          ⚠最差
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-2 text-right text-[var(--color-text-muted)]">
                      {fmtUsd(r.invested)}
                    </td>
                    <td
                      className={cn(
                        "py-2.5 px-2 text-right",
                        r.best
                          ? "text-cyan-400 font-bold"
                          : "text-[var(--color-text-primary)]"
                      )}
                    >
                      {fmtUsd(r.finalVal)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-semibold text-emerald-400">
                      +{r.ret.toFixed(2)}%
                    </td>
                    <td className="py-2.5 px-2 text-right text-[var(--color-text-secondary)]">
                      ${r.cost.toFixed(2)}
                    </td>
                    <td
                      className={cn(
                        "py-2.5 pl-2 text-right font-semibold",
                        r.win >= 55
                          ? "text-cyan-400"
                          : r.win < 40
                            ? "text-rose-400"
                            : "text-[var(--color-text-secondary)]"
                      )}
                    >
                      {r.win.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 4-Tier Personalized SOP Playbook */}
        <div className="card-surface p-4 sm:p-5 xl:col-span-6 flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-[var(--color-text-primary)]">
                {ticker} 專屬「四級評分」月供執行紀律（SOP）
              </h3>
              <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
                依你目前的月供預算（{fmtUsd(inputs.budget)}）自動換算各評分區間之機械化下單額度
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="p-3.5 rounded-xl bg-emerald-500/12 border border-emerald-500/35">
                <div className="flex items-center justify-between gap-2 font-bold text-emerald-400">
                  <span>80–100 分（深跌黃金坑 · 2.0× 重倉）</span>
                  <span className="font-mono tabular-nums">{fmtUsd(inputs.budget * 2)}</span>
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                  條件：回撤 ≥ 15% 或破 200 日線且 RSI &lt; 40。將平日儲起的 25% 備用池分批打入，
                  {ds.sopBoostText}
                  <strong className="text-[var(--color-text-primary)]">
                    {ds.sopBoostHighlight}
                  </strong>
                  。
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-cyan-500/12 border border-cyan-500/35">
                <div className="flex items-center justify-between gap-2 font-bold text-cyan-400">
                  <span>62–79 分（優質回調日 · 1.5× 加碼）</span>
                  <span className="font-mono tabular-nums">{fmtUsd(inputs.budget * 1.5)}</span>
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                  條件：月初 1–5 日疊加回撤 ≥ 10% 或 RSI &lt; 45。當日直接完成該月供款並額外加碼 50%。
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--color-surface)]/75 border border-[var(--color-border-strong)]">
                <div className="flex items-center justify-between gap-2 font-bold text-[var(--color-text-primary)]">
                  <span>42–61 分（常態震盪 · 1.0× 標準定投）</span>
                  <span className="font-mono tabular-nums">{fmtUsd(inputs.budget)}</span>
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                  條件：市場平穩無明顯超買超賣。於每月 1–5 日無腦扣款，絕不拖延等回調。
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-amber-500/12 border border-amber-500/35">
                <div className="flex items-center justify-between gap-2 font-bold text-amber-400">
                  <span>&lt; 42 分（短線過熱 · 75% 底倉 + 25% 候買）</span>
                  <span className="font-mono tabular-nums">
                    {fmtUsd(inputs.budget * 0.75)} + {fmtUsd(inputs.budget * 0.25)}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--color-text-secondary)] mt-1 leading-relaxed">
                  條件：RSI &gt; 70 且高於 MA20 逾 4%。先買 75% 防止單邊牛市踏空，餘下 25% 轉入備用池待回調再補。
                </p>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[var(--color-border)] text-[11px] text-[var(--color-text-muted)] leading-relaxed">
            富途執行提示：{ticker} 費用率 {ds.expenseRatio}（
            <a
              href={ds.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:underline inline-flex items-center gap-0.5"
            >
              Invesco 官網 <ExternalLink size={10} />
            </a>
            ）；若單筆金額低於 1 股（現價約 ${Math.round(ds.latestPrice)}）享碎股{" "}
            <strong className="text-emerald-400">$0 佣金</strong>
            ，整股則集中於單日一次下單，避免拆單重複支付{" "}
            <a
              href="https://www.futuhk.com/support/topic2_283"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-400 hover:underline"
            >
              富途 $1.99 最低費用
            </a>
            。
          </div>
        </div>
      </div>
    </div>
  );
}
