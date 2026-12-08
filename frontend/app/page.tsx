"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  HardDrive,
  ArrowRight,
  Zap,
  Check,
  X,
  ShieldAlert,
  Layers,
  BarChart3,
  Brain,
  TrendingUp,
  Wallet,
  Apple,
  CalendarDays,
  Star,
  Activity,
  Terminal,
  Mic,
  Calendar,
} from "lucide-react";
import { cn, fmtNum } from "@/lib/utils";

interface DashboardData {
  cronCount: number;
  cronOk: number;
  dbTables: number;
  dbRows: number;
  systemStatus: {
    cron: boolean;
    db: boolean;
  };
  loading: boolean;
}

const INITIAL: DashboardData = {
  cronCount: 0,
  cronOk: 0,
  dbTables: 0,
  dbRows: 0,
  systemStatus: { cron: false, db: false },
  loading: true,
};

const MARQUEE_ITEMS = [
  "NASDAQ BEAR ROOM",
  "Q⁴ QUANT WORKBENCH",
  "FRED MACRO MONITOR",
  "OPTIONS IV / HV",
  "AI ASSET ANALYZER",
  "SMART OCR FINANCE",
  "NUTRISNAP TRACKER",
  "CANTONESE STT GPU",
  "ROSTER SOLVER",
];

const FEATURE_MODULES = [
  {
    title: "納指熊市戰情室",
    href: "/nasdaq-bear",
    tag: "LIVE",
    desc: "1990–2026 ≥-20% 熊市實證、即時 Yahoo 行情四維脫離判定、資金分批模擬與開收市 SOP。",
    icon: ShieldAlert,
  },
  {
    title: "Q⁴ 量化回測台",
    href: "/qqq-workbench",
    tag: "Q4",
    desc: "QQQ×QQQI vs QQQM×TQQQ 7日期權回測、五大標的定投預測與 11 年每日月供指標檢測器。",
    icon: Layers,
  },
  {
    title: "FRED 宏觀監控",
    href: "/market-monitor",
    tag: "FRED",
    desc: "即時追蹤美債殖利率曲線、30 年房貸利率、企業債利差、CPI 通膨與宏觀風險分數。",
    icon: BarChart3,
  },
  {
    title: "AI 資產分析",
    href: "/ai-analysis",
    tag: "LLM",
    desc: "由大型語言模型驅動的美股深度研報、結構化財報重點與跨板塊聯動分析。",
    icon: Brain,
  },
  {
    title: "量化策略評分",
    href: "/quant-analysis",
    tag: "QUANT",
    desc: "多因子規則引擎、技術指標共振評分與高勝率機會雷達掃描。",
    icon: TrendingUp,
  },
  {
    title: "期權波動率室",
    href: "/options-volatility",
    tag: "IV/HV",
    desc: "監控隱含波動率 IV、歷史波動率 HV、Put/Call Ratio 與賣方收租視窗。",
    icon: Activity,
  },
  {
    title: "AI 智慧理財",
    href: "/finance",
    tag: "OCR",
    desc: "銀行月結單自動 OCR 解析、收支分類、多維圖表與現金流月報。",
    icon: Wallet,
  },
  {
    title: "NutriSnap 營養",
    href: "/nutrition",
    tag: "MOBILE",
    desc: "AI 拍照辨識熱量與三大營養素、雙環熱量預算、飲水與運動消耗紀錄。",
    icon: Apple,
  },
  {
    title: "智能排更系統",
    href: "/roster",
    tag: "SOLVER",
    desc: "自動化班表最佳化求解、假期與人手限制管理、一鍵匯出排更月曆。",
    icon: CalendarDays,
  },
];

