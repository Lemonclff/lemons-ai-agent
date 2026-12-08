"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface Tab {
  id: string;
  label: string;
  icon?: React.ElementType;
  badge?: string;
  disabled?: boolean;
}

interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (tabId: string) => void;
  variant?: "default" | "pills" | "underline";
  className?: string;
  children?: ReactNode;
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  variant = "default",
  className,
}: TabsProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-2 overflow-x-auto scrollbar-none py-1 px-0.5 overscroll-x-contain",
        variant === "underline" && "border-b-2 border-black pb-2",
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            disabled={tab.disabled}
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex items-center gap-2 px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-150 whitespace-nowrap",
              "disabled:opacity-50 disabled:cursor-not-allowed min-h-[42px] shrink-0 border-2",
              isActive
                ? "bg-[#ffe17c] text-black border-black shadow-[4px_4px_0px_0px_#000]"
                : "bg-[var(--color-surface-secondary)] text-[var(--color-text-secondary)] border-black hover:bg-[#b7c6c2] hover:text-black shadow-[2px_2px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
            )}
          >
            {Icon && <Icon size={16} strokeWidth={2.4} />}
            <span>{tab.label}</span>
            {tab.badge && (
              <span
                className={cn(
                  "px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-md border border-black",
                  isActive ? "bg-black text-[#ffe17c]" : "bg-white text-black"
                )}
              >
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface SkeletonProps {
  className?: string;
  width?: string | number;
  height?: string | number;
}

export function Skeleton({ className, width, height = "1rem" }: SkeletonProps) {
  return (
    <div
      className={cn("skeleton", className)}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-2xl border-2 border-black bg-[var(--color-surface-secondary)] shadow-[4px_4px_0px_0px_#000] p-6 space-y-4",
        className
      )}
      aria-hidden="true"
    >
      <Skeleton width="60%" height="1.25rem" />
      <Skeleton width="40%" height="2rem" />
      <div className="space-y-2">
        <Skeleton height="0.75rem" />
        <Skeleton width="80%" height="0.75rem" />
      </div>
    </div>
  );
}

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
}

export function Tooltip({ content, children, position = "top" }: TooltipProps) {
  const positionStyles = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  return (
    <div className="relative inline-flex group">
      {children}
      <div
        className={cn(
          "absolute z-50 px-3 py-1.5 text-xs font-bold rounded-lg pointer-events-none",
          "bg-[#171e19] text-[#ffe17c] border-2 border-black shadow-[3px_3px_0px_0px_#000]",
          "opacity-0 group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap",
          positionStyles[position]
        )}
        role="tooltip"
      >
        {content}
      </div>
    </div>
  );
}

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: "sm" | "md";
}

export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
  size = "md",
}: SwitchProps) {
  const sizeStyles = {
    sm: { track: "w-10 h-5", thumb: "w-3.5 h-3.5", translate: "translate-x-5" },
    md: { track: "w-12 h-6", thumb: "w-4 h-4", translate: "translate-x-6" },
  };

  const s = sizeStyles[size];

  return (
    <label
      className={cn(
        "inline-flex items-center gap-3 cursor-pointer shrink-0",
        disabled && "opacity-50 cursor-not-allowed"
      )}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          "relative rounded-full border-2 border-black transition-colors duration-150 shadow-[2px_2px_0px_0px_#000]",
          s.track,
          checked ? "bg-[#ffe17c]" : "bg-[#f4f4f5]"
        )}
      >
        <span
          className={cn(
            "absolute top-1/2 -translate-y-1/2 left-0.5 rounded-full bg-black transition-transform duration-150",
            s.thumb,
            checked ? s.translate : "translate-x-0"
          )}
        />
      </button>
      {label && (
        <span className="text-sm font-bold text-[var(--color-text-primary)]">
          {label}
        </span>
      )}
    </label>
  );
}
