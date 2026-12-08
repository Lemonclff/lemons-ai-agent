"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  ShieldAlert,
  Layers,
  Brain,
  BarChart3,
  type LucideIcon,
} from "lucide-react";

interface BottomNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

const navItems: BottomNavItem[] = [
  { label: "Home", href: "/", icon: LayoutDashboard },
  { label: "熊市", href: "/nasdaq-bear", icon: ShieldAlert },
  { label: "Q⁴回測", href: "/qqq-workbench", icon: Layers },
  { label: "AI", href: "/ai-analysis", icon: Brain },
  { label: "Market", href: "/market-monitor", icon: BarChart3 },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#ffe17c] border-t-2 border-black"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      aria-label="Main navigation"
    >
      <div className="flex items-center justify-around h-[var(--bottom-nav-height)] max-w-lg mx-auto px-2 gap-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 flex-1 h-12 rounded-xl border-2 transition-all min-w-0",
                isActive
                  ? "bg-black text-[#ffe17c] border-black shadow-[2px_2px_0px_0px_#000] -translate-y-0.5"
                  : "bg-transparent text-black border-transparent active:bg-white active:border-black"
              )}
            >
              <Icon size={18} strokeWidth={2.4} className="shrink-0" />
              <span className="text-[10px] leading-none font-bold truncate max-w-full px-0.5">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
