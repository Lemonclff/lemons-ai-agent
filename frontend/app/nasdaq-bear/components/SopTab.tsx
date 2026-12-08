"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Cpu,
  Sunrise,
  Moon,
  RotateCcw,
  Copy,
  Check,
  Sparkles,
  RefreshCw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NasdaqBearLiveData } from "@/app/api/nasdaq-bear/route";
import {
  OPEN_ITEMS,
  CLOSE_ITEMS,
  evaluateSignalLogic,
  type SignalInputs,
  type SignalTone,
} from "../data";

const CHECKLIST_STORAGE_KEY = "nasdaq_bear_checklist_v1";

interface SopTabProps {
  inputs: SignalInputs;
  onChangeInputs: (next: SignalInputs) => void;
  liveData: NasdaqBearLiveData;
  onSyncFromLive: () => void;
  onNotify: (msg: string) => void;
}

const SIGNAL_BOX_STYLES: Record<
  SignalTone,
  { box: string; badge: string }
> = {
  emerald: {
    box: "bg-emerald-500/10 border-emerald-500/50",
    badge: "bg-emerald-500/20 text-emerald-400 border-emerald-500/45",
  },
  cyan: {
    box: "bg-cyan-500/10 border-cyan-500/45",
    badge: "bg-cyan-500/20 text-cyan-400 border-cyan-500/45",
  },
  amber: {
    box: "bg-amber-500/10 border-amber-500/45",
    badge: "bg-amber-500/20 text-amber-400 border-amber-500/45",
  },
  rose: {
    box: "bg-rose-500/10 border-rose-500/45",
    badge: "bg-rose-500/20 text-rose-400 border-rose-500/45",
  },
  neutral: {
    box: "bg-[var(--color-surface)]/75 border-[var(--color-border-strong)]",
    badge: "bg-[var(--color-surface-elevated)] text-[var(--color-text-secondary)] border-[var(--color-border-strong)]",
  },
};

