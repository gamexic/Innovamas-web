/**
 * Deja la web publicada igual a la del zip después de la primera puesta en
 * marcha, sin tocar lo que el administrador ya cambió desde el aula:
 *
 *  1. Fotos en calidad original: las fotos que el importador copió como WebP
 *     (y las que sigan en Cloudinary) se vuelven a bajar y se guardan tal cual,
 *     el mismo archivo. Solo se cambian las que siguen siendo las importadas;
 *     una foto que el administrador subió o cambió se queda como está.
 *  2. Textos: solo los campos que siguen con el texto inicial anterior pasan al
 *     texto del zip (saltos de línea de los títulos, horario del pie, nombres de
 *     la lista «Ciclo de interés», etc.). Lo que alguien editó no se toca.
 *
 * Uso (en el servidor, desde la carpeta del aula activa):
 *   npx tsx scripts/upgrade-site-zip.ts            # solo muestra qué haría
 *   npx tsx scripts/upgrade-site-zip.ts --apply    # baja, guarda y publica
 *
 * Publica una versión nueva; desde «Página web › Historial» se puede volver a
 * la anterior. Es seguro repetirlo: si ya no queda nada por cambiar, no publica.
 */
/* eslint-disable @typescript-eslint/no-explicit-any -- el documento se recorre como JSON */
import { loadEnvConfig } from "@next/env";
import type { Prisma } from "@prisma/client";

loadEnvConfig(process.cwd());

const CLOUDINARY = /^https:\/\/res\.cloudinary\.com\/[^\s"'<>]+$/i;
const VIDEO = /\.(mp4|webm)(?:[?#].*)?$/i;
const IMPORTED_WEBP = /^\/api\/sitio\/media\/[0-9a-f-]{36}\.webp$/;
const IMPORT_SUMMARY = "Imágenes copiadas de Cloudinary al servidor";

type Json = unknown;

/** Recorre dos documentos con la misma forma y avisa de cada par de textos. */
function walkPair(a: Json, b: Json, visit: (a: string, b: string) => void) {
  if (typeof a === "string" && typeof b === "string") {
    visit(a, b);
    return;
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    a.forEach((item, i) => walkPair(item, b[i], visit));
    return;
  }
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const key of Object.keys(a)) {
      walkPair((a as Record<string, Json>)[key], (b as Record<string, Json>)[key], visit);
    }
  }
}

function mapStrings(node: Json, fn: (value: string) => string): Json {
  if (typeof node === "string") return fn(node);
  if (Array.isArray(node)) return node.map((item) => mapStrings(item, fn));
  if (node && typeof node === "object") {
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, mapStrings(v, fn)]));
  }
  return node;
}

async function download(url: string): Promise<Buffer> {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000), redirect: "follow" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return Buffer.from(await response.arrayBuffer());
}

/** Campo que pasa del texto inicial anterior al del zip, solo si nadie lo cambió. */
interface TextPatch {
  label: string;
  get: (c: Record<string, any>) => { holder: Record<string, any>; key: string } | null;
  from: string;
  to: string;
}

function byId(list: unknown, id: string): Record<string, unknown> | null {
  if (!Array.isArray(list)) return null;
  return (list.find((item) => item && typeof item === "object" && (item as { id?: string }).id === id) ??
    null) as Record<string, unknown> | null;
}

const TEXT_PATCHES: TextPatch[] = [
  {
    label: "Mensaje de WhatsApp (el zip abre el chat sin texto)",
    get: (c) => ({ holder: c.contact, key: "whatsappMessage" }),
    from: "Hola, quiero información sobre los ciclos de Innovamas.",
    to: "",
  },
  {
    label: "Horario de contacto",
    get: (c) => ({ holder: c.contact, key: "hoursTime" }),
    from: "8:00 a.m. - 4:00 p.m.",
    to: "8:00 am - 4:00 pm",
  },
  {
    label: "Días del horario del pie",
    get: (c) => ({ holder: c.footer, key: "hoursDays" }),
    from: "",
    to: "Lunes - Sábado",
  },
  {
    label: "Horas del horario del pie",
    get: (c) => ({ holder: c.footer, key: "hoursTime" }),
    from: "",
    to: "8:00 AM - 4:00 PM",
  },
  ...(
    [
      ["excelencia", "Excelencia Académica", "Excelencia\nAcadémica"],
      ["integral", "Preparación Integral", "Preparación\nIntegral"],
      ["equipo", "Educación en Equipo", "Educación\nen Equipo"],
    ] as const
  ).map(([id, from, to]) => ({
    label: `Título del pilar «${from}»`,
    get: (c: Record<string, any>) => {
      const item = byId(c.home?.pillars?.items, id);
      return item ? { holder: item, key: "title" } : null;
    },
    from,
    to,
  })),
  ...(
    [
      ["docentes", "Docentes calificados", "Docentes\ncalificados"],
      ["asesoria", "Asesoría psico pedagógica", "Asesoría\npsico\npedagógica"],
      ["material", "Material didáctico", "Material\ndidáctico"],
      ["simulacros", "Simulacros tipo examen", "Simulacros\ntipo examen"],
    ] as const
  ).map(([id, from, to]) => ({
    label: `Frase de «¿Qué te ofrecemos?» «${from}»`,
    get: (c: Record<string, any>) => {
      const item = byId(c.home?.offer?.items, id);
      return item ? { holder: item, key: "text" } : null;
    },
    from,
    to,
  })),
  ...(
    [
      ["unmsm", "San Marcos (UNMSM)"],
      ["unfv", "Villarreal (UNFV)"],
    ] as const
  ).map(([id, to]) => ({
    label: `Nombre en «Ciclo de interés» (${to})`,
    get: (c: Record<string, any>) => {
      const item = byId(c.universities, id);
      return item ? { holder: item, key: "formName" } : null;
    },
    from: "",
    to,
  })),
  {
    label: "Menú CICLOS de la computadora: «Repaso Intensivo San Marcos» primero, como en el zip",
    get: (c) => {
      const university = byId(c.universities, "unmsm");
      if (!university || !byId(university.items, "sm-repaso")) return null;
      return { holder: university, key: "menuFirst" };
    },
    from: "",
    to: "sm-repaso",
  },
  {
    label: "Color de la clase «Funciones y Gráficas»",
    get: (c) => {
      const item = byId(c.resources?.videos, "funciones");
      return item ? { holder: item, key: "color" } : null;
    },
    from: "azul",
    to: "celeste",
  },
];

