"use client";

import { useState } from "react";
import {
  RefreshCw,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Clock,
  XCircle,
  Radio,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { NasdaqBearLiveData } from "@/app/api/nasdaq-bear/route";
import type { LiveVerdictResult, SignalTone } from "../data";

interface LiveMarketHeaderProps {
  data: NasdaqBearLiveData;
  verdict: LiveVerdictResult;
  loading: boolean;
  lastSyncText: string;
  autoRefresh: boolean;
  onToggleAutoRefresh: (checked: boolean) => void;
  onManualRefresh: () => void;
  onJumpToSop: () => void;
}

const VERDICT_BANNER: Record<SignalTone, { bg: string; text: string; pill: string }> = {
  emerald: { bg: "bg-[#ffe17c]", text: "text-black", pill: "bg-black text-[#ffe17c]" },
  cyan: { bg: "bg-[#b7c6c2]", text: "text-black", pill: "bg-black text-white" },
  amber: { bg: "bg-[#ffe17c]", text: "text-black", pill: "bg-black text-[#ffe17c]" },
  rose: { bg: "bg-[#ff5f57]", text: "text-black", pill: "bg-black text-white" },
  neutral: { bg: "bg-[#b7c6c2]", text: "text-black", pill: "bg-black text-[#ffe17c]" },
};

export function LiveMarketHeader({
  data,
  verdict,
  loading,
  lastSyncText,
  autoRefresh,
  onToggleAutoRefresh,
  onManualRefresh,
  onJumpToSop,
}: LiveMarketHeaderProps) {
  const [exitExpanded, setExitExpanded] = useState(false);
  const banner = VERDICT_BANNER[verdict.tone];
  const exitProgressPct = Math.min(100, (verdict.exitScore / 4) * 100);

  return (
    <section className="rounded-2xl border-2 border-black bg-[#171e19] text-white shadow-[8px_8px_0px_0px_#000] p-4 sm:p-5 space-y-4">
      {/* Top status & controls row */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border-2 border-black px-3 py-1 text-[11px] font-extrabold",
              data.isLive ? "bg-[#ffe17c] text-black" : "bg-[#b7c6c2] text-black"
            )}
          >
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full border border-black",
                data.isLive ? "bg-[#28c840]" : "bg-[#febc2e]"
              )}
            />
            <span>{data.isLive ? "即時 API 已連線" : "實盤驗證快照"}</span>
          </span>
          <span className="font-mono text-[11px] font-bold text-[#b7c6c2] tabular-nums">
            {data.marketDate}
            {lastSyncText ? ` · 同步 ${lastSyncText}` : ""}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleAutoRefresh(!autoRefresh)}
            className={cn(
              "neo-btn inline-flex items-center gap-1.5 px-3 min-h-[40px] text-xs font-extrabold",
              autoRefresh
                ? "bg-[#b7c6c2] text-black"
                : "bg-[#272727] text-white"
            )}
            aria-pressed={autoRefresh}
          >
            <Radio size={14} className={cn(autoRefresh && "text-black")} />
            <span>5分自動</span>
          </button>

          <button
            type="button"
            onClick={onManualRefresh}
            disabled={loading}
            className="neo-btn flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 min-h-[40px] text-xs font-extrabold bg-[#ffe17c] text-black disabled:opacity-60"
          >
            <RefreshCw size={14} className={cn(loading && "animate-spin")} />
            <span>{loading ? "同步中…" : "立即同步行情"}</span>
          </button>
        </div>
      </div>

      {/* Verdict Spotlight Strip */}
      <div
        onClick={onJumpToSop}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onJumpToSop();
          }
        }}
        className={cn(
          "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border-2 border-black p-3.5 cursor-pointer shadow-[4px_4px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] transition-all",
          banner.bg,
          banner.text
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black text-[#ffe17c] border-2 border-black">
            <ShieldAlert size={18} strokeWidth={2.5} />
          </div>
          <div className="min-w-0">
            <div className="font-display text-sm sm:text-base font-extrabold truncate">
              {verdict.finalPill}
            </div>
            <div className="text-[11px] font-bold opacity-80 truncate">
              點擊開啟每日 SOP 信號判定器與開收市清單
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t-2 sm:border-t-0 border-black/15">
          <span className="text-[11px] font-bold sm:hidden">建議倉位動作</span>
          <span
            className={cn(
              "inline-flex items-center rounded-lg border-2 border-black px-3 py-1.5 text-xs font-extrabold tabular-nums",
              banner.pill
            )}
          >
            {verdict.finalAction}
          </span>
        </div>
      </div>

      {/* 6 Live Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 tabular-nums">
        {/* IXIC */}
        <div className="rounded-xl bg-white text-black border-2 border-black p-3 shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center justify-between text-[11px] font-bold text-black/70">
            <span>IXIC 納指</span>
            <span className="font-mono font-extrabold text-red-700">
              {data.ixic.ddPct.toFixed(1)}%
            </span>
          </div>
          <div className="mt-1 font-display text-base font-extrabold text-black">
            {data.ixic.close.toLocaleString("en-US", { maximumFractionDigits: 2 })}
          </div>
          <div
            className={cn(
              "mt-0.5 flex items-center gap-0.5 text-[11px] font-extrabold",
              data.ixic.changePct >= 0 ? "text-emerald-700" : "text-red-700"
            )}
          >
            {data.ixic.changePct >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
            <span>
              日 {data.ixic.changePct >= 0 ? "+" : ""}
              {data.ixic.changePct.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* QQQ */}
        <div className="rounded-xl bg-white text-black border-2 border-black p-3 shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center justify-between text-[11px] font-bold text-black/70">
            <span>QQQ ETF</span>
            <span className="font-mono font-extrabold text-emerald-700">
              +{data.qqq.reboundPct.toFixed(1)}%
            </span>
          </div>
          <div className="mt-1 font-display text-base font-extrabold text-black">
            ${data.qqq.close.toFixed(2)}
          </div>
          <div className="mt-0.5 text-[11px] font-bold text-black/65">
            52W {data.qqq.ddPct.toFixed(1)}%
          </div>
        </div>

        {/* VIX */}
        <div className="rounded-xl bg-[#b7c6c2] text-black border-2 border-black p-3 shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center justify-between text-[11px] font-bold text-black/75">
            <span>VIX 恐慌</span>
            <span className="font-mono font-extrabold text-black">
              {data.vix.close >= 40 ? "極值" : data.vix.close < 20 ? "平穩" : "警戒"}
            </span>
          </div>
          <div className="mt-1 font-display text-base font-extrabold text-black">
            {data.vix.close.toFixed(2)}
          </div>
          <div className="mt-0.5 text-[11px] font-bold text-black/75">
            US10Y {data.us10y.toFixed(2)}%
          </div>
        </div>

        {/* SOX */}
        <div className="rounded-xl bg-white text-black border-2 border-black p-3 shadow-[3px_3px_0px_0px_#000]">
          <div className="text-[11px] font-bold text-black/70">SOX 半導體</div>
          <div className="mt-1 font-display text-base font-extrabold text-black">
            {data.sox.close.toLocaleString("en-US", { maximumFractionDigits: 1 })}
          </div>
          <div
            className={cn(
              "mt-0.5 text-[11px] font-extrabold",
              data.sox.changePct >= 0 ? "text-emerald-700" : "text-red-700"
            )}
          >
            {data.sox.changePct >= 0 ? "+" : ""}
            {data.sox.changePct.toFixed(2)}%
          </div>
        </div>

        {/* 200DMA */}
        <div className="rounded-xl bg-white text-black border-2 border-black p-3 shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center justify-between text-[11px] font-bold text-black/70">
            <span>均線結構</span>
            <span className="font-mono font-extrabold text-black">
              {data.ixic.goldenCross ? "金叉" : "死叉"}
            </span>
          </div>
          <div className="mt-1 font-display text-base font-extrabold text-black">
            {data.ixic.sma200 > 0
              ? data.ixic.sma200.toLocaleString("en-US", { maximumFractionDigits: 0 })
              : "--"}
          </div>
          <div className="mt-0.5 text-[11px] font-bold text-black/65">
            200DMA · 連站 {data.ixic.above200Streak}日
          </div>
        </div>

        {/* Exit Bear Score */}
        <div className="rounded-xl bg-[#ffe17c] text-black border-2 border-black p-3 shadow-[3px_3px_0px_0px_#000]">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-black">
            <span>脫離熊市</span>
            <span>{verdict.exitedBear ? "確認" : "未確認"}</span>
          </div>
          <div className="mt-1 font-display text-base font-extrabold text-black">
            {verdict.exitScore} / 4
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white border-2 border-black">
            <div
              className="h-full bg-black transition-all duration-300"
              style={{ width: `${exitProgressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 4-Factor Bear Exit Breakdown */}
      <div>
        <button
          type="button"
          onClick={() => setExitExpanded((v) => !v)}
          className="flex lg:hidden w-full items-center justify-between rounded-xl bg-[#272727] border-2 border-black px-3.5 py-2.5 text-xs font-extrabold text-[#ffe17c] min-h-[42px]"
          aria-expanded={exitExpanded}
        >
          <span>脫離熊市四維檢核明細（{verdict.exitScore} / 4）</span>
          {exitExpanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>

        <div
          className={cn(
            "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs",
            exitExpanded ? "mt-2 grid" : "hidden lg:grid"
          )}
        >
          {verdict.factors.map((f) => {
            const Icon =
              f.status === "pass"
                ? CheckCircle2
                : f.status === "partial"
                  ? Clock
                  : XCircle;
            const chipCls =
              f.status === "pass"
                ? "bg-[#ffe17c] text-black"
                : f.status === "partial"
                  ? "bg-[#b7c6c2] text-black"
                  : "bg-[#272727] text-[#b7c6c2]";

            return (
              <div
                key={f.id}
                className={cn(
                  "flex items-center gap-2 rounded-xl border-2 border-black px-3 py-2",
                  chipCls
                )}
              >
                <Icon size={15} strokeWidth={2.5} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold truncate text-[11px]">
                    {f.id}. {f.label}
                  </div>
                  <div className="font-mono text-[10px] opacity-85 truncate tabular-nums">
                    {f.detail}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