export function SopTab({
  inputs,
  onChangeInputs,
  liveData,
  onSyncFromLive,
  onNotify,
}: SopTabProps) {
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  // Load checklist from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      if (saved) setChecklist(JSON.parse(saved));
    } catch {
      /* ignore */
    }
  }, []);

  const toggleItem = (id: string) => {
    setChecklist((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const resetChecklist = () => {
    setChecklist({});
    try {
      localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify({}));
    } catch {
      /* ignore */
    }
    onNotify("已重置每日檢核清單");
  };

  const signal = useMemo(() => evaluateSignalLogic(inputs), [inputs]);
  const boxTone = SIGNAL_BOX_STYLES[signal.tone];

  const openDone = OPEN_ITEMS.filter((i) => checklist[i.id]).length;
  const closeDone = CLOSE_ITEMS.filter((i) => checklist[i.id]).length;
  const totalItems = OPEN_ITEMS.length + CLOSE_ITEMS.length;
  const totalPct = Math.round(((openDone + closeDone) / totalItems) * 100);

  const loadSnapshotPreset = () => {
    onChangeInputs({
      close: 24800.05,
      ath: 27599.89,
      vix: 22.5,
      breadth: 47.5,
      hasFTD: false,
      hasUpVol: false,
      hasVixCool: false,
      hasMA: false,
    });
    onNotify("已載入 2026-12-01 最新實況");
  };

  const loadTier1Preset = () => {
    onChangeInputs({
      close: 20420.0,
      ath: 27599.89,
      vix: 28.4,
      breadth: 18.0,
      hasFTD: true,
      hasUpVol: true,
      hasVixCool: true,
      hasMA: false,
    });
    onNotify("已載入【一級高勝率買入信號】模擬範例");
  };

  const copyTradingLog = async () => {
    const today = new Date().toISOString().slice(0, 10);
    const openLines = OPEN_ITEMS.map(
      (i) => `- [${checklist[i.id] ? "x" : " "}] ${i.title}`
    ).join("\n");
    const closeLines = CLOSE_ITEMS.map(
      (i) => `- [${checklist[i.id] ? "x" : " "}] ${i.title}`
    ).join("\n");
    const md = `## 納指熊市每日監控日誌 (${today})
- **IXIC 收盤 / ATH**：${inputs.close} / ${inputs.ath}（回撤 **${signal.dd.toFixed(2)}%**）
- **VIX 收盤 / 站上 50DMA 廣度**：${inputs.vix} / ${inputs.breadth}%
- **判定信號**：${signal.tier}
- **建議部署**：${signal.deploy}

### 開市觀察 (09:30–10:30 ET)
${openLines}

### 收市確認 (16:00+ ET)
${closeLines}`;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(md);
      } else {
        const ta = document.createElement("textarea");
        ta.value = md;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopied(true);
      onNotify("已複製 Markdown 交易日誌");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify("無法自動複製，請檢查瀏覽器權限");
    }
  };

  const toggleCards: Array<{
    key: "hasFTD" | "hasUpVol" | "hasVixCool" | "hasMA";
    title: string;
    sub: string;
  }> = [
    { key: "hasFTD", title: "確認 FTD 追隨日", sub: "反彈第4–10日 ≥+1.7% 且量增" },
    { key: "hasUpVol", title: "廣度推力確認", sub: "上漲量 ≥80% / 10日均 >61.5%" },
    { key: "hasVixCool", title: "VIX 恐慌回落", sub: "曾破 40 且今日收盤 <30" },
    { key: "hasMA", title: "站回關鍵均線", sub: "收盤站上 50DMA 或 200DMA" },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Live Daily Signal Evaluator */}
      <div className="card-surface p-4 sm:p-6 space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[var(--color-text-primary)] flex items-center gap-2">
              <Cpu size={18} className="text-emerald-400 shrink-0" />
              <span>收盤後（16:00+ ET）自動化信號判定器</span>
            </h2>
            <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
              自動帶入即時行情，亦可手動調整任何參數測試各級買入與止損觸發條件。
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onSyncFromLive}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3 min-h-[38px] text-xs font-semibold text-cyan-400 hover:bg-cyan-500/20 transition pressable"
            >
              <RefreshCw size={13} />
              <span>套用即時 ({liveData.marketDate})</span>
            </button>
            <button
              type="button"
              onClick={loadSnapshotPreset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)] px-3 min-h-[38px] text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition pressable"
            >
              <span>2026-12-01 實況</span>
            </button>
            <button
              type="button"
              onClick={loadTier1Preset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3 min-h-[38px] text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition pressable"
            >
              <Sparkles size={13} />
              <span>模擬一級買點</span>
            </button>
          </div>
        </div>

        {/* Numeric Inputs: 2x2 on mobile, 4-col on lg */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div>
            <label
              htmlFor="inp-close"
              className="block text-[11px] font-medium text-[var(--color-text-muted)] mb-1"
            >
              今日 IXIC 收盤價
            </label>
            <input
              id="inp-close"
              type="number"
              inputMode="decimal"
              step="0.01"
              value={Number.isFinite(inputs.close) ? inputs.close : ""}
              onChange={(e) =>
                onChangeInputs({ ...inputs, close: parseFloat(e.target.value) || 0 })
              }
              className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-3 min-h-[44px] text-sm font-bold text-[var(--color-text-primary)] tabular-nums focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="inp-ath"
              className="block text-[11px] font-medium text-[var(--color-text-muted)] mb-1"
            >
              歷史前高 ATH
            </label>
            <input
              id="inp-ath"
              type="number"
              inputMode="decimal"
              step="0.01"
              value={Number.isFinite(inputs.ath) ? inputs.ath : ""}
              onChange={(e) =>
                onChangeInputs({ ...inputs, ath: parseFloat(e.target.value) || 0 })
              }
              className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-3 min-h-[44px] text-sm font-bold text-[var(--color-text-primary)] tabular-nums focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="inp-vix"
              className="block text-[11px] font-medium text-[var(--color-text-muted)] mb-1"
            >
              今日 VIX 收盤價
            </label>
            <input
              id="inp-vix"
              type="number"
              inputMode="decimal"
              step="0.1"
              value={Number.isFinite(inputs.vix) ? inputs.vix : ""}
              onChange={(e) =>
                onChangeInputs({ ...inputs, vix: parseFloat(e.target.value) || 0 })
              }
              className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-3 min-h-[44px] text-sm font-bold text-[var(--color-text-primary)] tabular-nums focus:border-emerald-400 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="inp-breadth"
              className="block text-[11px] font-medium text-[var(--color-text-muted)] mb-1"
            >
              站上 50DMA 廣度 (%)
            </label>
            <input
              id="inp-breadth"
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              step="0.5"
              value={Number.isFinite(inputs.breadth) ? inputs.breadth : ""}
              onChange={(e) =>
                onChangeInputs({ ...inputs, breadth: parseFloat(e.target.value) || 0 })
              }
              className="w-full rounded-xl bg-[var(--color-surface)] border border-[var(--color-border-strong)] px-3 min-h-[44px] text-sm font-bold text-[var(--color-text-primary)] tabular-nums focus:border-emerald-400 focus:outline-none"
            />
          </div>
        </div>

        {/* 4 Large Tap-Friendly Toggle Cards */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {toggleCards.map((tc) => {
            const active = inputs[tc.key];
            return (
              <button
                key={tc.key}
                type="button"
                role="checkbox"
                aria-checked={active}
                onClick={() => onChangeInputs({ ...inputs, [tc.key]: !active })}
                className={cn(
                  "flex items-center gap-3 rounded-xl border p-3 text-left transition-all min-h-[54px] pressable",
                  active
                    ? "bg-emerald-500/12 border-emerald-500/50 shadow-sm"
                    : "bg-[var(--color-surface)]/65 border-[var(--color-border)] hover:border-[var(--color-border-strong)]"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                    active
                      ? "bg-emerald-500 border-emerald-400 text-slate-950"
                      : "border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)]"
                  )}
                >
                  {active && <Check size={13} strokeWidth={3} />}
                </span>
                <div className="min-w-0">
                  <div
                    className={cn(
                      "text-xs font-bold truncate",
                      active ? "text-emerald-400" : "text-[var(--color-text-primary)]"
                    )}
                  >
                    {tc.title}
                  </div>
                  <div className="text-[11px] text-[var(--color-text-muted)] truncate">
                    {tc.sub}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Output Banner */}
        <div className={cn("rounded-2xl border p-4 sm:p-5 transition-all space-y-2.5", boxTone.box)}>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "rounded-lg border px-2.5 py-1 text-xs font-bold",
                  boxTone.badge
                )}
              >
                {signal.tier}
              </span>
              <span className="text-sm font-bold text-[var(--color-text-primary)] tabular-nums">
                當前精確回撤：{signal.dd.toFixed(2)}%
              </span>
            </div>
            <span className="text-xs font-bold text-emerald-400">
              建議資金部署：{signal.deploy}
            </span>
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[var(--color-text-primary)]">
            {signal.action}
          </p>
          <p className="text-xs text-[var(--color-text-secondary)]">
            <strong className="text-[var(--color-text-primary)]">風控紀律：</strong>
            {signal.stopRule}
          </p>
        </div>
      </div>

      {/* Interactive Open / Close Checklists */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Open Window */}
        <div className="card-surface p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                <Sunrise size={15} />
                <span>09:30–10:30 ET（香港冬令 22:30–23:30）</span>
              </span>
              <h3 className="mt-1 text-base font-bold text-[var(--color-text-primary)]">
                每日開市後觀察清單
              </h3>
            </div>
            <span className="rounded-lg bg-[var(--color-surface-elevated)] border border-[var(--color-border)] px-2.5 py-1 text-xs font-bold text-[var(--color-text-primary)] tabular-nums shrink-0">
              {openDone}/{OPEN_ITEMS.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {OPEN_ITEMS.map((item) => {
              const done = !!checklist[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  onClick={() => toggleItem(item.id)}
                  className={cn(
                    "w-full flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all pressable",
                    done
                      ? "bg-emerald-500/10 border-emerald-500/40"
                      : "bg-[var(--color-surface)]/65 border-[var(--color-border)] hover:border-[var(--color-border-strong)]"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                      done
                        ? "bg-emerald-500 border-emerald-400 text-slate-950"
                        : "border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)]"
                    )}
                  >
                    {done && <Check size={13} strokeWidth={3} />}
                  </span>
                  <div className="space-y-1 min-w-0">
                    <div
                      className={cn(
                        "text-xs sm:text-sm font-semibold leading-snug",
                        done
                          ? "text-emerald-400 line-through opacity-85"
                          : "text-[var(--color-text-primary)]"
                      )}
                    >
                      {item.title}
                    </div>
                    <div className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Close Window */}
        <div className="card-surface p-4 sm:p-5 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400">
                <Moon size={15} />
                <span>16:00 ET 後（香港冬令次日 05:00+）</span>
              </span>
              <h3 className="mt-1 text-base font-bold text-[var(--color-text-primary)]">
                每日收市後確認清單
              </h3>
            </div>
            <span className="rounded-lg bg-[var(--color-surface-elevated)] border border-[var(--color-border)] px-2.5 py-1 text-xs font-bold text-[var(--color-text-primary)] tabular-nums shrink-0">
              {closeDone}/{CLOSE_ITEMS.length}
            </span>
          </div>

          <div className="space-y-2.5">
            {CLOSE_ITEMS.map((item) => {
              const done = !!checklist[item.id];
              return (
                <button
                  key={item.id}
                  type="button"
                  role="checkbox"
                  aria-checked={done}
                  onClick={() => toggleItem(item.id)}
                  className={cn(
                    "w-full flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all pressable",
                    done
                      ? "bg-emerald-500/10 border-emerald-500/40"
                      : "bg-[var(--color-surface)]/65 border-[var(--color-border)] hover:border-[var(--color-border-strong)]"
                  )}
                >
                  <span
                    className={cn(
                      "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                      done
                        ? "bg-emerald-500 border-emerald-400 text-slate-950"
                        : "border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)]"
                    )}
                  >
                    {done && <Check size={13} strokeWidth={3} />}
                  </span>
                  <div className="space-y-1 min-w-0">
                    <div
                      className={cn(
                        "text-xs sm:text-sm font-semibold leading-snug",
                        done
                          ? "text-emerald-400 line-through opacity-85"
                          : "text-[var(--color-text-primary)]"
                      )}
                    >
                      {item.title}
                    </div>
                    <div className="text-xs text-[var(--color-text-secondary)] leading-relaxed">
                      {item.desc}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Checklist Progress & Actions Bar */}
      <div className="card-surface p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-[var(--color-text-muted)] shrink-0">
            今日檢核進度
          </span>
          <div className="h-3 flex-1 sm:w-40 overflow-hidden rounded-full bg-[var(--color-surface-elevated)] border-2 border-black">
            <div
              className="h-full bg-[#ffe17c] border-r-2 border-black transition-all duration-300"
              style={{ width: `${totalPct}%` }}
            />
          </div>
          <span className="text-xs font-bold text-emerald-400 tabular-nums shrink-0">
            {totalPct}%
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetChecklist}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)] px-3.5 min-h-[42px] text-xs font-semibold text-[var(--color-text-secondary)] hover:text-rose-400 hover:border-rose-500/40 transition pressable"
          >
            <RotateCcw size={14} />
            <span>重置</span>
          </button>

          <button
            type="button"
            onClick={copyTradingLog}
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 min-h-[42px] text-xs font-bold text-slate-950 hover:bg-emerald-400 transition pressable"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? "已複製日誌" : "複製今日交易日誌 (MD)"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
