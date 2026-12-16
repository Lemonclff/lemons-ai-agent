import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/auth";
import { query } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

function requireAdmin(req: NextRequest): NextResponse | null {
  const token = req.cookies.get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ error: "未登入" }, { status: 401, headers: NO_STORE_HEADERS });
  }
  const payload = verifyToken(token);
  if (!payload?.isAdmin) {
    return NextResponse.json({ error: "僅限管理員存取" }, { status: 403, headers: NO_STORE_HEADERS });
  }
  return null;
}

function quoteIdent(ident: string): string {
  return `"${ident.replace(/"/g, '""')}"`;
}

function sanitizeRows(rows: Record<string, unknown>[]): Record<string, unknown>[] {
  return rows.map((row) => {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(row)) {
      if (k.toLowerCase().includes("password") && typeof v === "string") {
        out[k] = "••••••••";
      } else {
        out[k] = v;
      }
    }
    return out;
  });
}

async function getPublicTableNames(): Promise<string[]> {
  const res = await query<{ table_name: string }>(
    `SELECT table_name
     FROM information_schema.tables
     WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
     ORDER BY table_name ASC`
  );
  return res.rows.map((r) => r.table_name);
}

export async function GET(req: NextRequest) {
  const authErr = requireAdmin(req);
  if (authErr) return authErr;

  const t0 = Date.now();
  const { searchParams } = new URL(req.url);
  const table = searchParams.get("table")?.trim() || "";
  const sqlParam = searchParams.get("sql")?.trim() || "";

  try {
    // ── Mode 3: Custom read-only SQL Console ──
    if (sqlParam) {
      const cleaned = sqlParam.replace(/;\s*$/, "").trim();
      if (cleaned.includes(";")) {
        return NextResponse.json(
          { error: "安全限制：SQL Console 僅允許單一查詢語句（不可包含分號串接）" },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const upper = cleaned.toUpperCase();
      const allowedPrefix = /^(SELECT|WITH|EXPLAIN|SHOW)\b/.test(upper);
      const forbiddenKw = /\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE|CREATE|GRANT|REVOKE|COPY|EXECUTE)\b/.test(upper);
      if (!allowedPrefix || forbiddenKw) {
        return NextResponse.json(
          { error: "安全限制：SQL Console 僅允許唯讀 SELECT / WITH / EXPLAIN 查詢" },
          { status: 403, headers: NO_STORE_HEADERS }
        );
      }

      const res = await query<Record<string, unknown>>(cleaned);
      const columns = res.fields.map((f) => f.name);
      const limitedRows = sanitizeRows(res.rows.slice(0, 500));
      return NextResponse.json(
        {
          ok: true,
          columns,
          rows: limitedRows,
          totalReturned: res.rows.length,
          truncated: res.rows.length > 500,
          durationMs: Date.now() - t0,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // ── Mode 2: Inspect a specific table (with search, sort, pagination, schema) ──
    if (table) {
      const validTables = await getPublicTableNames();
      if (!validTables.includes(table)) {
        return NextResponse.json(
          { error: `找不到資料表：${table}` },
          { status: 404, headers: NO_STORE_HEADERS }
        );
      }

      const limit = Math.min(200, Math.max(1, Number(searchParams.get("limit") || 50)));
      const offset = Math.max(0, Number(searchParams.get("offset") || 0));
      const search = (searchParams.get("search") || "").trim();
      const sortParam = (searchParams.get("sort") || "").trim();
      const dirParam = (searchParams.get("dir") || "desc").toLowerCase() === "asc" ? "ASC" : "DESC";

      const [schemaRes, pkRes] = await Promise.all([
        query<{
          column_name: string;
          data_type: string;
          is_nullable: string;
          column_default: string | null;
        }>(
          `SELECT column_name, data_type, is_nullable, column_default
           FROM information_schema.columns
           WHERE table_schema = 'public' AND table_name = $1
           ORDER BY ordinal_position ASC`,
          [table]
        ),
        query<{ column_name: string }>(
          `SELECT kcu.column_name
           FROM information_schema.table_constraints tc
           JOIN information_schema.key_column_usage kcu
             ON tc.constraint_name = kcu.constraint_name
             AND tc.table_schema = kcu.table_schema
           WHERE tc.constraint_type = 'PRIMARY KEY'
             AND tc.table_schema = 'public'
             AND tc.table_name = $1`,
          [table]
        ),
      ]);

      const pkSet = new Set(pkRes.rows.map((r) => r.column_name));
      const schema = schemaRes.rows.map((c) => ({
        name: c.column_name,
        dataType: c.data_type,
        isNullable: c.is_nullable === "YES",
        defaultVal: c.column_default,
        isPrimaryKey: pkSet.has(c.column_name),
      }));
      const columns = schema.map((c) => c.name);
      const qTable = quoteIdent(table);

      const whereParams: unknown[] = [];
      let whereClause = "";
      if (search && columns.length > 0) {
        const searchableCols = columns.filter((c) => !c.toLowerCase().includes("password"));
        if (searchableCols.length > 0) {
          whereParams.push(`%${search}%`);
          const parts = searchableCols.map((c) => `CAST(${quoteIdent(c)} AS TEXT) ILIKE $1`);
          whereClause = `WHERE (${parts.join(" OR ")})`;
        }
      }

      const defaultSort = columns.includes("id")
        ? "id"
        : columns.includes("created_at")
          ? "created_at"
          : columns[0];
      const sortCol = columns.includes(sortParam) ? sortParam : defaultSort;
      const orderClause = sortCol ? `ORDER BY ${quoteIdent(sortCol)} ${dirParam}` : "";

      const [countRes, dataRes] = await Promise.all([
        query<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM ${qTable} ${whereClause}`, whereParams),
        query<Record<string, unknown>>(
          `SELECT * FROM ${qTable} ${whereClause} ${orderClause} LIMIT $${whereParams.length + 1} OFFSET $${whereParams.length + 2}`,
          [...whereParams, limit, offset]
        ),
      ]);

      return NextResponse.json(
        {
          ok: true,
          table,
          totalCount: Number(countRes.rows[0]?.cnt || 0),
          limit,
          offset,
          sort: sortCol || "",
          dir: dirParam.toLowerCase(),
          primaryKey: Array.from(pkSet)[0] || null,
          schema,
          columns,
          rows: sanitizeRows(dataRes.rows),
          durationMs: Date.now() - t0,
        },
        { headers: NO_STORE_HEADERS }
      );
    }

    // ── Mode 1: Overview of all public tables + DB metadata ──
    const [tablesRes, dbInfoRes] = await Promise.all([
      query<{
        tbl: string;
        col_count: number;
        size_pretty: string;
        size_bytes: number;
        est_rows: number;
      }>(
        `SELECT
           t.table_name AS tbl,
           (SELECT COUNT(*)::int FROM information_schema.columns c
            WHERE c.table_schema = 'public' AND c.table_name = t.table_name) AS col_count,
           pg_size_pretty(pg_total_relation_size(format('%I.%I', t.table_schema, t.table_name))) AS size_pretty,
           pg_total_relation_size(format('%I.%I', t.table_schema, t.table_name))::bigint AS size_bytes,
           COALESCE(s.n_live_tup, 0)::bigint AS est_rows
         FROM information_schema.tables t
         LEFT JOIN pg_stat_user_tables s
           ON s.schemaname = t.table_schema AND s.relname = t.table_name
         WHERE t.table_schema = 'public' AND t.table_type = 'BASE TABLE'
         ORDER BY t.table_name ASC`
      ),
      query<{
        db_name: string;
        pg_version: string;
        db_size: string;
      }>(
        `SELECT
           current_database() AS db_name,
           split_part(version(), ' ', 2) AS pg_version,
           pg_size_pretty(pg_database_size(current_database())) AS db_size`
      ),
    ]);

    // Fetch exact row counts in parallel for accuracy (fast on personal DBs)
    const enriched = await Promise.all(
      tablesRes.rows.map(async (r) => {
        try {
          const cRes = await query<{ cnt: string }>(`SELECT COUNT(*)::text AS cnt FROM ${quoteIdent(r.tbl)}`);
          return {
            tbl: r.tbl,
            rowCount: Number(cRes.rows[0]?.cnt || 0),
            colCount: Number(r.col_count || 0),
            sizePretty: r.size_pretty,
            sizeBytes: Number(r.size_bytes || 0),
          };
        } catch {
          return {
            tbl: r.tbl,
            rowCount: Number(r.est_rows || 0),
            colCount: Number(r.col_count || 0),
            sizePretty: r.size_pretty,
            sizeBytes: Number(r.size_bytes || 0),
          };
        }
      })
    );

    const dbInfo = dbInfoRes.rows[0] || { db_name: "postgres", pg_version: "16", db_size: "—" };
    const totalRows = enriched.reduce((acc, r) => acc + r.rowCount, 0);

    return NextResponse.json(
      {
        ok: true,
        dbName: dbInfo.db_name,
        pgVersion: dbInfo.pg_version,
        dbSize: dbInfo.db_size,
        totalTables: enriched.length,
        totalRows,
        tables: enriched,
        rows: enriched, // backwards-compatible field
        durationMs: Date.now() - t0,
      },
      { headers: NO_STORE_HEADERS }
    );
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ ok: false, error: msg }, { status: 500, headers: NO_STORE_HEADERS });
  }
}