const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "盤前宏觀與 FRED 掃描",
    desc: "先看美債 10Y、VIX 與宏觀風險矩陣，確認資金流動性與當日市場環境。",
    ringCls: "border-[#b7c6c2] text-[#b7c6c2]",
  },
  {
    num: "02",
    title: "納指熊市 & Q⁴ 量化判定",
    desc: "自動同步即時報價與 RSI/MA20/200DMA，精準輸出今日月供倍數或分批抄底比例。",
    ringCls: "border-[#ffe17c] text-[#ffe17c]",
  },
  {
    num: "03",
    title: "收市 SOP 與 AI 紀律覆盤",
    desc: "逐項勾選開收市檢核清單、一鍵匯出 Markdown 交易日誌，徹底消除情緒化追高殺低。",
    ringCls: "border-white text-white",
  },
];

const PERSONAS = [
  {
    badge: "長線定投派",
    title: "QQQ / QQQM 紀律複利者",
    desc: "利用 11 年實盤驗證的 1–5 日黃金窗口與 5 因子評分器，將每次月供買在相對低位，輕鬆跑贏無腦扣款。",
    cta: "打開 Q⁴ 月供檢測器",
    href: "/qqq-workbench",
    cardCls: "bg-[#b7c6c2] text-black shadow-[4px_4px_0px_0px_#000]",
    btnCls: "bg-black text-white",
  },
  {
    badge: "熊市抄底量化派",
    title: "三維共振高勝率獵手",
    desc: "鎖定納指 ≥-20% 歷史熊市區間，結合 FTD 追隨日、VIX 極值回落與廣度推力，以 25/25/50% 金字塔分批出手。",
    cta: "進入納指熊市戰情室",
    href: "/nasdaq-bear",
    cardCls: "bg-[#ffe17c] text-black shadow-[8px_8px_0px_0px_#000]",
    btnCls: "bg-black text-[#ffe17c]",
  },
  {
    badge: "全能效率控",
    title: "AI 投研 × 財務 × 健康",
    desc: "從本地 GPU 廣東話語音轉文字、銀行月結單 OCR 記帳到拍照營養追蹤，所有個人數據 100% 本地私密掌控。",
    cta: "探索 AI 與生活工具",
    href: "/finance",
    cardCls: "bg-[#272727] text-white shadow-[4px_4px_0px_0px_#000]",
    btnCls: "bg-[#ffe17c] text-black",
  },
];

