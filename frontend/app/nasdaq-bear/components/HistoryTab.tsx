"use client";

import { useState, useMemo } from "react";
import { ExternalLink, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { BEAR_EVENTS, type BearEvent, type BearEventType } from "../data";

const FILTER_OPTIONS: Array<{ key: "all" | BearEventType; label: string; count: number }> = [
  { key: "all", label: "全部", count: 9 },
  { key: "quick", label: "事件型快熊", count: 5 },
  { key: "structural", label: "結構性慢熊", count: 3 },
  { key: "ongoing", label: "進行中", count: 1 },
];

function typeBadgeClass(type: BearEventType) {
  if (type === "quick") return "bg-cyan-500/15 text-cyan-400 border-cyan-500/35";
  if (type === "structural") return "bg-rose-500/15 text-rose-400 border-rose-500/35";
  return "bg-amber-500/15 text-amber-400 border-amber-500/35";
}

function EventDeepDive({ event }: { event: BearEvent }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
            事件深度檢視
          </span>
          <h3 className="text-base font-bold text-[var(--color-text-primary)]">
            {event.name}
          </h3>
        </div>
        <a
          href={event.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-400 hover:underline self-start sm:self-auto"
        >
          <span>來源：{event.sourceName}</span>
          <ExternalLink size={13} />
        </a>
      </div>

      <p className="text-xs sm:text-sm leading-relaxed text-[var(--color-text-secondary)]">
        {event.macro}
      </p>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs tabular-nums">
        <div className="rounded-xl bg-[var(--color-surface)]/70 border border-[var(--color-border)] p-3">
          <div className="text-[11px] text-[var(--color-text-muted)]">前波高點</div>
          <div className="mt-1 font-semibold text-[var(--color-text-primary)]">
            {event.peakDate}
          </div>
        </div>
        <div className="rounded-xl bg-[var(--color-surface)]/70 border border-[var(--color-border)] p-3">
          <div className="text-[11px] text-[var(--color-text-muted)]">最終見底價位</div>
          <div className="mt-1 font-semibold text-[var(--color-text-primary)]">
            {event.troughDate}
          </div>
        </div>
        <div className="rounded-xl bg-[var(--color-surface)]/70 border border-[var(--color-border)] p-3">
          <div className="text-[11px] text-[var(--color-text-muted)]">見底後 3 個月</div>
          <div className="mt-1 font-semibold text-emerald-400">{event.ret3m}</div>
        </div>
        <div className="rounded-xl bg-[var(--color-surface)]/70 border border-[var(--color-border)] p-3">
          <div className="text-[11px] text-[var(--color-text-muted)]">見底後 2 年</div>
          <div className="mt-1 font-semibold text-emerald-400">{event.ret2y}</div>
        </div>
      </div>
    </div>
  );
}

export function HistoryTab() {
  const [filter, setFilter] = useState<"all" | BearEventType>("all");
  const [selectedId, setSelectedId] = useState<string>("2026");

  const filtered = useMemo(
    () => (filter === "all" ? BEAR_EVENTS : BEAR_EVENTS.filter((e) => e.type === filter)),
    [filter]
  );

  const activeEvent = useMemo(() => {
    const found = filtered.find((e) => e.id === selectedId);
    return found ?? filtered[0] ?? BEAR_EVENTS[0];
  }, [filtered, selectedId]);

  const handleFilterChange = (next: "all" | BearEventType) => {
    setFilter(next);
    const list = next === "all" ? BEAR_EVENTS : BEAR_EVENTS.filter((e) => e.type === next);
    if (!list.some((e) => e.id === selectedId) && list.length > 0) {
      setSelectedId(list[0].id);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header + Filter Pills */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--color-text-primary)]">
            納斯達克綜合指數歷史熊市資料庫（1990–2026）
          </h2>
          <p className="text-xs text-[var(--color-text-muted)] mt-0.5">
            點擊任意事件查看該次熊市的宏觀背景、關鍵價位與原始實證來源。
          </p>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-0.5 -mx-1 px-1">
          {FILTER_OPTIONS.map((opt) => {
            const active = filter === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => handleFilterChange(opt.key)}
                className={cn(
                  "shrink-0 rounded-xl border px-3 min-h-[38px] text-xs font-semibold transition pressable",
                  active
                    ? "bg-cyan-500/18 text-cyan-400 border-cyan-500/45"
                    : "bg-[var(--color-surface-secondary)] border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]"
                )}
              >
                {opt.label} ({opt.count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Card List (< md) — Expandable accordion cards for effortless thumb browsing */}
      <div className="md:hidden space-y-2.5">
        {filtered.map((ev) => {
          const isOpen = activeEvent.id === ev.id;
          return (
            <div
              key={ev.id}
              className={cn(
                "rounded-2xl border bg-[var(--color-surface-secondary)] transition-all overflow-hidden",
                isOpen
                  ? "border-cyan-500/50 shadow-glow-sm"
                  : "border-[var(--color-border)]"
              )}
            >
              <button
                type="button"
                onClick={() => setSelectedId(ev.id)}
                className="w-full text-left p-3.5 space-y-2.5"
                aria-expanded={isOpen}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span
                        className={cn(
                          "inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                          typeBadgeClass(ev.type)
                        )}
                      >
                        {ev.typeLabel}
                      </span>
                      <span className="text-[11px] text-[var(--color-text-muted)] tabular-nums">
                        觸發 {ev.trigger20}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[var(--color-text-primary)] leading-snug">
                      {ev.name}
                    </h3>
                  </div>
                  <span className="text-[var(--color-text-muted)] pt-1 shrink-0">
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                </div>

                {/* Key metrics strip */}
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[var(--color-surface)]/60 border border-[var(--color-border)] px-3 py-2 tabular-nums">
                  <div>
                    <div className="text-[10px] text-[var(--color-text-muted)]">最大回撤</div>
                    <div className="text-xs font-bold text-rose-400">
                      {ev.maxDD.toFixed(1)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-[var(--color-text-muted)]">探底天數</div>
                    <div className="text-xs font-semibold text-[var(--color-text-primary)]">
                      {ev.daysToBottom !== null ? `${ev.daysToBottom} 天` : "進行中"}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-[var(--color-text-muted)]">見底後 1Y</div>
                    <div className="text-xs font-bold text-emerald-400 truncate">
                      {ev.ret1y !== null ? `+${ev.ret1y.toFixed(1)}%` : "進行中"}
                    </div>
                  </div>
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-[var(--color-border)] bg-[var(--color-surface)]/35 p-3.5">
                  <EventDeepDive event={ev} />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="hidden md:block card-surface overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[var(--color-surface)]/80 text-[11px] uppercase tracking-wider text-[var(--color-text-muted)] border-b border-[var(--color-border)]">
              <tr>
                <th className="px-4 py-3">歷史事件</th>
                <th className="px-3 py-3">類型</th>
                <th className="px-3 py-3">觸發 -20%</th>
                <th className="px-3 py-3">最終見底</th>
                <th className="px-3 py-3 text-right">最大回撤</th>
                <th className="px-3 py-3 text-right">探底天數</th>
                <th className="px-3 py-3 text-right">見底後 6M</th>
                <th className="px-3 py-3 text-right">見底後 1Y</th>
                <th className="px-3 py-3 text-right">見底後 2Y</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)] tabular-nums">
              {filtered.map((ev) => {
                const isSel = ev.id === activeEvent.id;
                return (
                  <tr
                    key={ev.id}
                    onClick={() => setSelectedId(ev.id)}
                    className={cn(
                      "cursor-pointer transition-colors",
                      isSel
                        ? "bg-cyan-500/10 border-l-[3px] border-l-cyan-400"
                        : "hover:bg-[var(--color-surface-elevated)]/60"
                    )}
                  >
                    <td className="px-4 py-3 font-semibold text-[var(--color-text-primary)]">
                      {ev.name}
                    </td>
                    <td className="px-3 py-3">
                      <span
                        className={cn(
                          "inline-block rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap",
                          typeBadgeClass(ev.type)
                        )}
                      >
                        {ev.typeLabel}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-[var(--color-text-secondary)]">
                      {ev.trigger20}
                    </td>
                    <td className="px-3 py-3 text-[var(--color-text-secondary)]">
                      {ev.troughDate}
                    </td>
                    <td className="px-3 py-3 text-right font-bold text-rose-400">
                      {ev.maxDD.toFixed(1)}%
                    </td>
                    <td className="px-3 py-3 text-right text-[var(--color-text-secondary)]">
                      {ev.daysToBottom !== null ? `${ev.daysToBottom} 天` : "進行中"}
                    </td>
                    <td className="px-3 py-3 text-right text-emerald-400/90">
                      {ev.ret6m}
                    </td>
                    <td className="px-3 py-3 text-right font-semibold text-emerald-400">
                      {ev.ret1yLabel}
                    </td>
                    <td className="px-3 py-3 text-right text-emerald-400/90">
                      {ev.ret2y}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Desktop Selected Event Deep Dive */}
      <div className="hidden md:block card-surface p-5">
        <EventDeepDive event={activeEvent} />
      </div>
    </div>
  );
}