async function main() {
  const apply = process.argv.includes("--apply");
  const { prisma } = await import("../src/lib/db/prisma");
  const { DEFAULT_SITE_CONTENT } = await import("../src/lib/site/defaults");
  const { isLegacySiteContent, parseSiteContent } = await import("../src/lib/site/schema");
  const { saveSiteImageBuffer } = await import("../src/lib/site/image-store");

  try {
    const row = await prisma.siteContent.findUnique({ where: { id: "default" } });
    if (!row || isLegacySiteContent(row.data)) {
      console.log("Todavía no hay una web nueva publicada. Corre antes: npm run site:import-images -- --apply");
      process.exitCode = 1;
      return;
    }
    const parsed = parseSiteContent(row.data);
    if (!parsed.ok) throw new Error("El contenido publicado no es válido; revísalo en el aula antes de seguir.");
    const version = row.version;
    let next = structuredClone(parsed.data) as unknown as Record<string, any>;

    // 1. Qué WebP salió de qué foto de Cloudinary (según las versiones del importador).
    const imports = await prisma.siteContentRevision.findMany({
      where: { summary: IMPORT_SUMMARY },
      select: { data: true },
    });
    const sourceOf = new Map<string, string>();
    for (const revision of imports) {
      walkPair(revision.data, DEFAULT_SITE_CONTENT, (value, original) => {
        if (IMPORTED_WEBP.test(value) && CLOUDINARY.test(original) && !VIDEO.test(original)) {
          sourceOf.set(value, original);
        }
      });
    }

    // Fotos de la web publicada que siguen siendo las importadas o de Cloudinary.
    const pending = new Map<string, string>(); // dirección actual → original en Cloudinary
    mapStrings(next, (value) => {
      if (sourceOf.has(value)) pending.set(value, sourceOf.get(value)!);
      else if (CLOUDINARY.test(value) && !VIDEO.test(value)) pending.set(value, value);
      return value;
    });

    // 2. Textos que siguen con el texto inicial anterior.
    const textChanges: string[] = [];
    for (const patch of TEXT_PATCHES) {
      const target = patch.get(next);
      if (!target || !target.holder) continue;
      const current = target.holder[target.key] ?? "";
      if (current === patch.from) {
        textChanges.push(patch.label);
        if (apply) target.holder[target.key] = patch.to;
      }
    }

    console.log(`Versión publicada: ${version}`);
    console.log(`Fotos que pasan a calidad original: ${pending.size}`);
    console.log(`Textos que pasan al del zip: ${textChanges.length}`);
    for (const label of textChanges) console.log("  ·", label);
    if (!apply) {
      for (const [current, original] of pending) console.log(`  · ${current} ← ${original}`);
      console.log("\nNo se cambió nada. Para aplicarlo y publicar: --apply");
      return;
    }

    const replaced = new Map<string, string>();
    const saved = new Map<string, string>(); // original → dirección nueva
    const failed: string[] = [];
    let bytes = 0;
    for (const [current, original] of pending) {
      try {
        let url = saved.get(original);
        if (!url) {
          const file = await saveSiteImageBuffer(await download(original), { keepOriginal: true });
          url = file.url;
          saved.set(original, url);
          bytes += file.bytes;
          console.log(`  ✓ ${original} → ${url} (${Math.round(file.bytes / 1024)} KB, ${file.width}×${file.height})`);
        }
        replaced.set(current, url);
      } catch (error) {
        failed.push(original);
        console.log(`  ✗ ${original}: ${(error as Error).message}`);
      }
    }

    if (replaced.size === 0 && textChanges.length === 0) {
      console.log("No quedaba nada por cambiar. No se publicó nada.");
      if (failed.length) process.exitCode = 2;
      return;
    }

    next = mapStrings(next, (value) => replaced.get(value) ?? value) as Record<string, any>;
    const result = parseSiteContent(next);
    if (!result.ok) throw new Error(`El resultado no es válido: ${result.error}`);
    const data = result.data as unknown as Prisma.InputJsonValue;

    await prisma.$transaction(async (tx) => {
      const now = await tx.siteContent.findUnique({ where: { id: "default" }, select: { version: true } });
      if (now?.version !== version) {
        throw new Error("Alguien publicó mientras se preparaba el cambio. Vuelve a correr el script.");
      }
      await tx.siteContent.update({
        where: { id: "default", version },
        data: { data, version: version + 1 },
      });
      await tx.siteContentRevision.create({
        data: {
          data,
          version: version + 1,
          summary: "Web igual al zip: fotos en calidad original y textos",
        },
      });
    });
    console.log(
      `\nListo: ${replaced.size} fotos en calidad original (${(bytes / 1024 / 1024).toFixed(1)} MB) y ${textChanges.length} textos, publicados en la versión ${version + 1}.`,
    );
    if (failed.length) {
      console.log(`Quedaron ${failed.length} fotos como estaban; puedes volver a correr el script.`);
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
