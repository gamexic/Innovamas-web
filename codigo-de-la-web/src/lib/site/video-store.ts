import "server-only";
import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileTypeFromBuffer } from "file-type";
import {
  FileInspectionError,
  scanStoredFileAntivirus,
} from "@/lib/storage/file-inspection";
import { SITE_MEDIA_PREFIX } from "./schema";
import { SiteImageError, siteMediaDir } from "./image-store";

/**
 * Videos cortos de la web pública (carrusel del inicio, fotos de las páginas
 * de ciclos, etc.). Se guardan tal cual, sin volver a procesarlos, pero solo
 * después de comprobar que de verdad son un video y de pasar el antivirus.
 *
 * El servidor acepta subidas de hasta 25 MB (nginx), por eso el límite es 24.
 */

export const MAX_SITE_VIDEO_BYTES = 24 * 1024 * 1024;

/** Tipo real del archivo → extensión con la que se guarda. */
const VIDEO_TYPES: Record<string, "mp4" | "webm"> = {
  "video/mp4": "mp4",
  "video/x-m4v": "mp4",
  // Videos del iPhone (.mov): el navegador los reproduce como MP4.
  "video/quicktime": "mp4",
  "video/webm": "webm",
};

export interface SavedSiteVideo {
  url: string;
  bytes: number;
}

export async function saveSiteVideo(file: File): Promise<SavedSiteVideo> {
  if (!file || file.size === 0) {
    throw new SiteImageError("Elige un video.");
  }
  if (file.size > MAX_SITE_VIDEO_BYTES) {
    throw new SiteImageError(
      "El video pesa más de 24 MB. Usa uno más corto o expórtalo en menor calidad.",
    );
  }
  const data = Buffer.from(await file.arrayBuffer());
  const type = await fileTypeFromBuffer(data.subarray(0, 4100));
  const ext = type ? VIDEO_TYPES[type.mime] : undefined;
  if (!ext) {
    throw new SiteImageError(
      "Ese archivo no es un video que la web pueda mostrar. Usa un video MP4 o MOV.",
    );
  }

  const dir = siteMediaDir();
  await fs.mkdir(dir, { recursive: true });
  const id = randomUUID();
  // Mientras se revisa lleva otro nombre: nadie puede verlo todavía.
  const partial = path.join(dir, `${id}.part`);
  await fs.writeFile(partial, data);
  try {
    await scanStoredFileAntivirus(partial);
  } catch (error) {
    await fs.unlink(partial).catch(() => undefined);
    if (error instanceof FileInspectionError) {
      throw new SiteImageError(
        error.code === "SCANNER_UNAVAILABLE"
          ? "No se pudo revisar el video en este momento. Inténtalo en unos minutos."
          : "El antivirus no dejó subir ese video.",
      );
    }
    throw error;
  }
  const fileName = `${id}.${ext}`;
  await fs.rename(partial, path.join(dir, fileName));
  return { url: `${SITE_MEDIA_PREFIX}${fileName}`, bytes: data.length };
}
