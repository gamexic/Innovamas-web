"use server";

import { revalidatePath } from "next/cache";
import { assertRole } from "@/lib/auth/guards";
import { logAudit } from "@/lib/repositories/audit";
import { parseSiteContent } from "@/lib/site/schema";
import {
  SiteVersionConflictError,
  getSiteRevision,
  listSiteRevisions,
  saveSiteContent,
  type SiteRevisionSummary,
} from "@/lib/site/repository";
import { SiteImageError, saveSiteImage, saveSiteVideo } from "@/lib/site/media";
import {
  SITE_EDITOR_DISABLED_ERROR,
  SITE_EDITOR_ENABLED,
} from "@/lib/site/feature";

export type SaveSiteResult =
  | {
      ok: true;
      version: number;
      content: string;
      revisions: SiteRevisionSummary[];
    }
  | { ok: false; error: string; conflict?: boolean };

const CONFLICT_MESSAGE =
  "Otra persona guardó cambios en la página web mientras editabas. Copia lo que cambiaste, recarga la página y vuelve a aplicarlo.";

function revalidateSite() {
  revalidatePath("/sitio", "layout");
  revalidatePath("/admin/pagina-web");
}

/** Guarda todo el contenido y lo publica de inmediato en innovamascorp.com. */
export async function saveSiteContentAction(input: {
  content: string;
  baseVersion: number;
  summary?: string;
}): Promise<SaveSiteResult> {
  const admin = await assertRole("ADMIN");
  if (!SITE_EDITOR_ENABLED)
    return { ok: false, error: SITE_EDITOR_DISABLED_ERROR };
  let raw: unknown;
  try {
    raw = JSON.parse(input.content);
  } catch {
    return {
      ok: false,
      error: "No se pudo leer lo que enviaste. Recarga la página.",
    };
  }
  const parsed = parseSiteContent(raw);
  if (!parsed.ok) return { ok: false, error: parsed.error };
  if (!Number.isInteger(input.baseVersion) || input.baseVersion < 0) {
    return { ok: false, error: "Recarga la página e inténtalo de nuevo." };
  }
  try {
    const saved = await saveSiteContent({
      content: parsed.data,
      baseVersion: input.baseVersion,
      userId: admin.id,
      summary: input.summary,
    });
    await logAudit("SITE_CONTENT_PUBLISHED", {
      userId: admin.id,
      entity: "SiteContent",
      entityId: "default",
      meta: { version: saved.version, summary: input.summary ?? null },
    });
    revalidateSite();
    return {
      ok: true,
      version: saved.version,
      // Con los enlaces de ciclos nuevos ya asignados: el editor los conserva.
      content: JSON.stringify(saved.content),
      revisions: await listSiteRevisions(),
    };
  } catch (error) {
    if (error instanceof SiteVersionConflictError) {
      return { ok: false, error: CONFLICT_MESSAGE, conflict: true };
    }
    console.error("[site-content:save-failed]", error);
    return {
      ok: false,
      error: "No se pudo guardar. Revisa tu conexión e inténtalo otra vez.",
    };
  }
}

/** Devuelve una versión anterior para cargarla en el editor (sin publicarla). */
export async function loadSiteRevisionAction(
  id: string,
): Promise<{ ok: true; content: string } | { ok: false; error: string }> {
  await assertRole("ADMIN");
  if (!SITE_EDITOR_ENABLED)
    return { ok: false, error: SITE_EDITOR_DISABLED_ERROR };
  if (typeof id !== "string" || id.length > 64) {
    return { ok: false, error: "Versión no válida." };
  }
  const revision = await getSiteRevision(id);
  if (!revision) {
    return { ok: false, error: "Esa versión ya no está disponible." };
  }
  if (!revision.ok) return { ok: false, error: revision.error };
  return { ok: true, content: JSON.stringify(revision.content) };
}

function looksLikeVideo(file: File): boolean {
  return (
    file.type.startsWith("video/") || /\.(mp4|m4v|mov|webm)$/i.test(file.name)
  );
}

/**
 * Sube una foto o un video para la web y devuelve su dirección.
 * `kind` = "image" en los espacios que solo aceptan foto (los logos).
 */
export async function uploadSiteMediaAction(
  formData: FormData,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const admin = await assertRole("ADMIN");
  if (!SITE_EDITOR_ENABLED)
    return { ok: false, error: SITE_EDITOR_DISABLED_ERROR };
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { ok: false, error: "Elige una foto o un video." };
  }
  const onlyImage = formData.get("kind") === "image";
  const isVideo = looksLikeVideo(file);
  if (isVideo && onlyImage) {
    return { ok: false, error: "Aquí solo va una foto (JPG, PNG o WebP)." };
  }
  try {
    const saved = isVideo ? await saveSiteVideo(file) : await saveSiteImage(file);
    await logAudit(isVideo ? "SITE_VIDEO_UPLOADED" : "SITE_IMAGE_UPLOADED", {
      userId: admin.id,
      entity: "SiteContent",
      entityId: "default",
      meta: { url: saved.url, bytes: saved.bytes },
    });
    return { ok: true, url: saved.url };
  } catch (error) {
    if (error instanceof SiteImageError)
      return { ok: false, error: error.message };
    console.error("[site-media:upload-failed]", error);
    return {
      ok: false,
      error: isVideo
        ? "No se pudo subir el video. Inténtalo otra vez."
        : "No se pudo subir la foto. Inténtalo otra vez.",
    };
  }
}
