"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  Database,
  RefreshCw,
  Table2,
  Terminal,
  ShieldAlert,
  Loader2,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Search,
  Download,
  Copy,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  KeyRound,
  Columns3,
  FileJson,
  Play,
  Eye,
} from "lucide-react";
import { PageContainer, PageHeader } from "@/components/ui/layout-components";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TableOverview {
  tbl: string;
  rowCount: number;
  colCount: number;
  sizePretty: string;
  sizeBytes: number;
}

interface ColumnSchema {
  name: string;
  dataType: string;
  isNullable: boolean;
  defaultVal: string | null;
  isPrimaryKey: boolean;
}

interface TableDataPayload {
  ok: boolean;
  table: string;
  totalCount: number;
  limit: number;
  offset: number;
  sort: string;
  dir: "asc" | "desc";
  primaryKey: string | null;
  schema: ColumnSchema[];
  columns: string[];
  rows: Record<string, unknown>[];
  durationMs: number;
  error?: string;
}

interface SqlResultPayload {
  ok: boolean;
  columns: string[];
  rows: Record<string, unknown>[];
  totalReturned: number;
  truncated: boolean;
  durationMs: number;
  error?: string;
}

const TABLE_DESC: Record<string, { label: string; desc: string }> = {
  users: { label: "系統用戶", desc: "帳號與管理員權限（密碼已遮罩）" },
  transactions: { label: "理財明細", desc: "銀行月結單與收支紀錄" },
  parse_task_history: { label: "帳單解析任務", desc: "AI 智慧理財 PDF 解析佇列與狀態" },
  daily_food_logs: { label: "飲食紀錄", desc: "NutriSnap 每日熱量與三大營養素" },
  food_nutrition_cache: { label: "食物營養庫", desc: "AI 辨識與常用食物營養快取" },
  user_custom_foods: { label: "自訂食物", desc: "使用者自建食物份量與熱量" },
  user_profiles: { label: "營養目標", desc: "每日熱量、蛋白質與飲水目標" },
  water_logs: { label: "飲水紀錄", desc: "每日飲水量統計" },
  weight_logs: { label: "體重追蹤", desc: "體重變化歷史紀錄" },
  exercise_logs: { label: "運動消耗", desc: "運動時長與消耗卡路里日誌" },
  user_exercise_favorites: { label: "常用運動", desc: "使用者收藏之運動項目" },
  schedule_assignments: { label: "排更班表", desc: "智能排更系統每日班次指派" },
  schedule_staff: { label: "排更人員", desc: "員工清單與所屬角色／單位" },
  schedule_roles: { label: "職務角色", desc: "排更職位與角色定義" },
  schedule_units: { label: "班別單位", desc: "部門與分組單位設定" },
  schedule_shift_types: { label: "班次類型", desc: "早班／中班／夜班等班別規則" },
  schedule_coverage_rules: { label: "人力覆蓋規則", desc: "各時段最低人力需求配置" },
  schedule_leave: { label: "請假紀錄", desc: "員工休假與不可排班時段" },
  schedule_config: { label: "排更引擎設定", desc: "演算法參數與排更偏好" },
};

const SQL_PRESETS = [
  {
    label: "各表大小與行數",
    sql: `SELECT relname AS table_name, n_live_tup AS est_rows, pg_size_pretty(pg_total_relation_size(relid)) AS total_size
FROM pg_stat_user_tables
ORDER BY pg_total_relation_size(relid) DESC`,
  },
  {
    label: "所有公開資料表",
    sql: `SELECT table_name, table_type FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name`,
  },
  {
    label: "用戶權限清單",
    sql: `SELECT id, username, is_admin, created_at FROM users ORDER BY id ASC`,
  },
  {
    label: "最新 20 筆理財明細",
    sql: `SELECT * FROM transactions ORDER BY id DESC LIMIT 20`,
  },
];

type SubTab = "browse" | "schema" | "sql";

function formatCellValue(val: unknown): string {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "object") return JSON.stringify(val);
  return String(val);
}

