import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { Readable } from "stream";
import {
  requireAdmin,
  resolveSafe,
  extOf,
  MIME,
  isInlineSafe,
  handleError,
  ShareError,
} from "@/lib/share";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/share/file?path=a/b.mp4[&download=1]  — streams with HTTP Range support */
export async function GET(req: NextRequest) {
  const auth = requireAdmin(req);
  if (!auth.ok) return auth.res;

  try {
    const { abs } = await resolveSafe(req.nextUrl.searchParams.get("path"), {
      mustExist: true,
    });
    const st = await fs.promises.stat(abs);
    if (!st.isFile()) throw new ShareError("Not a file", 400);

    const name = path.basename(abs);
    const download = req.nextUrl.searchParams.get("download") === "1";
    const inline = !download && isInlineSafe(name);
    const mime = MIME[extOf(name)] || "application/octet-stream";

    const headers = new Headers();
    headers.set("Content-Type", inline ? mime : "application/octet-stream");
    headers.set("Accept-Ranges", "bytes");
    headers.set("Cache-Control", "private, max-age=0, must-revalidate");
    headers.set("ETag", `"${st.size}-${Math.floor(st.mtimeMs)}"`);
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Content-Security-Policy", "sandbox; default-src 'none'; media-src 'self'; img-src 'self'");
    headers.set(
      "Content-Disposition",
      `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(name)}`
    );

    if (req.headers.get("if-none-match") === headers.get("ETag")) {
      return new NextResponse(null, { status: 304, headers });
    }

    let start = 0;
    let end = st.size - 1;
    let status = 200;

    const range = req.headers.get("range");
    if (range && st.size > 0) {
      const m = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
      if (!m || (m[1] === "" && m[2] === "")) {
        return new NextResponse(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${st.size}` },
        });
      }
      if (m[1] === "") {
        const suffix = Number(m[2]);
        start = Math.max(0, st.size - suffix);
      } else {
        start = Number(m[1]);
        if (m[2] !== "") end = Math.min(Number(m[2]), st.size - 1);
      }
      if (start > end || start >= st.size) {
        return new NextResponse(null, {
          status: 416,
          headers: { "Content-Range": `bytes */${st.size}` },
        });
      }
      status = 206;
      headers.set("Content-Range", `bytes ${start}-${end}/${st.size}`);
    }

    headers.set("Content-Length", String(st.size === 0 ? 0 : end - start + 1));

    if (st.size === 0) return new NextResponse(null, { status: 200, headers });

    const nodeStream = fs.createReadStream(abs, { start, end });
    // Abort file read if client disconnects (e.g., video seek)
    req.signal.addEventListener("abort", () => nodeStream.destroy());
    const web = Readable.toWeb(nodeStream) as unknown as ReadableStream;
    return new NextResponse(web, { status, headers });
  } catch (e) {
    return handleError(e);
  }
}
