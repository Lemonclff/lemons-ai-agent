"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronRight,
  LogOut,
  Menu,
  Sun,
  Moon,
  UserCircle,
  Crown,
  Zap,
  ArrowUpRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/ThemeProvider";
import { useEffect, useState } from "react";

const ROUTE_LABELS: Record<string, string> = {
  "nasdaq-bear": "納指熊市戰情室",
  "qqq-workbench": "Q⁴ 量化回測台",
  "market-monitor": "Market Monitor",
  "ai-analysis": "AI 資產分析",
  "quant-analysis": "Quant Analysis",
  "options-volatility": "Options & IV",
  "macro-impact": "Macro Matrix",
  finance: "AI 智慧理財",
  transcribe: "語音轉文字",
  roster: "智能排更",
};

const QUICK_LINKS = [
  { label: "熊市戰情", href: "/nasdaq-bear" },
  { label: "Q⁴ 回測", href: "/qqq-workbench" },
  { label: "Market", href: "/market-monitor" },
  { label: "AI 分析", href: "/ai-analysis" },
];

function getBreadcrumbs(pathname: string): { label: string; href?: string }[] {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return [{ label: "Dashboard" }];
  return [
    { label: "Home", href: "/" },
    ...segments.map((seg, i) => ({
      label:
        ROUTE_LABELS[seg] ??
        seg
          .split("-")
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(" "),
      href:
        i < segments.length - 1
          ? `/${segments.slice(0, i + 1).join("/")}`
          : undefined,
    })),
  ];
}

interface NavbarProps {
  onMenuClick?: () => void;
}

export function Navbar({ onMenuClick }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const breadcrumbs = getBreadcrumbs(pathname);
  const [user, setUser] = useState<{
    username: string;
    isAdmin: boolean;
    userId: number;
  } | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.username) setUser(d);
      })
      .catch(() => {});
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <header
      className={cn(
        "sticky top-safe z-30 flex items-center justify-between h-16 sm:h-20 px-3 sm:px-5 md:px-6 gap-2",
        "bg-[#ffe17c] text-black border-b-2 border-black"
      )}
    >
      {/* Left: Mobile Menu + Brand/Breadcrumbs */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <button
          type="button"
          onClick={onMenuClick}
          className="md:hidden flex items-center justify-center w-10 h-10 rounded-lg bg-white text-black border-2 border-black shadow-[3px_3px_0px_0px_#000] active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all shrink-0"
          aria-label="Open menu"
        >
          <Menu size={20} strokeWidth={2.5} />
        </button>

        {/* Mobile Brand Bolt Icon */}
        <Link
          href="/"
          className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg bg-black border-2 border-black shrink-0"
          aria-label="Lemon's AI Home"
        >
          <Zap size={17} className="text-[#ffe17c] fill-[#ffe17c]" />
        </Link>

        <nav
          className="flex items-center gap-1 text-sm overflow-x-auto scrollbar-none whitespace-nowrap min-w-0"
          aria-label="Breadcrumb"
        >
          {breadcrumbs.map((crumb, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && (
                <ChevronRight
                  size={15}
                  strokeWidth={2.5}
                  className="text-black/60 shrink-0"
                />
              )}
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="font-bold text-black/70 hover:text-black transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-display text-base sm:text-lg font-extrabold tracking-tight text-black truncate max-w-[155px] sm:max-w-[260px] md:max-w-none">
                  {crumb.label}
                </span>
              )}
            </span>
          ))}
        </nav>
      </div>

      {/* Center: Desktop Quick Horizontal Links (Bold Satoshi) */}
      <nav
        className="hidden xl:flex items-center gap-1.5"
        aria-label="Quick links"
      >
        {QUICK_LINKS.map((item) => {
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold border-2 transition-all",
                active
                  ? "bg-black text-[#ffe17c] border-black shadow-[2px_2px_0px_0px_#000]"
                  : "border-transparent text-black hover:border-black hover:bg-white"
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Right: Neo-Brutalist Actions */}
      <div className="flex items-center gap-2 shrink-0">
        {/* Desktop Primary CTA Button */}
        <Link
          href="/qqq-workbench"
          className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black text-white border-2 border-black text-xs font-bold shadow-[4px_4px_0px_0px_#000] hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none transition-all min-h-[40px]"
        >
          <span>Q⁴ 回測台</span>
          <ArrowUpRight size={14} strokeWidth={2.5} />
        </Link>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-white text-black border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none transition-all"
          aria-label={
            theme === "dark" ? "切換至 Lumina 亮黃模式" : "切換至 Charcoal 炭黑模式"
          }
          title={theme === "dark" ? "Lumina 亮黃模式" : "Charcoal 炭黑模式"}
        >
          {theme === "dark" ? (
            <Sun size={18} strokeWidth={2.25} />
          ) : (
            <Moon size={18} strokeWidth={2.25} />
          )}
        </button>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center justify-center w-10 h-10 rounded-xl bg-white text-black border-2 border-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#171e19] hover:text-[#ffe17c] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-none transition-all"
          title="登出"
          aria-label="Logout"
        >
          <LogOut size={17} strokeWidth={2.25} />
        </button>

        {/* User Badge */}
        {user ? (
          <div className="hidden sm:flex items-center gap-2 pl-2 border-l-2 border-black">
            <div className="w-9 h-9 rounded-lg bg-[#171e19] text-[#ffe17c] border-2 border-black flex items-center justify-center font-display text-sm font-extrabold">
              {user.isAdmin ? (
                <Crown size={15} />
              ) : (
                user.username.charAt(0).toUpperCase()
              )}
            </div>
            <div className="hidden lg:block text-left leading-tight">
              <div className="text-xs font-extrabold text-black">
                {user.username}
              </div>
              {user.isAdmin && (
                <div className="text-[10px] font-mono font-bold text-black/75">
                  ADMIN
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="hidden sm:flex items-center pl-2 border-l-2 border-black">
            <div className="w-9 h-9 rounded-lg bg-white border-2 border-black flex items-center justify-center">
              <UserCircle size={18} className="text-black" />
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
