"use client";

import { useState } from "react";
import { Lock, SlidersHorizontal, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/components";
import {
  fmtUsd,
  type CustomBacktestParams,
  type MarketRow,
} from "../engine";

interface CustomControlsPanelProps {
  params: CustomBacktestParams;
  rawTierSum: number;
  liveSeries: MarketRow[];
  onChange: (next: CustomBacktestParams) => void;
  onLockA: () => void;
  onLockB: () => void;
  onNotify: (msg: string) => void;
}

type CtrlTab = "funding" | "tranches" | "factors";

export function CustomControlsPanel({
  params,
  rawTierSum,
  liveSeries,
  onChange,
  onLockA,
  onLockB,
  onNotify,
}: CustomControlsPanelProps) {
  const [ctrlTab, setCtrlTab] = useState<CtrlTab>("funding");
  const [mobileOpen, setMobileOpen] = useState(false);

  const latest = liveSeries[liveSeries.length - 1];
  const peakQ = Math.max(...liveSeries.map((d) => d.qqq));
  const peakM = Math.max(...liveSeries.map((d) => d.qqqm));
  const peakT = Math.max(...liveSeries.map((d) => d.tqqq));
  const ttmQqqiDiv = liveSeries.slice(-12).reduce((s, r) => s + r.qqqiDiv, 0);
  const ttmBgfDiv = liveSeries.slice(-12).reduce((s, r) => s + r.bgfDiv, 0);
  const effLev = (
    (params.qqqmPct / 100) * 1 +
    ((100 - params.qqqmPct) / 100) * 3
  ).toFixed(1);

  const updateTier = (idx: 0 | 1 | 2 | 3, field: "dd" | "pct", val: number) => {
    const nextTiers = [...params.tierInputs] as CustomBacktestParams["tierInputs"];
    nextTiers[idx] = { ...nextTiers[idx], [field]: val };
    onChange({ ...params, tierInputs: nextTiers });
  };

  const applyShallowTpl = () => {
    onChange({
      ...params,
      tierInputs: [
        { dd: -8, pct: 25 },
        { dd: -12, pct: 25 },
        { dd: -16, pct: 25 },
        { dd: -22, pct: 25 },
      ],
    });
    onNotify("已套用「淺跌快打」抄底檔位 (-8/-12/-16/-22)");
  };

  const applyDeepTpl = () => {
    onChange({
      ...params,
      tierInputs: [
        { dd: -10, pct: 15 },
        { dd: -15, pct: 25 },
        { dd: -20, pct: 30 },
        { dd: -30, pct: 30 },
      ],
    });
    onNotify("已套用「深熊重倉」金字塔檔位 (-10/-15/-20/-30)");
  };

  const controlsBody = (
    <div className="space-y-4">
      {/* Control Tab Switcher */}
      <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)]">
        {[
          { id: "funding" as const, label: "資金與月供" },
          { id: "tranches" as const, label: "自訂抄底點" },
          { id: "factors" as const, label: "風控與期權" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setCtrlTab(t.id)}
            className={cn(
              "rounded-lg py-2 text-xs font-semibold transition pressable min-h-[38px]",
              ctrlTab === t.id
                ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-bold"
                : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] border border-transparent"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Funding & Monthly DCA */}
      {ctrlTab === "funding" && (
        <div className="space-y-4">
          {/* Quick Presets */}
          <div className="card-surface p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--color-text-primary)]">
                一鍵切換推薦配置
              </span>
              <span className="text-[10px] font-mono text-[var(--color-text-muted)]">
                PRESETS
              </span>
            </div>
            <div className="grid grid-cols-3 lg:grid-cols-1 gap-1.5">
              {[
                { label: "積極成長", pct: 80, sub: "80/20", cls: "text-cyan-400" },
                { label: "平衡雙引擎", pct: 50, sub: "50/50", cls: "text-emerald-400" },
                { label: "現金流防禦", pct: 20, sub: "20/80", cls: "text-amber-400" },
              ].map((p) => {
                const act = params.qqqPct === p.pct;
                return (
                  <button
                    key={p.pct}
                    type="button"
                    onClick={() => onChange({ ...params, qqqPct: p.pct })}
                    className={cn(
                      "rounded-xl border px-2.5 py-2 text-left transition pressable flex flex-col lg:flex-row lg:items-center lg:justify-between gap-0.5",
                      act
                        ? "border-cyan-500/60 bg-cyan-500/12"
                        : "border-[var(--color-border)] bg-[var(--color-surface)]/65 hover:border-cyan-500/40"
                    )}
                  >
                    <span className={cn("text-xs font-bold", p.cls)}>{p.label}</span>
                    <span className="font-mono text-[11px] text-[var(--color-text-secondary)]">
                      QQQ {p.sub}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[var(--color-border)] grid grid-cols-2 gap-1.5">
              {[
                { label: "70/30", sub: "穩健 1.6×", pct: 70 },
                { label: "50/50", sub: "進取 2.0×", pct: 50 },
              ].map((q) => {
                const act = params.qqqmPct === q.pct;
                return (
                  <button
                    key={q.pct}
                    type="button"
                    onClick={() => onChange({ ...params, qqqmPct: q.pct })}
                    className={cn(
                      "rounded-xl border px-2.5 py-2 text-left transition pressable",
                      act
                        ? "border-fuchsia-500/60 bg-fuchsia-500/15"
                        : "border-[var(--color-border)] bg-[var(--color-surface)]/65 hover:border-fuchsia-500/40"
                    )}
                  >
                    <div className="font-mono text-xs font-bold text-fuchsia-400">
                      QM/TQ {q.label}
                    </div>
                    <div className="text-[10px] text-[var(--color-text-muted)]">{q.sub}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Sliders */}
          <div className="card-surface p-3.5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
                回測入場起點
              </label>
              <select
                value={params.startMonth}
                onChange={(e) => onChange({ ...params, startMonth: e.target.value })}
                className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-3 min-h-[40px] text-xs text-[var(--color-text-primary)] focus:border-cyan-400 focus:outline-none"
              >
                <option value="2024-02">2024-02（QQQI 上市完整實盤）</option>
                <option value="2025-02">2025-02（關稅崩盤前高點）</option>
                <option value="2025-04">2025-04（關稅崩盤底部）</option>
                <option value="2026-01">2026-01（2026 年初入場）</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-baseline">
                <label className="text-xs font-medium text-[var(--color-text-secondary)]">
                  初始投入總資金
                </label>
                <span className="font-mono text-xs font-bold text-cyan-400 tabular-nums">
                  {fmtUsd(params.initialCapital)}
                </span>
              </div>
              <input
                type="range"
                min={10000}
                max={500000}
                step={5000}
                value={params.initialCapital}
                onChange={(e) =>
                  onChange({ ...params, initialCapital: Number(e.target.value) })
                }
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Monthly DCA */}
            <div className="pt-3 border-t border-[var(--color-border)] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-semibold text-emerald-400">
                    啟用每月定期定額（月供）
                  </div>
                  <div className="text-[10px] text-[var(--color-text-muted)]">
                    關閉即為純單筆投入＋回撤抄底
                  </div>
                </div>
                <Switch
                  checked={params.useDca}
                  onChange={(v) => onChange({ ...params, useDca: v })}
                  size="md"
                />
              </div>

              <div className={cn("space-y-2.5 transition-opacity", !params.useDca && "opacity-40 pointer-events-none")}>
                <div>
                  <div className="flex justify-between items-baseline mb-1">
                    <label className="text-xs text-[var(--color-text-secondary)]">每月月供金額</label>
                    <span className="font-mono text-xs font-bold text-emerald-400 tabular-nums">
                      {params.useDca ? `${fmtUsd(params.monthlyDca)} / 月` : "$0"}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10000}
                    step={100}
                    value={params.monthlyDca}
                    onChange={(e) =>
                      onChange({ ...params, monthlyDca: Number(e.target.value) })
                    }
                    className="w-full accent-emerald-400 cursor-pointer"
                  />
                </div>
                <select
                  value={params.dcaMode}
                  onChange={(e) =>
                    onChange({
                      ...params,
                      dcaMode: e.target.value as CustomBacktestParams["dcaMode"],
                    })
                  }
                  className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-2.5 min-h-[38px] text-xs text-[var(--color-text-primary)]"
                >
                  <option value="standard">標準固定月供（按原配置）</option>
                  <option value="dipBoost">熊市加倍月供（回撤≥10% 自動 1.5×）</option>
                  <option value="growthTilt">下跌傾斜月供（回撤≥10% 全買成長）</option>
                </select>
              </div>
            </div>

            {/* Dual Weight Sliders */}
            <div className="pt-3 border-t border-[var(--color-border)] space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--color-text-secondary)]">QQQ / QQQI 比例</span>
                  <span className="font-mono font-bold text-[var(--color-text-primary)] tabular-nums">
                    {params.qqqPct}% / {100 - params.qqqPct}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={params.qqqPct}
                  onChange={(e) => onChange({ ...params, qqqPct: Number(e.target.value) })}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <div className="h-1.5 rounded-full overflow-hidden flex mt-1 bg-[var(--color-surface-elevated)]">
                  <div className="bg-sky-500 transition-all" style={{ width: `${params.qqqPct}%` }} />
                  <div className="bg-emerald-500 transition-all" style={{ width: `${100 - params.qqqPct}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-fuchsia-400">QQQM / TQQQ 比例</span>
                  <span className="font-mono font-bold text-fuchsia-400 tabular-nums">
                    {params.qqqmPct}% / {100 - params.qqqmPct}% ({effLev}×)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={params.qqqmPct}
                  onChange={(e) => onChange({ ...params, qqqmPct: Number(e.target.value) })}
                  className="w-full accent-fuchsia-400 cursor-pointer"
                />
                <div className="h-1.5 rounded-full overflow-hidden flex mt-1 bg-[var(--color-surface-elevated)]">
                  <div className="bg-indigo-400 transition-all" style={{ width: `${params.qqqmPct}%` }} />
                  <div className="bg-fuchsia-500 transition-all" style={{ width: `${100 - params.qqqmPct}%` }} />
                </div>
              </div>
            </div>

            {/* Future Stress Test */}
            <div className="pt-3 border-t border-[var(--color-border)] space-y-1.5">
              <div className="flex justify-between items-baseline">
                <label className="text-xs text-[var(--color-text-secondary)]">未來 12 個月壓力測試</label>
                <span
                  className={cn(
                    "font-mono text-xs font-bold tabular-nums",
                    params.futureShock > 0
                      ? "text-emerald-400"
                      : params.futureShock < 0
                        ? "text-rose-400"
                        : "text-[var(--color-text-secondary)]"
                  )}
                >
                  {params.futureShock === 0
                    ? "0%（不延伸）"
                    : `${params.futureShock > 0 ? "+" : ""}${params.futureShock}%`}
                </span>
              </div>
              <input
                type="range"
                min={-40}
                max={40}
                step={5}
                value={params.futureShock}
                onChange={(e) => onChange({ ...params, futureShock: Number(e.target.value) })}
                className="w-full accent-indigo-400 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-[var(--color-text-muted)]">
                <span className="text-rose-400">-40% 崩盤</span>
                <span>0%</span>
                <span className="text-emerald-400">+40% 牛市</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Pyramid Dip Tranches */}
      {ctrlTab === "tranches" && (
        <div className="card-surface p-3.5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-amber-400">啟用熊市金字塔分批抄底</div>
              <p className="text-[11px] text-[var(--color-text-muted)] mt-0.5">
                預留備用現金池，觸及自訂回撤位置即自動分批加碼
              </p>
            </div>
            <Switch
              checked={params.usePyramid}
              onChange={(v) => onChange({ ...params, usePyramid: v })}
              size="md"
            />
          </div>

          <div className="pt-2 border-t border-[var(--color-border)] space-y-1.5">
            <div className="flex justify-between items-baseline">
              <span className="text-xs text-[var(--color-text-secondary)]">預留抄底備用金比例</span>
              <span className="font-mono text-xs font-bold text-amber-400 tabular-nums">
                {params.reservePoolPct}% ({fmtUsd((params.initialCapital * params.reservePoolPct) / 100)})
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={60}
              step={5}
              value={params.reservePoolPct}
              onChange={(e) => onChange({ ...params, reservePoolPct: Number(e.target.value) })}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          <div className="pt-2 border-t border-[var(--color-border)] space-y-2">
            <div className="grid grid-cols-12 text-[11px] font-mono text-[var(--color-text-muted)]">
              <span className="col-span-3">層級</span>
              <span className="col-span-4 text-right">回撤 (%)</span>
              <span className="col-span-5 text-right">資金佔比 (%)</span>
            </div>

            {([0, 1, 2, 3] as const).map((i) => (
              <div key={i} className="grid grid-cols-12 items-center gap-2">
                <span
                  className={cn(
                    "col-span-3 text-xs font-semibold",
                    i >= 2 ? "text-rose-400" : "text-amber-400"
                  )}
                >
                  第 {i + 1} 注
                </span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={params.tierInputs[i].dd}
                  onChange={(e) => updateTier(i, "dd", Number(e.target.value))}
                  className="col-span-4 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-2 min-h-[38px] text-xs font-mono text-right text-amber-400 tabular-nums"
                />
                <input
                  type="number"
                  inputMode="numeric"
                  value={params.tierInputs[i].pct}
                  onChange={(e) => updateTier(i, "pct", Number(e.target.value))}
                  className="col-span-5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-2 min-h-[38px] text-xs font-mono text-right text-cyan-400 tabular-nums"
                />
              </div>
            ))}

            <div className="flex items-center justify-between pt-2 border-t border-[var(--color-border)] text-xs">
              <span className="text-[var(--color-text-muted)]">四注合計</span>
              <span
                className={cn(
                  "font-mono font-bold",
                  rawTierSum === 100 ? "text-emerald-400" : "text-amber-400"
                )}
              >
                {rawTierSum === 100 ? "100%（精確分配）" : `${rawTierSum}%（自動正規化）`}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={applyShallowTpl}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 min-h-[38px] text-[11px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition pressable"
              >
                淺跌快打 (-8/-12/-16/-22)
              </button>
              <button
                type="button"
                onClick={applyDeepTpl}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 min-h-[38px] text-[11px] font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition pressable"
              >
                深熊重倉 (-10/-15/-20/-30)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Risk Controls & Options */}
      {ctrlTab === "factors" && (
        <div className="card-surface p-3.5 space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-[var(--color-text-secondary)] mb-1.5">
              QQQM × TQQQ 再平衡頻率
            </label>
            <select
              value={params.rebalanceFreq}
              onChange={(e) =>
                onChange({
                  ...params,
                  rebalanceFreq: e.target.value as CustomBacktestParams["rebalanceFreq"],
                })
              }
              className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-3 min-h-[40px] text-xs text-[var(--color-text-primary)]"
            >
              <option value="quarterly">季度再平衡（每 3 個月鎖利補倉）</option>
              <option value="semiannual">半年再平衡（每 6 個月）</option>
              <option value="none">不再平衡（純自然漂移）</option>
            </select>
          </div>

          <div className="pt-2.5 border-t border-[var(--color-border)] flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[var(--color-text-primary)]">
                QQQI 股息自動抄底 QQQ
              </div>
              <p className="text-[11px] text-[var(--color-text-muted)]">
                回撤 ≥ -5% 時，將 QQQI 月息 100% 轉買 QQQ
              </p>
            </div>
            <Switch
              checked={params.useDivToDip}
              onChange={(v) => onChange({ ...params, useDivToDip: v })}
            />
          </div>

          <div className="pt-2.5 border-t border-[var(--color-border)] space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-fuchsia-400">
                  TQQQ 備兌期權（預設 7 日週結算）
                </div>
                <p className="text-[11px] text-[var(--color-text-muted)]">
                  收高 Theta 期權金（0% 預扣稅，含每週富途期權費）
                </p>
              </div>
              <Switch
                checked={params.useTqqqCc}
                onChange={(v) => onChange({ ...params, useTqqqCc: v })}
              />
            </div>

            <div className={cn("space-y-2 transition-opacity", !params.useTqqqCc && "opacity-40 pointer-events-none")}>
              <select
                value={params.ccCycleDays}
                onChange={(e) =>
                  onChange({ ...params, ccCycleDays: Number(e.target.value) as 7 | 30 })
                }
                className="w-full rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-2.5 min-h-[36px] text-[11px] font-mono text-fuchsia-400"
              >
                <option value={7}>7 日週結算（每月滾動 4 次）</option>
                <option value={30}>30 日月結算（每月滾動 1 次）</option>
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={params.ccOtm}
                  onChange={(e) => onChange({ ...params, ccOtm: Number(e.target.value) })}
                  className="w-full rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-2 min-h-[36px] text-[11px] font-mono text-fuchsia-400"
                >
                  <option value={0.08}>8% OTM</option>
                  <option value={0.12}>12% OTM</option>
                  <option value={0.18}>18% OTM</option>
                  <option value={0.25}>25% OTM</option>
                </select>
                <select
                  value={params.ccCov}
                  onChange={(e) => onChange({ ...params, ccCov: Number(e.target.value) })}
                  className="w-full rounded-lg bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-2 min-h-[36px] text-[11px] font-mono text-fuchsia-400"
                >
                  <option value={0.5}>50% 半倉</option>
                  <option value={1.0}>100% 全倉</option>
                </select>
              </div>
            </div>
          </div>

          {[
            {
              key: "useSma200" as const,
              title: "200日均線（SMA10）槓桿避險",
              desc: "跌破均線自動將 TQQQ 轉入 4.2% 短債",
              cls: "text-indigo-400",
            },
            {
              key: "useFutuFees" as const,
              title: "計入富途美股與期權佣金",
              desc: "整股最低 $1.99/筆（<1股碎股 $0）、期權最低 $2.29",
              cls: "text-amber-400",
            },
            {
              key: "useTax30" as const,
              title: "扣除 30% 非美股息預扣稅",
              desc: "模擬港／台／澳非美稅務居民實得派息",
              cls: "text-cyan-400",
            },
            {
              key: "include2022" as const,
              title: "疊加模擬 2022 級極端熊市 (-33%)",
              desc: "疊加 2022 年完整陰跌軌跡作壓力測試",
              cls: "text-rose-400",
            },
          ].map((item) => (
            <div
              key={item.key}
              className="pt-2.5 border-t border-[var(--color-border)] flex items-start justify-between gap-2"
            >
              <div>
                <div className={cn("text-xs font-semibold", item.cls)}>{item.title}</div>
                <p className="text-[11px] text-[var(--color-text-muted)]">{item.desc}</p>
              </div>
              <Switch
                checked={params[item.key]}
                onChange={(v) => onChange({ ...params, [item.key]: v })}
              />
            </div>
          ))}
        </div>
      )}

      {/* A/B Lock Actions */}
      <div className="card-surface p-3.5 space-y-2.5 border-cyan-500/30">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-cyan-400">最終結果 A/B 方案鎖定對比</span>
          <span className="text-[10px] font-mono text-[var(--color-text-muted)]">COMPARE</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onLockA}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-400 border border-cyan-500/40 min-h-[40px] text-xs font-bold transition pressable"
          >
            <Lock size={13} />
            <span>鎖定方案 A</span>
          </button>
          <button
            type="button"
            onClick={onLockB}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-fuchsia-500/15 hover:bg-fuchsia-500/25 text-fuchsia-400 border border-fuchsia-500/40 min-h-[40px] text-xs font-bold transition pressable"
          >
            <Lock size={13} />
            <span>鎖定方案 B</span>
          </button>
        </div>
      </div>

      {/* Live 5-Asset Price Snapshot */}
      {latest && (
        <div className="card-surface p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--color-text-primary)]">
              五大標的最新市價與費用率
            </span>
            <span className="font-mono text-[11px] text-[var(--color-text-muted)]">
              {latest.ym}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 tabular-nums">
            <div className="rounded-xl bg-[var(--color-surface)]/75 border border-[var(--color-border)] p-2.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-sky-400 font-bold">QQQ</span>
                <span className="font-mono text-[var(--color-text-muted)]">0.18%</span>
              </div>
              <div className="font-mono text-sm font-bold text-[var(--color-text-primary)] mt-0.5">
                ${latest.qqq.toFixed(2)}
              </div>
              <div className="font-mono text-[10px] text-rose-400">
                距高點 {((latest.qqq / peakQ - 1) * 100).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-xl bg-[var(--color-surface)]/75 border border-[var(--color-border)] p-2.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-emerald-400 font-bold">QQQI</span>
                <span className="font-mono text-[var(--color-text-muted)]">0.68%</span>
              </div>
              <div className="font-mono text-sm font-bold text-[var(--color-text-primary)] mt-0.5">
                ${latest.qqqi.toFixed(2)}
              </div>
              <div className="font-mono text-[10px] text-emerald-400">
                TTM {((ttmQqqiDiv / latest.qqqi) * 100).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-xl bg-[var(--color-surface)]/75 border border-[var(--color-border)] p-2.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-indigo-400 font-bold">QQQM</span>
                <span className="font-mono text-[var(--color-text-muted)]">0.15%</span>
              </div>
              <div className="font-mono text-sm font-bold text-[var(--color-text-primary)] mt-0.5">
                ${latest.qqqm.toFixed(2)}
              </div>
              <div className="font-mono text-[10px] text-rose-400">
                距高點 {((latest.qqqm / peakM - 1) * 100).toFixed(1)}%
              </div>
            </div>
            <div className="rounded-xl bg-[var(--color-surface)]/75 border border-[var(--color-border)] p-2.5">
              <div className="flex justify-between text-[11px]">
                <span className="text-fuchsia-400 font-bold">TQQQ</span>
                <span className="font-mono text-[var(--color-text-muted)]">0.78%</span>
              </div>
              <div className="font-mono text-sm font-bold text-[var(--color-text-primary)] mt-0.5">
                ${latest.tqqq.toFixed(2)}
              </div>
              <div className="font-mono text-[10px] text-rose-400">
                距高點 {((latest.tqqq / peakT - 1) * 100).toFixed(1)}%
              </div>
            </div>
            <div className="col-span-2 rounded-xl bg-[var(--color-surface)]/75 border border-teal-500/35 p-2.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-teal-400 truncate">
                  貝萊德環球高息 MDis (A6 USD)
                </div>
                <div className="font-mono text-[10px] text-[var(--color-text-muted)] truncate">
                  LU1116320737 · 1.81% · 0%股息稅
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-mono text-sm font-bold text-[var(--color-text-primary)]">
                  ${latest.bgf.toFixed(2)}
                </div>
                <div className="font-mono text-[10px] text-teal-400">
                  TTM {((ttmBgfDiv / latest.bgf) * 100).toFixed(1)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <aside className="lg:col-span-4 xl:col-span-3 space-y-3">
      {/* Mobile Collapsible Header (< lg) */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          aria-expanded={mobileOpen}
          className="w-full card-surface px-4 py-3 flex items-center justify-between gap-2 border-cyan-500/35"
        >
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal size={16} className="text-cyan-400 shrink-0" />
            <div className="text-left min-w-0">
              <div className="text-xs font-bold text-[var(--color-text-primary)]">
                調整回測參數與 A/B 鎖定
              </div>
              <div className="text-[11px] text-[var(--color-text-muted)] truncate tabular-nums">
                QQQ {params.qqqPct}/{100 - params.qqqPct} · QM/TQ {params.qqqmPct}/{100 - params.qqqmPct} ·{" "}
                {params.useDca ? `月供 ${fmtUsd(params.monthlyDca)}` : "無月供"}
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-cyan-500/15 px-2.5 py-1 text-[11px] font-semibold text-cyan-400 shrink-0">
            <span>{mobileOpen ? "收合" : "展開"}</span>
            {mobileOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </span>
        </button>

        {mobileOpen && <div className="mt-3">{controlsBody}</div>}
      </div>

      {/* Desktop Always-Visible Sidebar (>= lg) */}
      <div className="hidden lg:block">{controlsBody}</div>
    </aside>
  );
}