const HIGHLIGHTS = [
  {
    quote:
      "以前每月扣款總在猶豫要不要等回調，現在直接看 Q⁴ 的 5 因子評分與 200 日線狀態，系統直接告訴我買 1× 還是 2×，紀律感拉滿。",
    author: "Q⁴ 實盤月供引擎",
    role: "11 年 131 個月回測驗證",
  },
  {
    quote:
      "伺服器端直連 Yahoo Finance 與 FRED，完全沒有 CORS 報錯，手機打開 dashboard.lemonffing.com 一秒就能看到最新的回撤與脫離熊市進度。",
    author: "全棧即時行情管線",
    role: "Next.js 伺服器端快取直連",
  },
  {
    quote:
      "把熊市抄底 SOP、富途碎股 $0 佣金計算、7 日週期權模擬全部濃縮在一個地方，不再需要開十個分頁和 Excel 慢慢算。",
    author: "一體化量化戰情室",
    role: "9 大自研模組無縫整合",
  },
];

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>(INITIAL);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const next: DashboardData = { ...INITIAL, loading: true };
      const status = { cron: false, db: false };

      try {
        const cronRes = await fetch("/api/cron?action=list");
        const cronData = await cronRes.json();
        if (!cancelled && cronData.ok && cronData.jobs) {
          next.cronCount = cronData.jobs.length;
          next.cronOk = cronData.jobs.filter(
            (j: { status: string }) => j.status === "active"
          ).length;
          status.cron = true;
        }
      } catch {
        /* ignore */
      }

      try {
        const dbRes = await fetch("/api/db");
        const dbData = await dbRes.json();
        if (!cancelled && dbData.rows) {
          let totalRows = 0;
          for (const r of dbData.rows) {
            totalRows += r.rows || r.n || 0;
          }
          next.dbTables = dbData.rows.length;
          next.dbRows = totalRows;
          status.db = true;
        }
      } catch {
        /* ignore */
      }

      if (!cancelled) {
        next.systemStatus = status;
        next.loading = false;
        setData(next);
      }
    }

    load();
    const interval = setInterval(load, 60000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  const { cronCount, cronOk, dbTables, dbRows, systemStatus } = data;
  const healthy = systemStatus.cron && systemStatus.db;

  return (
    <div className="w-full">
      {/* ==================== 1. HERO SECTION (#ffe17c + Radial Dots) ==================== */}
      <section className="neo-dots-yellow border-b-2 border-black text-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left Column */}
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white border-2 border-black px-3.5 py-1.5 text-xs font-extrabold text-black shadow-[3px_3px_0px_0px_#000]">
                <Zap size={14} className="fill-[#ffe17c]" />
                <span>NEW: Q⁴ 量化回測台 &amp; 納指熊市戰情室 2.0</span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl xl:text-7xl font-extrabold tracking-tighter leading-[0.98] text-black">
                COMMAND YOUR{" "}
                <span className="neo-stroke-text">QUANT</span>{" "}
                WEALTH.
              </h1>

              <p className="text-sm sm:text-base font-medium text-black/85 max-w-xl leading-relaxed">
                Lemon&apos;s AI Agent — 結合即時美股量化回測、納指熊市抄底 SOP、FRED 宏觀儀表板與本地 AI 研報的個人級硬核中樞。零廢話、高對比、手機隨時掌控。
              </p>

              {/* CTA Group */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                <Link
                  href="/qqq-workbench"
                  className="neo-btn-hero inline-flex items-center justify-center gap-2 px-7 py-3.5 text-sm sm:text-base font-extrabold min-h-[52px]"
                >
                  <span>啟動 Q⁴ 量化回測台</span>
                  <ArrowRight size={18} strokeWidth={2.5} />
                </Link>

                <Link
                  href="/nasdaq-bear"
                  className="neo-btn bg-white text-black inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm sm:text-base font-extrabold min-h-[52px]"
                >
                  <ShieldAlert size={18} strokeWidth={2.5} />
                  <span>納指熊市戰情室</span>
                </Link>
              </div>
            </div>

            {/* Right Column: Authentic Neo-Brutalist Browser Mockup (12px Hard Shadow) */}
            <div className="lg:col-span-6">
              <div className="bg-white border-2 border-black rounded-2xl shadow-[12px_12px_0px_0px_#000] overflow-hidden">
                {/* Black Browser Header Bar with Traffic Lights */}
                <div className="bg-black px-4 py-3 flex items-center justify-between border-b-2 border-black">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#ff5f57] border border-black" />
                    <span className="w-3 h-3 rounded-full bg-[#febc2e] border border-black" />
                    <span className="w-3 h-3 rounded-full bg-[#28c840] border border-black" />
                  </div>
                  <span className="font-mono text-[11px] font-bold text-[#b7c6c2] truncate">
                    dashboard.lemonffing.com
                  </span>
                  <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-[#ffe17c] text-black">
                    {healthy ? "LIVE" : "READY"}
                  </span>
                </div>

                {/* Browser Content Area: Sage & Charcoal Internal Panels */}
                <div className="p-4 sm:p-5 space-y-4 bg-white text-black">
                  <div className="grid grid-cols-2 gap-3 tabular-nums">
                    <Link
                      href="/schedule"
                      className="rounded-xl bg-[#b7c6c2] border-2 border-black p-3.5 shadow-[4px_4px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] transition-all"
                    >
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-black">
                        <span>ACTIVE CRON</span>
                        <Clock size={14} strokeWidth={2.5} />
                      </div>
                      <div className="font-display text-2xl sm:text-3xl font-extrabold text-black mt-1.5">
                        {data.loading ? "…" : `${cronOk}/${cronCount}`}
                      </div>
                      <div className="text-[11px] font-bold text-black/75 mt-0.5">
                        自動化排程監控
                      </div>
                    </Link>

                    <Link
                      href="/data"
                      className="rounded-xl bg-[#171e19] text-white border-2 border-black p-3.5 shadow-[4px_4px_0px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[2px_2px_0px_0px_#000] transition-all"
                    >
                      <div className="flex items-center justify-between text-[11px] font-extrabold text-[#ffe17c]">
                        <span>DB RECORDS</span>
                        <HardDrive size={14} strokeWidth={2.5} />
                      </div>
                      <div className="font-display text-2xl sm:text-3xl font-extrabold text-white mt-1.5">
                        {data.loading ? "…" : fmtNum(dbRows, 0)}
                      </div>
                      <div className="text-[11px] font-bold text-[#b7c6c2] mt-0.5">
                        {dbTables} 張資料表運行中
                      </div>
                    </Link>
                  </div>

                  {/* Geometric Revenue / Quant Signal Bar Panel */}
                  <div className="rounded-xl bg-[#f4f4f5] border-2 border-black p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-extrabold uppercase tracking-wider text-black">
                        QUANT ENGINE PULSE · 1990–2026
                      </span>
                      <span className="font-mono text-[11px] font-bold bg-[#ffe17c] border-2 border-black px-2 py-0.5 rounded-md">
                        +90% WIN RATE
                      </span>
                    </div>

                    <div className="grid grid-cols-7 items-end gap-2 h-24 pt-2">
                      {[42, 68, 54, 82, 64, 92, 100].map((h, i) => (
                        <div key={i} className="flex flex-col items-center gap-1 h-full justify-end">
                          <div
                            className={cn(
                              "w-full rounded-t-md border-2 border-black transition-all",
                              i === 6
                                ? "bg-[#ffe17c]"
                                : i % 2 === 0
                                  ? "bg-[#171e19]"
                                  : "bg-[#b7c6c2]"
                            )}
                            style={{ height: `${h}%` }}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t-2 border-black/15 text-[11px] font-mono font-bold text-black/80">
                      <span>IXIC · QQQ · QQQI · TQQQ</span>
                      <span>ZERO CORS · LOCAL FIRST</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 2. SOCIAL PROOF / ENGINE MARQUEE (#171e19) ==================== */}
      <section className="bg-[#171e19] border-b-2 border-black py-4 overflow-hidden select-none">
        <div className="neo-marquee-track flex items-center gap-10">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-10 shrink-0 font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#b7c6c2]/55"
            >
              <span>{item}</span>
              <span className="w-2.5 h-2.5 bg-[#ffe17c] border border-black inline-block rotate-45" />
            </div>
          ))}
        </div>
      </section>

      {/* ==================== 3. PROBLEM VS SOLUTION (White Section) ==================== */}
      <section className="bg-white text-black py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="max-w-2xl space-y-2">
            <span className="inline-block rounded-full bg-[#b7c6c2] border-2 border-black px-3 py-1 text-xs font-extrabold uppercase">
              WHY THIS HUB
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tighter text-black">
              告別凌亂試算表，把策略紀律變成系統本能
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Card A: Problem */}
            <div className="rounded-3xl bg-[#f4f4f5] border-2 border-dashed border-zinc-400 p-6 sm:p-8 opacity-80 space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-zinc-600">
                  THE OLD WAY
                </span>
                <span className="rounded-full bg-white border-2 border-zinc-400 px-3 py-0.5 text-xs font-bold text-zinc-600">
                  分散且情緒化
                </span>
              </div>
              <h3 className="font-display text-2xl font-extrabold text-black">
                傳統多開網頁與憑感覺抄底
              </h3>
              <ul className="space-y-3 text-sm font-bold text-zinc-700">
                {[
                  "看行情開 Yahoo、查廣度開財經網站、算倉位切回 Excel",
                  "大跌時恐慌不敢買，漲高時 FOMO 一口氣追進",
                  "忽略富途佣金、30% 美股預扣稅與 7 日期權磨損",
                  "手機版表格溢出難操作，盤中根本無法快速確認 SOP",
                ].map((txt) => (
                  <li key={txt} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-zinc-300 border-2 border-zinc-500 text-zinc-800">
                      <X size={14} strokeWidth={3} />
                    </span>
                    <span>{txt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Card B: Solution */}
            <div className="rounded-3xl bg-[#ffe17c] border-2 border-black p-6 sm:p-8 shadow-[8px_8px_0px_0px_#000] space-y-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-black">
                  THE LEMON&apos;S AI WAY
                </span>
                <span className="rounded-full bg-black text-[#ffe17c] border-2 border-black px-3 py-0.5 text-xs font-bold">
                  高勝率量化紀律
                </span>
              </div>
              <h3 className="font-display text-2xl font-extrabold text-black">
                一站式伺服器直連量化工作台
              </h3>
              <ul className="space-y-3 text-sm font-bold text-black">
                {[
                  "伺服器端即時抓取 IXIC / QQQ / QQQI / QQQM / TQQQ / VIX",
                  "自動判定 1–3 級抄底信號與 5 因子月供評分（0–100 分）",
                  "精確計入富途碎股 $0、整股 $1.99、7 日期權與 30% 預扣稅",
                  "全站 Mobile-First 卡片與大面積觸控鍵，手機單手操作順暢",
                ].map((txt) => (
                  <li key={txt} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-black border-2 border-black text-[#ffe17c]">
                      <Check size={14} strokeWidth={3} />
                    </span>
                    <span>{txt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== 4. FEATURE BENTO GRID (#ffe17c + border-y-2) ==================== */}
      <section className="neo-dots-yellow border-y-2 border-black text-black py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <span className="inline-block rounded-full bg-white border-2 border-black px-3 py-1 text-xs font-extrabold uppercase shadow-[2px_2px_0px_0px_#000]">
                ALL MODULES
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tighter text-black">
                九大核心功能模組，一鍵直達
              </h2>
            </div>
            <Link
              href="/data"
              className="neo-btn bg-white text-black px-4 py-2 text-xs font-extrabold inline-flex items-center gap-1.5 self-start sm:self-auto"
            >
              <HardDrive size={14} />
              <span>檢視資料庫 ({dbTables} 表)</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURE_MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.href}
                  href={mod.href}
                  className="group bg-white border-2 border-black rounded-2xl p-5 sm:p-6 shadow-[4px_4px_0px_0px_#000] hover:translate-x-[3px] hover:translate-y-[3px] hover:shadow-[1px_1px_0px_0px_#000] transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      {/* 14x14 / 16x16 Icon Box: Sage #b7c6c2 -> Yellow #ffe17c on hover */}
                      <div className="w-14 h-14 rounded-xl border-2 border-black bg-[#b7c6c2] group-hover:bg-[#ffe17c] transition-colors flex items-center justify-center text-black shadow-[3px_3px_0px_0px_#000]">
                        <Icon size={26} strokeWidth={2.25} />
                      </div>
                      <span className="font-mono text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-[#171e19] text-[#ffe17c] border-2 border-black">
                        {mod.tag}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-2xl font-extrabold tracking-tight text-black">
                        {mod.title}
                      </h3>
                      <p className="text-xs sm:text-sm font-medium text-black/75 mt-1.5 leading-relaxed">
                        {mod.desc}
                      </p>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-black pt-2 border-t-2 border-black/10 group-hover:gap-2.5 transition-all">
                    <span>開啟模組</span>
                    <ArrowRight size={14} strokeWidth={2.5} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== 5. HOW IT WORKS (#171e19 Charcoal Flow) ==================== */}
      <section className="bg-[#171e19] text-white border-b-2 border-black py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block rounded-full bg-[#ffe17c] text-black border-2 border-black px-3.5 py-1 text-xs font-extrabold uppercase">
              DAILY WORKFLOW
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tighter text-white">
              三步驟建立機械化交易紀律
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Dark Gray #272727 Connecting Line on Desktop */}
            <div
              className="hidden md:block absolute top-11 left-[16%] right-[16%] h-1 bg-[#272727] z-0"
              aria-hidden="true"
            />

            {WORKFLOW_STEPS.map((st) => (
              <div
                key={st.num}
                className="relative z-10 flex flex-col items-center text-center space-y-4"
              >
                <div
                  className={cn(
                    "w-22 h-22 sm:w-24 sm:h-24 rounded-full bg-[#171e19] border-4 flex items-center justify-center font-display text-3xl font-extrabold shadow-[4px_4px_0px_0px_#000]",
                    st.ringCls
                  )}
                >
                  {st.num}
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-extrabold text-white">
                  {st.title}
                </h3>
                <p className="text-xs sm:text-sm font-medium text-[#b7c6c2] max-w-xs leading-relaxed">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 6. USE CASE PERSONAS (White 3-Col Bento) ==================== */}
      <section className="bg-white text-black py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2">
            <span className="inline-block rounded-full bg-[#ffe17c] border-2 border-black px-3 py-1 text-xs font-extrabold uppercase">
              BUILT FOR EVERY STYLE
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tighter text-black">
              為不同投資與工作場景量身打造
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PERSONAS.map((p) => (
              <div
                key={p.badge}
                className={cn(
                  "rounded-2xl border-2 border-black p-6 flex flex-col justify-between gap-6",
                  p.cardCls
                )}
              >
                <div className="space-y-4">
                  <span className="inline-block rounded-full bg-white text-black border-2 border-black px-3 py-1 text-xs font-extrabold shadow-[2px_2px_0px_0px_#000]">
                    {p.badge}
                  </span>
                  <h3 className="font-display text-2xl font-extrabold tracking-tight">
                    {p.title}
                  </h3>
                  <p className="text-sm font-medium opacity-85 leading-relaxed">
                    {p.desc}
                  </p>
                </div>

                <Link
                  href={p.href}
                  className={cn(
                    "neo-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-extrabold min-h-[44px]",
                    p.btnCls
                  )}
                >
                  <span>{p.cta}</span>
                  <ArrowRight size={14} strokeWidth={2.5} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 7. HIGHLIGHTS / TESTIMONIALS (#b7c6c2 Sage + Asymmetric Cards) ==================== */}
      <section className="bg-[#b7c6c2] border-y-2 border-black text-black py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-block rounded-full bg-white border-2 border-black px-3.5 py-1 text-xs font-extrabold uppercase shadow-[2px_2px_0px_0px_#000]">
              SYSTEM HIGHLIGHTS
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tighter text-black">
              實戰派的硬核設計細節
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HIGHLIGHTS.map((h) => (
              <div
                key={h.author}
                className="bg-white border-2 border-black neo-asymmetric p-6 shadow-[4px_4px_0px_0px_#000] flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1" aria-label="5 stars">
                    {[0, 1, 2, 3, 4].map((s) => (
                      <Star
                        key={s}
                        size={16}
                        className="fill-[#ffbc2e] text-black"
                        strokeWidth={2}
                      />
                    ))}
                  </div>
                  <p className="text-sm font-medium text-black leading-relaxed">
                    「{h.quote}」
                  </p>
                </div>

                <div className="pt-3 border-t-2 border-black/15">
                  <div className="font-display text-base font-extrabold text-black">
                    {h.author}
                  </div>
                  <div className="font-mono text-[11px] font-bold text-black/65">
                    {h.role}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== 8. FINAL CTA (#ffe17c) & FOOTER (#171e19) ==================== */}
      <section className="neo-dots-yellow border-b-2 border-black text-black py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <h2 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tighter text-black leading-tight">
            準備好執行今天的量化 SOP 了嗎？
          </h2>
          <p className="text-sm sm:text-base font-bold text-black/80 max-w-xl mx-auto">
            即時報價已就緒，立即切換至納指熊市戰情室或 Q⁴ 量化回測工作台。
          </p>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-4">
            <Link
              href="/nasdaq-bear"
              className="neo-btn-hero inline-flex items-center justify-center gap-2 px-8 py-4 text-sm sm:text-base font-extrabold min-h-[52px]"
            >
              <span>開啟納指熊市戰情室</span>
              <ArrowRight size={18} strokeWidth={2.5} />
            </Link>
            <Link
              href="/qqq-workbench"
              className="neo-btn bg-white text-black inline-flex items-center justify-center gap-2 px-7 py-4 text-sm sm:text-base font-extrabold min-h-[52px]"
            >
              <span>進入 Q⁴ 量化回測台</span>
            </Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#171e19] text-white py-10 sm:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-lg bg-[#ffe17c] border-2 border-black flex items-center justify-center">
                  <Zap size={20} className="text-black fill-black" />
                </div>
                <span className="font-display text-xl font-extrabold tracking-tighter text-white">
                  LEMON&apos;S AI
                </span>
              </div>
              <p className="text-xs text-[#b7c6c2] leading-relaxed">
                Local-First 個人量化投資、宏觀監控與 AI 效率中樞。
              </p>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-display text-sm font-extrabold uppercase text-[#ffe17c]">
                量化戰情
              </h4>
              <ul className="space-y-1.5 text-xs font-medium text-[#b7c6c2]">
                <li><Link href="/nasdaq-bear" className="hover:text-[#ffe17c]">納指熊市戰情室</Link></li>
                <li><Link href="/qqq-workbench" className="hover:text-[#ffe17c]">Q⁴ 量化回測台</Link></li>
                <li><Link href="/market-monitor" className="hover:text-[#ffe17c]">FRED Market Monitor</Link></li>
                <li><Link href="/options-volatility" className="hover:text-[#ffe17c]">Options &amp; Volatility</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <h4 className="font-display text-sm font-extrabold uppercase text-[#ffe17c]">
                AI 與生活工具
              </h4>
              <ul className="space-y-1.5 text-xs font-medium text-[#b7c6c2]">
                <li><Link href="/ai-analysis" className="hover:text-[#ffe17c]">AI 資產分析</Link></li>
                <li><Link href="/finance" className="hover:text-[#ffe17c]">AI 智慧理財</Link></li>
                <li><Link href="/nutrition" className="hover:text-[#ffe17c]">NutriSnap 營養</Link></li>
                <li><Link href="/roster" className="hover:text-[#ffe17c]">智能排更系統</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-display text-sm font-extrabold uppercase text-[#ffe17c]">
                快捷入口
              </h4>
              <div className="flex items-center gap-2.5">
                {[
                  { href: "/nasdaq-bear", icon: ShieldAlert, label: "熊市戰情" },
                  { href: "/qqq-workbench", icon: Layers, label: "Q4回測" },
                  { href: "/transcribe", icon: Mic, label: "語音轉文字" },
                  { href: "/macro-impact", icon: Calendar, label: "宏觀矩陣" },
                ].map((s) => {
                  const Icon = s.icon;
                  return (
                    <Link
                      key={s.href}
                      href={s.href}
                      title={s.label}
                      aria-label={s.label}
                      className="w-10 h-10 rounded-lg bg-[#272727] border-2 border-[#b7c6c2]/40 text-white flex items-center justify-center hover:bg-[#ffe17c] hover:text-black hover:border-black transition-all"
                    >
                      <Icon size={18} strokeWidth={2.25} />
                    </Link>
                  );
                })}
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#b7c6c2]/75">
                <Terminal size={12} />
                <span>dashboard.lemonffing.com</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
