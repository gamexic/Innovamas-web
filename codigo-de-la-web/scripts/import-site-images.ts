/**
 * Copia al servidor las imágenes de la web que todavía están en internet
 * (Cloudinary de la web anterior) y publica una versión nueva que ya las usa
 * desde /api/sitio/media/. Así la web deja de depender de otra cuenta.
 *
 * Uso (en el servidor o en local, desde la carpeta del aula):
 *   npx tsx scripts/import-site-images.ts            # solo muestra qué haría
 *   npx tsx scripts/import-site-images.ts --apply    # descarga, guarda y publica
 *
 * Cada foto se guarda tal cual (el mismo archivo, sin convertirla ni achicarla).
 * Es seguro repetirlo: lo que ya está en el servidor no se vuelve a bajar. Si
 * una imagen no se puede bajar, se deja el enlace de antes y se avisa. Desde
 * «Página web › Historial» se puede volver a la versión anterior.
 */
import { loadEnvConfig } from "@next/env";
import type { Prisma } from "@prisma/client";

loadEnvConfig(process.cwd());

/** Fotos que todavía están en Cloudinary (las de la web anterior y la del zip). */
const EXTERNAL_IMAGE = /^https:\/\/res\.cloudinary\.com\/[^\s"'<>]+$/i;
const VIDEO = /\.(mp4|webm)(?:[?#].*)?$/i;

/** Recorre el documento y llama a `visit` por cada foto externa que encuentre. */
function walk(node: unknown, visit: (url: string) => string): unknown {
  if (typeof node === "string") {
    return EXTERNAL_IMAGE.test(node) && !VIDEO.test(node) ? visit(node) : node;
  }
  if (Array.isArray(node)) return node.map((item) => walk(item, visit));
  if (node && typeof node === "object") {
    return Object.fromEntries(
      Object.entries(node).map(([key, value]) => [key, walk(value, visit)]),
    );
  }
  return node;
}

async function download(url: string): Promise<Buffer> {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000), redirect: "follow" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

async function main() {
  const apply = process.argv.includes("--apply");
  const { prisma } = await import("../src/lib/db/prisma");
  const { DEFAULT_SITE_CONTENT } = await import("../src/lib/site/defaults");
  const { isLegacySiteContent, parseSiteContent } = await import("../src/lib/site/schema");
  const { assignCycleSlugs } = await import("../src/lib/site/slugs");
  const { saveSiteImageBuffer } = await import("../src/lib/site/image-store");

  try {
    const row = await prisma.siteContent.findUnique({ where: { id: "default" } });
    // Lo publicado con la web anterior (marzo de 2026) no se puede abrir en la
    // web nueva: se parte del contenido inicial, que es la copia del zip.
    const legacy = !!row && isLegacySiteContent(row.data);
    const base = row && !legacy ? parseSiteContent(row.data) : null;
    if (base && !base.ok) {
      throw new Error("El contenido guardado no es válido; revísalo en el aula antes de importar.");
    }
    const current = base?.ok
      ? base.data
      : assignCycleSlugs(structuredClone(DEFAULT_SITE_CONTENT));
    const version = row?.version ?? 0;
    if (legacy) {
      console.log(
        `Lo publicado (versión ${version}) es de la web anterior: se parte de la web nueva.`,
      );
    }

    const urls = new Set<string>();
    walk(current, (url) => {
      urls.add(url);
      return url;
    });
    console.log(`Fotos externas encontradas: ${urls.size}`);
    if (!apply) {
      for (const url of urls) console.log("  ·", url);
      console.log("\nNo se cambió nada. Para copiarlas y publicar: --apply");
      return;
    }

    const replaced = new Map<string, string>();
    const failed: string[] = [];
    let bytes = 0;
    for (const url of urls) {
      try {
        const saved = await saveSiteImageBuffer(await download(url), { keepOriginal: true });
        replaced.set(url, saved.url);
        bytes += saved.bytes;
        console.log(`  ✓ ${url} → ${saved.url} (${Math.round(saved.bytes / 1024)} KB)`);
      } catch (error) {
        failed.push(url);
        console.log(`  ✗ ${url}: ${(error as Error).message}`);
      }
    }
    if (replaced.size === 0) {
      console.log("No se pudo copiar ninguna imagen. No se publicó nada.");
      process.exitCode = 1;
      return;
    }

    const next = walk(current, (url) => replaced.get(url) ?? url);
    const parsed = parseSiteContent(next);
    if (!parsed.ok) throw new Error(`El resultado no es válido: ${parsed.error}`);
    const data = parsed.data as unknown as Prisma.InputJsonValue;

    await prisma.$transaction(async (tx) => {
      const now = await tx.siteContent.findUnique({ where: { id: "default" }, select: { version: true } });
      if ((now?.version ?? 0) !== version) {
        throw new Error("Alguien publicó mientras se copiaban las imágenes. Vuelve a correr el script.");
      }
      if (!now) {
        await tx.siteContentRevision.create({
          data: {
            data: current as unknown as Prisma.InputJsonValue,
            version: 0,
            summary: "Contenido original de la web",
          },
        });
        await tx.siteContent.create({ data: { id: "default", data, version: 1 } });
      } else {
        await tx.siteContent.update({
          where: { id: "default", version },
          data: { data, version: version + 1 },
        });
      }
      await tx.siteContentRevision.create({
        data: {
          data,
          version: version + 1,
          summary: "Imágenes copiadas de Cloudinary al servidor",
        },
      });
    });
    console.log(
      `\nListo: ${replaced.size} imágenes copiadas (${(bytes / 1024 / 1024).toFixed(1)} MB) y publicadas en la versión ${version + 1}.`,
    );
    if (failed.length) {
      console.log(`Quedaron ${failed.length} con su enlace anterior; puedes volver a correr el script.`);
      process.exitCode = 2;
    }
    console.log("La web lo muestra en menos de 30 segundos (o al reiniciar la app).");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error("No se pudo terminar:", (error as Error).message);
  process.exit(1);
});
