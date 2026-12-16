"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Clock,
  ChevronLeft,
  ChevronRight,
  Settings,
  Sun,
  Moon,
  Zap,
  TrendingUp,
  Calendar,
  HardDrive,
  X,
  ShieldCheck,
  Brain,
  Wallet,
  Mic,
  CalendarDays,
  BarChart3,
  Apple,
  ShieldAlert,
  Layers,
  FolderLock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  badge?: string;
  adminOnly?: boolean;
}

const mainNav: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "納指熊市戰情室", href: "/nasdaq-bear", icon: ShieldAlert, badge: "LIVE" },
  { label: "Q⁴ 量化回測台", href: "/qqq-workbench", icon: Layers, badge: "Q4" },
  { label: "Market Monitor", href: "/market-monitor", icon: BarChart3, badge: "FRED" },
  { label: "AI 資產分析", href: "/ai-analysis", icon: Brain, badge: "LLM" },
  { label: "AI 智慧理財", href: "/finance", icon: Wallet },
  { label: "Nutrition", href: "/nutrition", icon: Apple },
  { label: "語音轉文字", href: "/transcribe", icon: Mic, badge: "STT" },
  { label: "智能排更", href: "/roster", icon: CalendarDays },
  { label: "Schedule & Automation", href: "/schedule", icon: Clock },
  { label: "Database Explorer", href: "/data", icon: HardDrive, badge: "DB" },
  { label: "共享資料夾", href: "/share", icon: FolderLock, badge: "ADMIN", adminOnly: true },
];

const bottomNav: NavItem[] = [
  { label: "Admin — Reset Password", href: "/admin/reset-password", icon: ShieldCheck },
  { label: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  mobileOpen: boolean;
  onMobileClose: () => void;
}

function SidebarInner({
  collapsed,
  setCollapsed,
  onMobileClose,
  isMobile,
}: {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  onMobileClose: () => void;
  isMobile?: boolean;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setIsAdmin(!!d.isAdmin))
      .catch(() => {});
  }, []);

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 z-40 h-dvh flex flex-col",
        "border-r-2 border-black",
        "bg-[var(--color-surface)]",
        "transition-[width] duration-200 ease-out-expo",
        collapsed && !isMobile ? "w-[72px]" : "w-[260px]",
        isMobile && "w-[min(290px,86vw)] shadow-[8px_0px_0px_0px_#000] animate-[slide-from-left_0.25s_var(--ease-out-expo)]"
      )}
    >
      {/* Brand Header — Neo-Brutalist Yellow #ffe17c with 10x10 Black Bolt Square */}
      <div
        className={cn(
          "flex items-center h-16 sm:h-20 px-4 border-b-2 border-black bg-[#ffe17c] text-black shrink-0",
          collapsed && !isMobile ? "justify-center px-2" : "gap-3"
        )}
      >
        <Link
          href="/"
          className="flex items-center gap-3 min-w-0 group"
          onClick={isMobile ? onMobileClose : undefined}
        >
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-black border-2 border-black shrink-0 shadow-[2px_2px_0px_0px_#000] group-hover:translate-x-[2px] group-hover:translate-y-[2px] group-hover:shadow-none transition-all">
            <Zap size={20} className="text-[#ffe17c] fill-[#ffe17c]" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="min-w-0">
              <span className="block font-display text-xl font-extrabold tracking-tighter text-black leading-none truncate">
                LEMON&apos;S AI
              </span>
              <span className="block font-mono text-[10px] font-bold uppercase tracking-wider text-black/75 mt-0.5">
                QUANT · LAB
              </span>
            </div>
          )}
        </Link>

        {isMobile && (
          <button
            type="button"
            onClick={onMobileClose}
            className="ml-auto p-2 rounded-lg bg-white text-black border-2 border-black shadow-[2px_2px_0px_0px_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none touch-target flex items-center justify-center"
            aria-label="Close menu"
          >
            <X size={18} strokeWidth={2.5} />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-3 space-y-1.5 overflow-y-auto scrollbar-none overscroll-contain">
        {mainNav.filter((item) => !item.adminOnly || isAdmin).map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold min-h-[44px]",
                "border-2 transition-all duration-150",
                isActive
                  ? "bg-[#ffe17c] text-black border-black shadow-[4px_4px_0px_0px_#000]"
                  : "border-transparent text-[var(--color-text-secondary)] hover:border-black hover:bg-[#b7c6c2] hover:text-black",
                collapsed && !isMobile && "justify-center px-0"
              )}
              title={collapsed && !isMobile ? item.label : undefined}
            >
              <item.icon
                size={18}
                strokeWidth={2.25}
                className="shrink-0"
              />
              {(!collapsed || isMobile) && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <span
                      className={cn(
                        "px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-md border-2 border-black shrink-0",
                        isActive
                          ? "bg-black text-[#ffe17c]"
                          : "bg-white text-black"
                      )}
                    >
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Controls */}
      <div className="px-3 py-3 border-t-2 border-black bg-[var(--color-surface-elevated)] space-y-1.5 shrink-0">
        {bottomNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold min-h-[40px]",
              "border-2 border-transparent hover:border-black hover:bg-white hover:text-black transition-all",
              "text-[var(--color-text-secondary)]",
              collapsed && !isMobile && "justify-center px-0"
            )}
            title={collapsed && !isMobile ? item.label : undefined}
          >
            <item.icon size={17} strokeWidth={2.25} className="shrink-0" />
            {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
          </Link>
        ))}

        <button
          type="button"
          onClick={toggleTheme}
          className={cn(
            "flex items-center gap-3 w-full px-3 py-2 rounded-xl text-xs font-bold min-h-[42px]",
            "border-2 border-black bg-[#171e19] text-[#ffe17c] shadow-[3px_3px_0px_0px_#000]",
            "hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none transition-all",
            collapsed && !isMobile && "justify-center px-0"
          )}
          aria-label={theme === "dark" ? "Switch to Lumina Yellow mode" : "Switch to Charcoal Dark mode"}
        >
          {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          {(!collapsed || isMobile) && (
            <span>{theme === "dark" ? "Lumina 亮黃模式" : "Charcoal 炭黑模式"}</span>
          )}
        </button>

        {!isMobile && (
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              "flex items-center gap-3 w-full px-3 py-2 rounded-xl text-xs font-bold min-h-[38px]",
              "border-2 border-transparent hover:border-black hover:bg-white hover:text-black transition-all",
              "text-[var(--color-text-muted)]",
              collapsed && "justify-center px-0"
            )}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
            {!collapsed && <span>收合側欄</span>}
          </button>
        )}
      </div>
    </aside>
  );
}

export function Sidebar({ mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    onMobileClose();
  }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <>
      <div className="max-md:hidden">
        <SidebarInner
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          onMobileClose={onMobileClose}
        />
      </div>

      {mobileOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 z-30 bg-black/65 animate-[fadeIn_150ms_ease]"
            onClick={onMobileClose}
            aria-hidden="true"
          />
          <div className="md:hidden">
            <SidebarInner
              collapsed={false}
              setCollapsed={setCollapsed}
              onMobileClose={onMobileClose}
              isMobile
            />
          </div>
        </>
      )}
    </>
  );
}