export default function DataPage() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [dbMeta, setDbMeta] = useState<{
    dbName: string;
    pgVersion: string;
    dbSize: string;
    totalTables: number;
    totalRows: number;
  } | null>(null);
  const [tables, setTables] = useState<TableOverview[]>([]);
  const [activeTable, setActiveTable] = useState("");
  const [subTab, setSubTab] = useState<SubTab>("browse");

  // Browse state
  const [tableData, setTableData] = useState<TableDataPayload | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [limit, setLimit] = useState(50);
  const [offset, setOffset] = useState(0);
  const [sortCol, setSortCol] = useState("");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  // Row inspector / editor / creator modals
  const [inspectRow, setInspectRow] = useState<Record<string, unknown> | null>(null);
  const [editingRowIdx, setEditingRowIdx] = useState<number | null>(null);
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [savingEdit, setSavingEdit] = useState(false);

  const [newRowModalOpen, setNewRowModalOpen] = useState(false);
  const [newRowValues, setNewRowValues] = useState<Record<string, string>>({});
  const [creatingRow, setCreatingRow] = useState(false);

  // SQL Console state
  const [sqlInput, setSqlInput] = useState(SQL_PRESETS[0].sql);
  const [sqlResult, setSqlResult] = useState<SqlResultPayload | null>(null);
  const [sqlError, setSqlError] = useState("");
  const [sqlLoading, setSqlLoading] = useState(false);

  // Toast
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = setTimeout(() => setToastMsg(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastRef.current) clearTimeout(toastRef.current);
    };
  }, []);

  // 1. Check Admin
  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setIsAdmin(!!d.isAdmin))
      .catch(() => setIsAdmin(false));
  }, []);

  // 2. Fetch Database Overview
  const fetchOverview = useCallback(async () => {
    try {
      const res = await fetch(`/api/db?t=${Date.now()}`, { cache: "no-store" });
      const j = await res.json();
      if (!res.ok || j.error) {
        setError(j.error || `HTTP ${res.status}`);
        return;
      }
      setDbMeta({
        dbName: j.dbName,
        pgVersion: j.pgVersion,
        dbSize: j.dbSize,
        totalTables: j.totalTables,
        totalRows: j.totalRows,
      });
      const list: TableOverview[] = j.tables || [];
      setTables(list);
      setActiveTable((prev) => (prev && list.some((t) => t.tbl === prev) ? prev : list[0]?.tbl || ""));
    } catch (e) {
      setError(String(e));
    }
  }, []);

  useEffect(() => {
    if (isAdmin) fetchOverview();
  }, [isAdmin, fetchOverview]);

  // 3. Fetch Active Table Data
  const fetchTableData = useCallback(async () => {
    if (!activeTable || !isAdmin) return;
    setLoading(true);
    setError("");
    setEditingRowIdx(null);
    try {
      const params = new URLSearchParams({
        table: activeTable,
        limit: String(limit),
        offset: String(offset),
        dir: sortDir,
        t: String(Date.now()),
      });
      if (appliedSearch) params.set("search", appliedSearch);
      if (sortCol) params.set("sort", sortCol);

      const res = await fetch(`/api/db?${params.toString()}`, { cache: "no-store" });
      const j: TableDataPayload = await res.json();
      if (!res.ok || j.error) {
        setError(j.error || `HTTP ${res.status}`);
        setTableData(null);
      } else {
        setTableData(j);
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [activeTable, isAdmin, limit, offset, appliedSearch, sortCol, sortDir]);

  useEffect(() => {
    fetchTableData();
  }, [fetchTableData]);

  // Switch table resets pagination/sort/search
  const handleSelectTable = (tbl: string) => {
    setActiveTable(tbl);
    setOffset(0);
    setSortCol("");
    setSortDir("desc");
    setSearchInput("");
    setAppliedSearch("");
    setEditingRowIdx(null);
  };

  const handleSort = (col: string) => {
    if (sortCol === col) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortCol(col);
      setSortDir("asc");
    }
    setOffset(0);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOffset(0);
    setAppliedSearch(searchInput.trim());
  };

  // Run SQL Console
  const runSql = async () => {
    if (!sqlInput.trim()) return;
    setSqlLoading(true);
    setSqlError("");
    try {
      const res = await fetch(
        `/api/db?sql=${encodeURIComponent(sqlInput.trim())}&t=${Date.now()}`,
        { cache: "no-store" }
      );
      const j: SqlResultPayload = await res.json();
      if (!res.ok || j.error) {
        setSqlError(j.error || `HTTP ${res.status}`);
        setSqlResult(null);
      } else {
        setSqlResult(j);
        showToast(`查詢完成：回傳 ${j.rows.length} 筆（${j.durationMs} ms）`);
      }
    } catch (e) {
      setSqlError(String(e));
    } finally {
      setSqlLoading(false);
    }
  };

  // Save inline edit
  const handleSaveEdit = async (row: Record<string, unknown>) => {
    if (!tableData?.primaryKey) return;
    const pk = tableData.primaryKey;
    const pkVal = row[pk];
    if (pkVal === undefined || pkVal === null) return;

    const changedCols = Object.entries(editValues).filter(
      ([col, val]) => col !== pk && !col.toLowerCase().includes("password") && val !== String(row[col] ?? "")
    );
    if (changedCols.length === 0) {
      setEditingRowIdx(null);
      return;
    }

    setSavingEdit(true);
    try {
      const setClauses = changedCols.map(([col], idx) => `"${col.replace(/"/g, '""')}" = $${idx + 1}`);
      const params = [...changedCols.map(([, val]) => (val === "" ? null : val)), pkVal];
      const sql = `UPDATE "${activeTable.replace(/"/g, '""')}" SET ${setClauses.join(", ")} WHERE "${pk.replace(/"/g, '""')}" = $${params.length}`;

      const res = await fetch("/api/db/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql, params }),
      });
      const j = await res.json();
      if (j.ok) {
        showToast(`已更新 ${pk}=${pkVal}`);
        setEditingRowIdx(null);
        fetchTableData();
      } else {
        showToast(`更新失敗：${j.error || "未知錯誤"}`);
      }
    } catch (e) {
      showToast(`更新失敗：${String(e)}`);
    } finally {
      setSavingEdit(false);
    }
  };

  // Delete row
  const handleDeleteRow = async (row: Record<string, unknown>) => {
    if (!tableData?.primaryKey) return;
    const pk = tableData.primaryKey;
    const pkVal = row[pk];
    if (!confirm(`確定要刪除 ${activeTable} 中 ${pk} = ${pkVal} 的資料嗎？此操作無法復原。`)) return;

    try {
      const sql = `DELETE FROM "${activeTable.replace(/"/g, '""')}" WHERE "${pk.replace(/"/g, '""')}" = $1`;
      const res = await fetch("/api/db/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql, params: [pkVal] }),
      });
      const j = await res.json();
      if (j.ok) {
        showToast(`已刪除 ${pk}=${pkVal}`);
        fetchTableData();
        fetchOverview();
      } else {
        showToast(`刪除失敗：${j.error || "未知錯誤"}`);
      }
    } catch (e) {
      showToast(`刪除失敗：${String(e)}`);
    }
  };

  // Insert new row
  const handleCreateRow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tableData) return;
    const entries = Object.entries(newRowValues).filter(([, v]) => v.trim() !== "");
    if (entries.length === 0) {
      showToast("請至少填寫一個欄位");
      return;
    }

    setCreatingRow(true);
    try {
      const cols = entries.map(([c]) => `"${c.replace(/"/g, '""')}"`).join(", ");
      const placeholders = entries.map((_, i) => `$${i + 1}`).join(", ");
      const params = entries.map(([, v]) => v);
      const sql = `INSERT INTO "${activeTable.replace(/"/g, '""')}" (${cols}) VALUES (${placeholders})`;

      const res = await fetch("/api/db/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sql, params }),
      });
      const j = await res.json();
      if (j.ok) {
        showToast(`已新增 1 筆資料至 ${activeTable}`);
        setNewRowModalOpen(false);
        setNewRowValues({});
        fetchTableData();
        fetchOverview();
      } else {
        showToast(`新增失敗：${j.error || "未知錯誤"}`);
      }
    } catch (e) {
      showToast(`新增失敗：${String(e)}`);
    } finally {
      setCreatingRow(false);
    }
  };

  // Export CSV / JSON
  const exportData = (format: "csv" | "json", cols: string[], rows: Record<string, unknown>[], prefix: string) => {
    if (!rows.length) {
      showToast("目前沒有可匯出的資料");
      return;
    }
    let content = "";
    let mime = "text/plain;charset=utf-8";
    if (format === "json") {
      content = JSON.stringify(rows, null, 2);
      mime = "application/json;charset=utf-8";
    } else {
      const escapeCsv = (v: unknown) => {
        if (v === null || v === undefined) return "";
        const s = typeof v === "object" ? JSON.stringify(v) : String(v);
        return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      };
      content = [
        cols.join(","),
        ...rows.map((r) => cols.map((c) => escapeCsv(r[c])).join(",")),
      ].join("\n");
      mime = "text/csv;charset=utf-8";
    }
    const blob = new Blob(["\uFEFF" + content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${prefix}_${new Date().toISOString().slice(0, 10)}.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`已匯出 ${format.toUpperCase()}（${rows.length} 筆）`);
  };

  const copyText = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => showToast("已複製到剪貼簿"));
  };

  // ── Loading / Access Denied ──
  if (isAdmin === null) {
    return (
      <PageContainer>
        <div className="rounded-2xl border-2 border-black bg-[#171e19] text-white shadow-[6px_6px_0px_0px_#000] p-12 flex flex-col items-center justify-center gap-3">
          <Loader2 size={24} className="animate-spin text-[#ffe17c]" />
          <span className="text-xs font-extrabold">驗證管理員權限中…</span>
        </div>
      </PageContainer>
    );
  }

  if (!isAdmin) {
    return (
      <PageContainer>
        <div className="max-w-lg mx-auto my-12 rounded-2xl border-2 border-black bg-[#ffe17c] text-black shadow-[8px_8px_0px_0px_#000] p-8 text-center space-y-3">
          <div className="w-14 h-14 mx-auto rounded-2xl border-2 border-black bg-[#171e19] text-[#ffe17c] flex items-center justify-center shadow-[4px_4px_0px_0px_#000]">
            <ShieldAlert size={28} />
          </div>
          <h1 className="font-display text-2xl font-extrabold">權限不足（Admin Only）</h1>
          <p className="text-sm font-bold text-black/80">
            Database Explorer 僅限系統管理員存取與操作。
          </p>
        </div>
      </PageContainer>
    );
  }

  const totalPages = tableData ? Math.max(1, Math.ceil(tableData.totalCount / limit)) : 1;
  const currentPage = Math.floor(offset / limit) + 1;

  return (
    <PageContainer className="pb-10">
      <PageHeader
        badge={
          <Badge variant="warning" size="sm" className="gap-1.5">
            <Database size={11} />
            ADMIN · POSTGRESQL
          </Badge>
        }
        title="Database Explorer 資料庫中控台"
        description="原生 PostgreSQL 直連 · 全表搜尋排序 · 欄位結構檢視 · 唯讀 SQL 查詢台 · 支援手機卡片瀏覽"
      />

      {/* 1. Hero DB Summary Bar */}
      <section className="rounded-2xl border-2 border-black bg-[#171e19] text-white shadow-[6px_6px_0px_0px_#000] p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-black bg-[#ffe17c] text-black px-3 py-1 text-xs font-extrabold">
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840] border border-black" />
            {dbMeta ? `${dbMeta.dbName} · PG ${dbMeta.pgVersion}` : "連線中…"}
          </span>
          {dbMeta && (
            <>
              <span className="rounded-lg border-2 border-black bg-[#272727] px-2.5 py-1 text-xs font-bold text-[#b7c6c2] tabular-nums">
                {dbMeta.totalTables} 張資料表
              </span>
              <span className="rounded-lg border-2 border-black bg-[#272727] px-2.5 py-1 text-xs font-bold text-white tabular-nums">
                {dbMeta.totalRows.toLocaleString()} 總筆數
              </span>
              <span className="rounded-lg border-2 border-black bg-[#272727] px-2.5 py-1 text-xs font-bold text-[#ffe17c] tabular-nums">
                容量 {dbMeta.dbSize}
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            fetchOverview();
            fetchTableData();
            showToast("已重新同步資料庫狀態");
          }}
          disabled={loading}
          className="neo-btn inline-flex items-center justify-center gap-1.5 bg-[#ffe17c] text-black px-3.5 min-h-[38px] text-xs font-extrabold disabled:opacity-60"
        >
          <RefreshCw size={13} className={cn(loading && "animate-spin")} />
          <span>重新整理</span>
        </button>
      </section>

      {/* 2. Table Overview Grid */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm sm:text-base font-extrabold uppercase tracking-wide flex items-center gap-2">
            <Table2 size={16} />
            資料表總覽（點擊切換）
          </h2>
          {tableData && (
            <span className="text-[11px] font-bold text-[var(--color-text-muted)] tabular-nums">
              查詢耗時 {tableData.durationMs} ms
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-2.5 sm:gap-3">
          {tables.map((t) => {
            const active = t.tbl === activeTable;
            const info = TABLE_DESC[t.tbl];
            return (
              <button
                key={t.tbl}
                type="button"
                onClick={() => handleSelectTable(t.tbl)}
                className={cn(
                  "text-left rounded-2xl border-2 border-black p-3 transition-all duration-150 flex flex-col justify-between gap-2",
                  active
                    ? "bg-[#ffe17c] text-black shadow-[4px_4px_0px_0px_#000] -translate-x-0.5 -translate-y-0.5"
                    : "bg-white text-black shadow-[3px_3px_0px_0px_#000] hover:bg-[#b7c6c2]/40"
                )}
              >
                <div className="flex items-start justify-between gap-1.5">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold truncate">{t.tbl}</div>
                    <div className="text-[10px] font-bold text-black/65 truncate mt-0.5">
                      {info?.label || "資料表"}
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md border border-black bg-[#171e19] text-[#ffe17c] px-1.5 py-0.5 text-[10px] font-extrabold tabular-nums">
                    {t.sizePretty}
                  </span>
                </div>

                <div className="flex items-baseline justify-between border-t border-black/15 pt-1.5">
                  <span className="font-display text-xl font-extrabold tabular-nums">
                    {t.rowCount.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-extrabold text-black/70 tabular-nums">
                    {t.colCount} 欄
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Sub-Tab Switcher (Browse / Schema / SQL Console) */}
      <div className="grid grid-cols-3 sm:inline-flex gap-1.5 p-1.5 rounded-2xl bg-[#171e19] border-2 border-black shadow-[4px_4px_0px_0px_#000] w-full sm:w-auto">
        {(
          [
            { id: "browse", label: "資料瀏覽", icon: Table2 },
            { id: "schema", label: "欄位結構", icon: Columns3 },
            { id: "sql", label: "SQL 查詢台", icon: Terminal },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-xl px-3 sm:px-4 py-2 min-h-[40px] text-xs font-extrabold border-2 transition-all",
                active
                  ? "bg-[#ffe17c] text-black border-black shadow-[2px_2px_0px_0px_#000]"
                  : "border-transparent text-[#b7c6c2] hover:bg-[#272727] hover:text-white"
              )}
            >
              <Icon size={14} strokeWidth={2.5} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {error && (
        <div className="rounded-2xl border-2 border-black bg-[#171e19] text-[#ffe17c] p-4 text-xs font-extrabold shadow-[4px_4px_0px_0px_#000]">
          錯誤：{error}
        </div>
      )}

      {/* ═══════════════ TAB 1: DATA BROWSE ═══════════════ */}
      {subTab === "browse" && activeTable && (
        <section className="space-y-3">
          {/* Toolbar: Search + Actions */}
          <div className="rounded-2xl border-2 border-black bg-[#b7c6c2] text-black p-3.5 shadow-[4px_4px_0px_0px_#000] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-xl">
              <div className="relative flex-1">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-black/60" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={`搜尋 ${activeTable} 任意欄位關鍵字…`}
                  className="w-full rounded-xl border-2 border-black bg-white pl-9 pr-3 min-h-[40px] text-xs font-bold text-black placeholder:text-black/45 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="neo-btn bg-[#171e19] text-[#ffe17c] px-3.5 min-h-[40px] text-xs font-extrabold shrink-0"
              >
                搜尋
              </button>
              {appliedSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput("");
                    setAppliedSearch("");
                    setOffset(0);
                  }}
                  className="neo-btn bg-white text-black px-2.5 min-h-[40px] text-xs font-extrabold shrink-0"
                  title="清除搜尋"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setOffset(0);
                }}
                aria-label="每頁顯示筆數"
                className="rounded-xl border-2 border-black bg-white px-2.5 min-h-[38px] text-xs font-extrabold text-black"
              >
                {[25, 50, 100, 200].map((n) => (
                  <option key={n} value={n}>
                    每頁 {n} 筆
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setNewRowValues({});
                  setNewRowModalOpen(true);
                }}
                className="neo-btn inline-flex items-center gap-1.5 bg-[#ffe17c] text-black px-3 min-h-[38px] text-xs font-extrabold"
              >
                <Plus size={14} />
                <span>新增資料</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  tableData && exportData("csv", tableData.columns, tableData.rows, activeTable)
                }
                className="neo-btn inline-flex items-center gap-1 bg-white text-black px-3 min-h-[38px] text-xs font-extrabold"
              >
                <Download size={13} />
                <span>CSV</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  tableData && exportData("json", tableData.columns, tableData.rows, activeTable)
                }
                className="neo-btn inline-flex items-center gap-1 bg-white text-black px-3 min-h-[38px] text-xs font-extrabold"
              >
                <FileJson size={13} />
                <span>JSON</span>
              </button>
            </div>
          </div>

          {/* Desktop Table View */}
          {tableData && (
            <>
              <div className="hidden sm:block rounded-2xl border-2 border-black bg-white text-black shadow-[6px_6px_0px_0px_#000] overflow-hidden">
                <div className="overflow-x-auto max-h-[62vh] overflow-y-auto">
                  <table className="w-full text-xs border-collapse">
                    <thead className="sticky top-0 z-10 bg-[#171e19] text-white">
                      <tr>
                        <th className="text-left py-2.5 px-3 border-b-2 border-black w-10 text-[11px] font-extrabold text-[#b7c6c2]">
                          #
                        </th>
                        {tableData.columns.map((col) => (
                          <th
                            key={col}
                            onClick={() => handleSort(col)}
                            className="text-left py-2.5 px-3 border-b-2 border-black text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap cursor-pointer hover:text-[#ffe17c] select-none"
                          >
                            <span className="inline-flex items-center gap-1">
                              {col === tableData.primaryKey && (
                                <KeyRound size={11} className="text-[#ffe17c]" />
                              )}
                              {col}
                              <ArrowUpDown
                                size={11}
                                className={cn(
                                  "opacity-45",
                                  sortCol === col && "opacity-100 text-[#ffe17c]"
                                )}
                              />
                            </span>
                          </th>
                        ))}
                        <th className="text-right py-2.5 px-3 border-b-2 border-black w-28 text-[11px] font-extrabold text-[#ffe17c]">
                          操作
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {tableData.rows.length === 0 ? (
                        <tr>
                          <td
                            colSpan={tableData.columns.length + 2}
                            className="py-12 text-center text-xs font-bold text-black/55"
                          >
                            查無符合條件的資料
                          </td>
                        </tr>
                      ) : (
                        tableData.rows.map((row, idx) => {
                          const isEditing = editingRowIdx === idx;
                          return (
                            <tr
                              key={idx}
                              className={cn(
                                "border-b border-black/15 hover:bg-[#ffe17c]/25 transition-colors",
                                idx % 2 === 1 && "bg-[#f4f4f5]/60"
                              )}
                            >
                              <td className="py-2 px-3 font-mono text-[11px] text-black/55">
                                {offset + idx + 1}
                              </td>
                              {tableData.columns.map((col) => {
                                const val = row[col];
                                const str = formatCellValue(val);
                                const canEditCol =
                                  isEditing &&
                                  col !== tableData.primaryKey &&
                                  !col.toLowerCase().includes("password");
                                return (
                                  <td
                                    key={col}
                                    onClick={() => !isEditing && setInspectRow(row)}
                                    title={str}
                                    className={cn(
                                      "py-2 px-3 whitespace-nowrap max-w-[220px] truncate cursor-pointer",
                                      val === null && "text-black/40 italic",
                                      typeof val === "number" && "font-mono font-bold"
                                    )}
                                  >
                                    {canEditCol ? (
                                      <input
                                        value={editValues[col] ?? ""}
                                        onChange={(e) =>
                                          setEditValues((prev) => ({ ...prev, [col]: e.target.value }))
                                        }
                                        className="w-full min-w-[90px] rounded-lg border-2 border-black bg-white px-2 py-1 text-xs font-bold text-black"
                                      />
                                    ) : (
                                      str
                                    )}
                                  </td>
                                );
                              })}
                              <td className="py-2 px-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  {isEditing ? (
                                    <>
                                      <button
                                        type="button"
                                        disabled={savingEdit}
                                        onClick={() => handleSaveEdit(row)}
                                        className="rounded-lg border-2 border-black bg-[#ffe17c] p-1.5 text-black hover:bg-[#ffbc2e]"
                                        title="儲存"
                                      >
                                        <Check size={12} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingRowIdx(null)}
                                        className="rounded-lg border-2 border-black bg-white p-1.5 text-black"
                                        title="取消"
                                      >
                                        <X size={12} />
                                      </button>
                                    </>
                                  ) : (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => setInspectRow(row)}
                                        className="rounded-lg border border-black/30 bg-white p-1.5 text-black hover:bg-[#b7c6c2]"
                                        title="檢視完整資料"
                                      >
                                        <Eye size={12} />
                                      </button>
                                      {tableData.primaryKey && (
                                        <>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const init: Record<string, string> = {};
                                              for (const c of tableData.columns) {
                                                init[c] = row[c] === null || row[c] === undefined ? "" : String(row[c]);
                                              }
                                              setEditValues(init);
                                              setEditingRowIdx(idx);
                                            }}
                                            className="rounded-lg border border-black/30 bg-white p-1.5 text-black hover:bg-[#ffe17c]"
                                            title="編輯此筆"
                                          >
                                            <Edit3 size={12} />
                                          </button>
                                          <button
                                            type="button"
                                            onClick={() => handleDeleteRow(row)}
                                            className="rounded-lg border border-black/30 bg-white p-1.5 text-red-600 hover:bg-red-100"
                                            title="刪除此筆"
                                          >
                                            <Trash2 size={12} />
                                          </button>
                                        </>
                                      )}
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Mobile Card View (< sm) */}
              <div className="sm:hidden space-y-2.5">
                {tableData.rows.length === 0 ? (
                  <div className="rounded-2xl border-2 border-black bg-white p-8 text-center text-xs font-bold text-black/60">
                    查無符合條件的資料
                  </div>
                ) : (
                  tableData.rows.map((row, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border-2 border-black bg-white text-black p-3.5 shadow-[4px_4px_0px_0px_#000] space-y-2"
                    >
                      <div className="flex items-center justify-between border-b-2 border-black/15 pb-2">
                        <span className="rounded-lg border-2 border-black bg-[#ffe17c] px-2 py-0.5 text-[11px] font-extrabold tabular-nums">
                          #{offset + idx + 1}
                          {tableData.primaryKey ? ` · ${tableData.primaryKey}=${row[tableData.primaryKey]}` : ""}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setInspectRow(row)}
                            className="rounded-lg border-2 border-black bg-[#b7c6c2] px-2.5 py-1 text-[11px] font-extrabold"
                          >
                            檢視
                          </button>
                          {tableData.primaryKey && (
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(row)}
                              className="rounded-lg border-2 border-black bg-white p-1.5 text-red-600"
                              aria-label="刪除"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                        {tableData.columns.slice(0, 6).map((col) => (
                          <div key={col} className="min-w-0">
                            <div className="text-[10px] font-extrabold uppercase text-black/55 truncate">
                              {col}
                            </div>
                            <div className="font-bold truncate">{formatCellValue(row[col])}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Pagination Bar */}
              <div className="rounded-2xl border-2 border-black bg-white text-black px-4 py-3 shadow-[4px_4px_0px_0px_#000] flex flex-wrap items-center justify-between gap-2 text-xs font-extrabold">
                <span className="tabular-nums">
                  共 {tableData.totalCount.toLocaleString()} 筆 · 第 {currentPage} / {totalPages} 頁
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={offset === 0 || loading}
                    onClick={() => setOffset(Math.max(0, offset - limit))}
                    className="neo-btn inline-flex items-center gap-1 bg-[#f4f4f5] text-black px-3 min-h-[36px] text-xs font-extrabold disabled:opacity-40"
                  >
                    <ChevronLeft size={14} />
                    上一頁
                  </button>
                  <button
                    type="button"
                    disabled={offset + limit >= tableData.totalCount || loading}
                    onClick={() => setOffset(offset + limit)}
                    className="neo-btn inline-flex items-center gap-1 bg-[#ffe17c] text-black px-3 min-h-[36px] text-xs font-extrabold disabled:opacity-40"
                  >
                    下一頁
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {/* ═══════════════ TAB 2: SCHEMA ═══════════════ */}
      {subTab === "schema" && tableData && (
        <section className="rounded-2xl border-2 border-black bg-white text-black shadow-[6px_6px_0px_0px_#000] overflow-hidden">
          <div className="bg-[#171e19] text-white px-4 py-3 border-b-2 border-black flex items-center justify-between">
            <span className="font-display text-sm font-extrabold text-[#ffe17c]">
              {activeTable} 欄位結構（{tableData.schema.length} 欄）
            </span>
            <span className="text-xs font-bold text-[#b7c6c2]">
              Primary Key：{tableData.primaryKey || "無"}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-[#f4f4f5] border-b-2 border-black">
                <tr>
                  <th className="text-left py-2.5 px-4 font-extrabold">欄位名稱</th>
                  <th className="text-left py-2.5 px-4 font-extrabold">資料型別</th>
                  <th className="text-left py-2.5 px-4 font-extrabold">約束</th>
                  <th className="text-left py-2.5 px-4 font-extrabold">預設值</th>
                </tr>
              </thead>
              <tbody>
                {tableData.schema.map((col) => (
                  <tr key={col.name} className="border-b border-black/15">
                    <td className="py-2.5 px-4 font-mono font-extrabold">{col.name}</td>
                    <td className="py-2.5 px-4">
                      <span className="rounded-md border border-black bg-[#b7c6c2] px-2 py-0.5 text-[11px] font-extrabold">
                        {col.dataType}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 space-x-1.5">
                      {col.isPrimaryKey && (
                        <span className="rounded-md border border-black bg-[#ffe17c] px-2 py-0.5 text-[10px] font-extrabold">
                          PRIMARY KEY
                        </span>
                      )}
                      <span className="rounded-md border border-black/30 bg-[#f4f4f5] px-2 py-0.5 text-[10px] font-bold">
                        {col.isNullable ? "NULLABLE" : "NOT NULL"}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-black/65">
                      {col.defaultVal || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ═══════════════ TAB 3: SQL CONSOLE ═══════════════ */}
      {subTab === "sql" && (
        <section className="space-y-4">
          <div className="rounded-2xl border-2 border-black bg-[#171e19] text-white p-4 sm:p-5 shadow-[6px_6px_0px_0px_#000] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal size={16} className="text-[#ffe17c]" />
                <h3 className="font-display text-sm sm:text-base font-extrabold text-[#ffe17c]">
                  唯讀 SQL 查詢台（SELECT / WITH / EXPLAIN）
                </h3>
              </div>
              <span className="text-[11px] font-bold text-[#b7c6c2]">
                快捷鍵：Ctrl + Enter 執行
              </span>
            </div>

            {/* Preset Chips */}
            <div className="flex flex-wrap gap-1.5">
              {SQL_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setSqlInput(p.sql)}
                  className="rounded-lg border-2 border-black bg-[#272727] hover:bg-[#ffe17c] hover:text-black px-2.5 py-1 text-[11px] font-extrabold text-[#b7c6c2] transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <textarea
              rows={4}
              value={sqlInput}
              onChange={(e) => setSqlInput(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  runSql();
                }
              }}
              placeholder="SELECT * FROM users LIMIT 20"
              className="w-full rounded-xl border-2 border-black bg-[#0d110e] p-3 font-mono text-xs text-[#ffe17c] placeholder:text-[#b7c6c2]/40 focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={runSql}
                disabled={sqlLoading}
                className="neo-btn inline-flex items-center gap-1.5 bg-[#ffe17c] text-black px-4 min-h-[40px] text-xs font-extrabold disabled:opacity-60"
              >
                {sqlLoading ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
                <span>{sqlLoading ? "執行中…" : "執行查詢"}</span>
              </button>

              {sqlResult && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#b7c6c2] tabular-nums">
                    {sqlResult.rows.length} 筆 · {sqlResult.durationMs} ms
                    {sqlResult.truncated ? "（上限 500 筆）" : ""}
                  </span>
                  <button
                    type="button"
                    onClick={() => exportData("csv", sqlResult.columns, sqlResult.rows, "sql_result")}
                    className="neo-btn bg-white text-black px-2.5 min-h-[34px] text-[11px] font-extrabold"
                  >
                    匯出 CSV
                  </button>
                </div>
              )}
            </div>

            {sqlError && (
              <div className="rounded-xl border-2 border-black bg-red-600/20 px-3 py-2 text-xs font-bold text-red-300">
                {sqlError}
              </div>
            )}
          </div>

          {sqlResult && (
            <div className="rounded-2xl border-2 border-black bg-white text-black shadow-[6px_6px_0px_0px_#000] overflow-hidden">
              <div className="overflow-x-auto max-h-[55vh] overflow-y-auto">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 bg-[#171e19] text-white">
                    <tr>
                      {sqlResult.columns.map((c) => (
                        <th key={c} className="text-left py-2.5 px-3 font-extrabold whitespace-nowrap">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {sqlResult.rows.map((r, i) => (
                      <tr key={i} className={cn("border-b border-black/15", i % 2 === 1 && "bg-[#f4f4f5]")}>
                        {sqlResult.columns.map((c) => (
                          <td key={c} className="py-2 px-3 whitespace-nowrap max-w-[260px] truncate font-mono">
                            {formatCellValue(r[c])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ═══════════════ MODAL: ROW INSPECTOR ═══════════════ */}
      {inspectRow && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setInspectRow(null)}
        >
          <div
            className="w-full sm:max-w-xl max-h-[85vh] rounded-t-3xl sm:rounded-2xl border-2 border-black bg-white text-black shadow-[8px_8px_0px_0px_#000] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#171e19] text-white px-4 py-3 border-b-2 border-black flex items-center justify-between">
              <span className="font-display text-sm font-extrabold text-[#ffe17c]">
                資料明細檢視 · {activeTable}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => copyText(JSON.stringify(inspectRow, null, 2))}
                  className="rounded-lg border-2 border-black bg-[#ffe17c] text-black px-2.5 py-1 text-[11px] font-extrabold inline-flex items-center gap-1"
                >
                  <Copy size={12} />
                  複製 JSON
                </button>
                <button
                  type="button"
                  onClick={() => setInspectRow(null)}
                  className="rounded-lg border-2 border-black bg-[#272727] text-white p-1.5"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
            <div className="p-4 overflow-y-auto space-y-2.5">
              {Object.entries(inspectRow).map(([k, v]) => {
                const str = formatCellValue(v);
                return (
                  <div
                    key={k}
                    className="rounded-xl border-2 border-black bg-[#f4f4f5] p-3 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase text-black/65">{k}</span>
                      <button
                        type="button"
                        onClick={() => copyText(str)}
                        className="text-[10px] font-extrabold text-black/70 hover:text-black inline-flex items-center gap-1"
                      >
                        <Copy size={10} /> 複製
                      </button>
                    </div>
                    <pre className="font-mono text-xs whitespace-pre-wrap break-all text-black m-0">
                      {str}
                    </pre>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════ MODAL: NEW ROW ═══════════════ */}
      {newRowModalOpen && tableData && (
        <div
          className="fixed inset-0 z-50 bg-black/65 flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setNewRowModalOpen(false)}
        >
          <form
            onSubmit={handleCreateRow}
            className="w-full sm:max-w-lg max-h-[85vh] rounded-t-3xl sm:rounded-2xl border-2 border-black bg-white text-black shadow-[8px_8px_0px_0px_#000] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#ffe17c] text-black px-4 py-3 border-b-2 border-black flex items-center justify-between">
              <span className="font-display text-sm font-extrabold">
                新增資料至 {activeTable}
              </span>
              <button
                type="button"
                onClick={() => setNewRowModalOpen(false)}
                className="rounded-lg border-2 border-black bg-white p-1"
              >
                <X size={14} />
              </button>
            </div>
            <div className="p-4 overflow-y-auto space-y-3">
              {tableData.schema
                .filter((c) => !(c.isPrimaryKey && c.defaultVal?.includes("nextval")))
                .map((c) => (
                  <div key={c.name} className="space-y-1">
                    <label className="text-xs font-extrabold flex items-center justify-between">
                      <span>{c.name}</span>
                      <span className="text-[10px] font-bold text-black/55">
                        {c.dataType} {c.isNullable ? "" : "*"}
                      </span>
                    </label>
                    <input
                      type="text"
                      value={newRowValues[c.name] || ""}
                      onChange={(e) =>
                        setNewRowValues((prev) => ({ ...prev, [c.name]: e.target.value }))
                      }
                      placeholder={c.defaultVal ? `預設：${c.defaultVal}` : "留空則使用預設/NULL"}
                      className="w-full rounded-xl border-2 border-black bg-[#f4f4f5] px-3 min-h-[38px] text-xs font-bold text-black"
                    />
                  </div>
                ))}
            </div>
            <div className="p-4 border-t-2 border-black bg-[#f4f4f5] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewRowModalOpen(false)}
                className="neo-btn bg-white text-black px-4 min-h-[38px] text-xs font-extrabold"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={creatingRow}
                className="neo-btn bg-[#171e19] text-[#ffe17c] px-4 min-h-[38px] text-xs font-extrabold disabled:opacity-60"
              >
                {creatingRow ? "寫入中…" : "確認新增"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Toast */}
      <div
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-6 z-50 transition-all duration-200",
          "bottom-[calc(var(--bottom-nav-height)+16px+env(safe-area-inset-bottom,0px))] md:bottom-6",
          toastMsg ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
        )}
      >
        <div className="rounded-xl bg-[#ffe17c] border-2 border-black px-4 py-2.5 text-xs font-extrabold text-black shadow-[4px_4px_0px_0px_#000] whitespace-nowrap">
          {toastMsg}
        </div>
      </div>
    </PageContainer>
  );
}
