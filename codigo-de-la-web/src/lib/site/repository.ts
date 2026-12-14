import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import { DEFAULT_SITE_CONTENT } from "./defaults";
import {
  isLegacySiteContent,
  parseSiteContent,
  SITE_SCHEMA_VERSION,
  type SiteContent,
} from "./schema";
import { assignCycleSlugs } from "./slugs";

/**
 * Única puerta a la base para el contenido de la web pública.
 *
 * La web se visita mucho más de lo que se edita, así que el documento se guarda
 * en memoria unos segundos. Al guardar desde el aula se reemplaza al instante,
 * por eso los cambios se ven en la web en cuanto se pulsa «Guardar y publicar».
 */

const ROW_ID = "default";
const CACHE_TTL_MS = 30_000;
export const MAX_REVISIONS = 30;

export interface StoredSiteContent {
  content: SiteContent;
  version: number;
  updatedAt: Date | null;
  updatedById: string | null;
  /**
   * true si se muestra el contenido inicial (la web de julio de 2026): nadie
   * guardó todavía o lo guardado es de la web anterior.
   */
  isDefault: boolean;
}

const memo = globalThis as unknown as {
  __siteContent?: { value: StoredSiteContent; exp: number };
};

function defaultStored(): StoredSiteContent {
  return {
    content: structuredClone(DEFAULT_SITE_CONTENT),
    version: 0,
    updatedAt: null,
    updatedById: null,
    isDefault: true,
  };
}

/** Lee el contenido sin caché (panel de administración). */
export async function readSiteContent(): Promise<StoredSiteContent> {
  const row = await prisma.siteContent.findUnique({ where: { id: ROW_ID } });
  if (!row) return defaultStored();
  if (isLegacySiteContent(row.data)) {
    // Contenido de la web anterior (marzo de 2026): la web nueva lo reemplaza
    // por el contenido inicial. Se conserva la versión para poder guardar.
    return { ...defaultStored(), version: row.version };
  }
  const parsed = parseSiteContent(row.data);
  if (!parsed.ok) {
    // Un documento inválido no debe tumbar la web: se avisa en el log y se
    // muestra el contenido inicial hasta que alguien guarde uno correcto.
    console.error("[site-content:invalid]", parsed.error, parsed.path);
    return { ...defaultStored(), version: row.version };
  }
  return {
    content: parsed.data,
    version: row.version,
    updatedAt: row.updatedAt,
    updatedById: row.updatedById,
    isDefault: false,
  };
}

/** Contenido para la web pública (con caché corta y sin romperse si falla la base). */
export async function getPublishedSiteContent(): Promise<SiteContent> {
  const cached = memo.__siteContent;
  if (cached && cached.exp > Date.now()) return cached.value.content;
  try {
    const value = await readSiteContent();
    memo.__siteContent = { value, exp: Date.now() + CACHE_TTL_MS };
    return value.content;
  } catch (error) {
    console.error("[site-content:read-failed]", error);
    // Si la base no responde se sirve lo último conocido o el contenido inicial.
    return cached?.value.content ?? structuredClone(DEFAULT_SITE_CONTENT);
  }
}

export function clearSiteContentCache() {
  memo.__siteContent = undefined;
}

export class SiteVersionConflictError extends Error {
  constructor() {
    super("version-conflict");
  }
}

/**
 * Guarda y publica. `baseVersion` es la versión que el administrador tenía
 * abierta: si otra persona guardó antes, no se pisa su trabajo.
 */
