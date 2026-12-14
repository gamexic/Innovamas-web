import { createReadStream, promises as fs } from "node:fs";
import { Readable } from "node:stream";
import {
  siteMediaAbsolutePath,
  siteMediaContentType,
} from "@/lib/site/media";

export const runtime = "nodejs";

/**
 * Fotos y videos públicos de la web (innovamascorp.com). No piden sesión: son
 * los mismos que ve cualquier visitante. Cada nombre es único y nunca se
 * reescribe, así que el navegador puede guardarlos un año.
 *
 * Los videos se entregan por partes (Range): Safari y los celulares no los
 * reproducen de otra forma.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ file: string }> },
) {
  const { file } = await params;
  const absPath = siteMediaAbsolutePath(file);
  if (!absPath) return new Response("No encontrado", { status: 404 });

  const info = await fs.stat(absPath).catch(() => null);
  if (!info?.isFile()) return new Response("No encontrado", { status: 404 });

  const size = info.size;
  const headers: Record<string, string> = {
    "Content-Type": siteMediaContentType(file),
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  };

  const range = parseRange(req.headers.get("range"), size);
  if (range === "invalid") {
    return new Response(null, {
      status: 416,
      headers: { ...headers, "Content-Range": `bytes */${size}` },
    });
  }

  const start = range?.start ?? 0;
  const end = range?.end ?? size - 1;
  const stream = createReadStream(absPath, { start, end });
  return new Response(Readable.toWeb(stream) as ReadableStream<Uint8Array>, {
    status: range ? 206 : 200,
    headers: {
      ...headers,
      "Content-Length": String(end - start + 1),
      ...(range ? { "Content-Range": `bytes ${start}-${end}/${size}` } : {}),
    },
  });
}

/** "bytes=0-1023", "bytes=500-" o "bytes=-500". Solo un tramo. */
function parseRange(
  header: string | null,
  size: number,
): { start: number; end: number } | null | "invalid" {
  if (!header) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (match[1] === "" && match[2] === "")) return "invalid";
  let start: number;
  let end: number;
  if (match[1] === "") {
    const suffix = Number(match[2]);
    if (suffix === 0) return "invalid";
    start = Math.max(0, size - suffix);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === "" ? size - 1 : Math.min(Number(match[2]), size - 1);
  }
  if (!Number.isSafeInteger(start) || start >= size || end < start) {
    return "invalid";
  }
  return { start, end };
}