export async function saveSiteContent(input: {
  content: SiteContent;
  baseVersion: number;
  userId: string;
  summary?: string;
}): Promise<StoredSiteContent> {
  const content = assignCycleSlugs(input.content);
  const data = content as unknown as Prisma.InputJsonValue;

  const saved = await prisma
    .$transaction(async (tx) => {
      const current = await tx.siteContent.findUnique({
        where: { id: ROW_ID },
        select: { version: true },
      });
      const currentVersion = current?.version ?? 0;
      if (currentVersion !== input.baseVersion) {
        throw new SiteVersionConflictError();
      }
      const nextVersion = currentVersion + 1;
      if (!current) {
        // Primera publicación: se guarda también el contenido original para
        // poder volver a él desde el historial.
        await tx.siteContentRevision.create({
          data: {
            data: assignCycleSlugs(
              structuredClone(DEFAULT_SITE_CONTENT),
            ) as unknown as Prisma.InputJsonValue,
            version: 0,
            summary: "Contenido original de la web",
            createdById: null,
          },
        });
      }
      const row = current
        ? await tx.siteContent.update({
            where: { id: ROW_ID, version: currentVersion },
            data: { data, version: nextVersion, updatedById: input.userId },
          })
        : await tx.siteContent.create({
            data: {
              id: ROW_ID,
              data,
              version: nextVersion,
              updatedById: input.userId,
            },
          });
      await tx.siteContentRevision.create({
        data: {
          data,
          version: nextVersion,
          summary: input.summary?.slice(0, 200) ?? null,
          createdById: input.userId,
        },
      });
      const old = await tx.siteContentRevision.findMany({
        orderBy: [{ createdAt: "desc" }, { version: "desc" }],
        skip: MAX_REVISIONS,
        select: { id: true },
      });
      if (old.length > 0) {
        await tx.siteContentRevision.deleteMany({
          where: { id: { in: old.map((r) => r.id) } },
        });
      }
      return row;
    })
    .catch((error: unknown) => {
      // Dos publicaciones al mismo tiempo: la segunda no encuentra la versión
      // esperada (P2025) o choca al crear la primera fila (P2002).
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        (error.code === "P2025" || error.code === "P2002")
      ) {
        throw new SiteVersionConflictError();
      }
      throw error;
    });

  const value: StoredSiteContent = {
    content,
    version: saved.version,
    updatedAt: saved.updatedAt,
    updatedById: saved.updatedById,
    isDefault: false,
  };
  memo.__siteContent = { value, exp: Date.now() + CACHE_TTL_MS };
  return value;
}

export interface SiteRevisionSummary {
  id: string;
  version: number;
  summary: string | null;
  createdAt: Date;
  createdByName: string | null;
  /** false: es de la web anterior (marzo de 2026) y ya no se puede abrir. */
  openable: boolean;
}

export async function listSiteRevisions(
  limit = MAX_REVISIONS,
): Promise<SiteRevisionSummary[]> {
  const rows = await prisma.siteContentRevision.findMany({
    orderBy: [{ createdAt: "desc" }, { version: "desc" }],
    take: limit,
    select: {
      id: true,
      version: true,
      summary: true,
      createdAt: true,
      createdById: true,
    },
  });
  const current = rows.length
    ? await prisma.siteContentRevision.findMany({
        where: {
          id: { in: rows.map((r) => r.id) },
          data: { path: ["schemaVersion"], equals: SITE_SCHEMA_VERSION },
        },
        select: { id: true },
      })
    : [];
  const openable = new Set(current.map((r) => r.id));
  const ids = [...new Set(rows.map((r) => r.createdById).filter(Boolean))];
  const users = ids.length
    ? await prisma.user.findMany({
        where: { id: { in: ids as string[] } },
        select: { id: true, firstName: true, lastName: true },
      })
    : [];
  const names = new Map(
    users.map((u) => [u.id, `${u.firstName} ${u.lastName}`.trim()]),
  );
  return rows.map((r) => ({
    id: r.id,
    version: r.version,
    summary: r.summary,
    createdAt: r.createdAt,
    createdByName: r.createdById ? (names.get(r.createdById) ?? null) : null,
    openable: openable.has(r.id),
  }));
}

export async function getSiteRevision(
  id: string,
): Promise<{ ok: true; content: SiteContent } | { ok: false; error: string } | null> {
  const row = await prisma.siteContentRevision.findUnique({ where: { id } });
  if (!row) return null;
  const parsed = parseSiteContent(row.data);
  return parsed.ok
    ? { ok: true, content: parsed.data }
    : { ok: false, error: parsed.error };
}

const MEDIA_FILE_IN_TEXT =
  /\/api\/sitio\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(?:jpg|png|webp|mp4|webm))/g;

/**
 * Nombres de las fotos y videos subidos que usa la web publicada o alguna
 * versión del historial. Los demás se pueden borrar sin que nada se rompa.
 */
export async function listReferencedSiteImages(): Promise<Set<string>> {
  const [current, revisions] = await Promise.all([
    prisma.siteContent.findUnique({ where: { id: ROW_ID }, select: { data: true } }),
    prisma.siteContentRevision.findMany({ select: { data: true } }),
  ]);
  const names = new Set<string>();
  for (const row of [current, ...revisions]) {
    if (!row) continue;
    for (const match of JSON.stringify(row.data).matchAll(MEDIA_FILE_IN_TEXT)) {
      names.add(match[1]);
    }
  }
  return names;
}
