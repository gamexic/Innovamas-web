import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import sharp, { type Metadata } from "sharp";
import { fileTypeFromBuffer } from "file-type";
import { UPLOAD_DIR } from "@/lib/storage/paths";
import { SITE_MEDIA_PREFIX } from "./schema";

/**
 * (Sin "server-only" para que también lo use scripts/import-site-images.ts;
 * la app lo importa desde ./media.)
 *
 * Fotos y videos de la web pública (banners, fotos de sedes, historias…).
 *
 * Se guardan en uploads/sitio/ (la misma carpeta persistente que respalda el
 * servidor cada noche). Las fotos se guardan tal cual llegan (mismo archivo,
 * misma calidad) cuando son JPG, PNG o WebP de hasta 3840 px y 8 MB sin datos
 * ocultos de la cámara. Si traen esos datos (ubicación GPS, etc.), son más
 * grandes o vienen en otro formato, se vuelven a dibujar en alta calidad sin
 * esos datos. Los videos (video-store.ts) se guardan tal cual después de pasar
 * el antivirus.
 */

export const SITE_MEDIA_DIR = "sitio";
export const MAX_SITE_IMAGE_BYTES = 20 * 1024 * 1024;
/** Lado más largo que se guarda tal cual; si es más grande se achica a esto. */
const MAX_SIDE = 3840;
/** Foto más pesada que se guarda tal cual (8 MB); si pesa más se vuelve a dibujar. */
const MAX_ORIGINAL_BYTES = 8 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
/** Formato de sharp → extensión con la que se guarda la foto tal cual. */
const KEEP_FORMATS: Record<string, "jpg" | "png" | "webp"> = { jpeg: "jpg", png: "png", webp: "webp" };
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
/** Fotos (.jpg, .png, .webp) y videos (.mp4, .webm) ya revisados. */
const FILE_RE = new RegExp(`^${UUID}\\.(jpg|png|webp|mp4|webm)$`);
/** Video que se está subiendo o revisando (si quedó a medias, se borra). */
export const PART_RE = new RegExp(`^${UUID}\\.part$`);

const CONTENT_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  mp4: "video/mp4",
  webm: "video/webm",
};

export class SiteImageError extends Error {}

export function siteMediaAbsolutePath(fileName: string): string | null {
  if (!FILE_RE.test(fileName)) return null;
  return path.join(
    /* turbopackIgnore: true */ UPLOAD_DIR,
    SITE_MEDIA_DIR,
    fileName,
  );
}

/** "image/webp", "video/mp4"… según la extensión del nombre ya validado. */
export function siteMediaContentType(fileName: string): string {
  const ext = fileName.slice(fileName.lastIndexOf(".") + 1).toLowerCase();
  return CONTENT_TYPES[ext] ?? "application/octet-stream";
}

export function siteMediaDir(): string {
  return path.join(/* turbopackIgnore: true */ UPLOAD_DIR, SITE_MEDIA_DIR);
}

export interface SavedSiteImage {
  url: string;
  width: number;
  height: number;
  bytes: number;
}

export async function saveSiteImage(file: File): Promise<SavedSiteImage> {
  if (!file || file.size === 0) {
    throw new SiteImageError("Elige una imagen.");
  }
  return saveSiteImageBuffer(Buffer.from(await file.arrayBuffer()));
}

/**
 * Igual que saveSiteImage, a partir de los bytes. Con `keepOriginal` (lo usa el
 * importador de las fotos de la web anterior) la foto se guarda siempre tal
 * cual si es JPG, PNG o WebP.
 */
export async function saveSiteImageBuffer(
  input: Buffer,
  options: { keepOriginal?: boolean } = {},
): Promise<SavedSiteImage> {
  if (input.length === 0) {
    throw new SiteImageError("Elige una imagen.");
  }
  if (input.length > MAX_SITE_IMAGE_BYTES) {
    throw new SiteImageError(
      "La imagen pesa más de 20 MB. Expórtala más liviana e inténtalo de nuevo.",
    );
  }
  const type = await fileTypeFromBuffer(input);
  if (!type || !ALLOWED.has(type.mime)) {
    if (type?.mime === "image/heic" || type?.mime === "image/heif") {
      throw new SiteImageError(
        "Las fotos HEIC del iPhone no se pueden usar tal cual. Ábrela en tu Mac y expórtala como JPG, o súbela desde el iPhone (ahí se convierte sola).",
      );
    }
    throw new SiteImageError(
      "Ese archivo no es una imagen válida. Usa JPG, PNG o WebP.",
    );
  }

  let meta: Metadata;
  try {
    meta = await sharp(input, { limitInputPixels: 120_000_000 }).metadata();
    // Se dibuja una copia mínima para comprobar que la foto se abre entera.
    await sharp(input, { limitInputPixels: 120_000_000 }).resize(16).toBuffer();
  } catch {
    throw new SiteImageError(
      "No se pudo leer la imagen. Prueba guardarla otra vez como JPG o PNG.",
    );
  }

  const keepExt = meta.format ? KEEP_FORMATS[meta.format] : undefined;
  const width = meta.width ?? 0;
  const height = meta.height ?? 0;
  const clean = !meta.exif && !meta.xmp && !meta.iptc;
  const fits = width <= MAX_SIDE && height <= MAX_SIDE && input.length <= MAX_ORIGINAL_BYTES;
  const keep = !!keepExt && (options.keepOriginal || (clean && fits));

  let data: Buffer;
  let ext: string;
  let info: { width: number; height: number };
  if (keep && keepExt) {
    data = input;
    ext = keepExt;
    info = { width, height };
  } else {
    try {
      const image = sharp(input, { limitInputPixels: 120_000_000 })
        .rotate()
        .resize({ width: MAX_SIDE, height: MAX_SIDE, fit: "inside", withoutEnlargement: true });
      const output =
        meta.format === "jpeg"
          ? await image.jpeg({ quality: 90, mozjpeg: true }).toBuffer({ resolveWithObject: true })
          : meta.format === "png"
            ? await image.png({ compressionLevel: 9 }).toBuffer({ resolveWithObject: true })
            : await image.webp({ quality: 90, effort: 4 }).toBuffer({ resolveWithObject: true });
      data = output.data;
      ext = meta.format === "jpeg" ? "jpg" : meta.format === "png" ? "png" : "webp";
      info = { width: output.info.width, height: output.info.height };
    } catch {
      throw new SiteImageError(
        "No se pudo leer la imagen. Prueba guardarla otra vez como JPG o PNG.",
      );
    }
  }

  const fileName = `${randomUUID()}.${ext}`;
  const absDir = path.join(
    /* turbopackIgnore: true */ UPLOAD_DIR,
    SITE_MEDIA_DIR,
  );
  await fs.mkdir(absDir, { recursive: true });
  await fs.writeFile(path.join(absDir, fileName), data);
  return {
    url: `${SITE_MEDIA_PREFIX}${fileName}`,
    width: info.width,
    height: info.height,
    bytes: data.length,
  };
}

/** Una foto o video recién subido puede tardar en publicarse: se respeta 2 días. */
export const SITE_IMAGE_GRACE_MS = 48 * 60 * 60 * 1000;
/** Un video que quedó a medias (se cortó la subida o el antivirus) se borra en 1 hora. */
const PART_GRACE_MS = 60 * 60 * 1000;

export interface SiteImageUsage {
  files: number;
  bytes: number;
  missing: string[];
}

/** Cuántas fotos y videos hay en disco, cuánto pesan y cuáles usados faltan. */
export async function siteImageUsage(referenced: Set<string>): Promise<SiteImageUsage> {
  const dir = siteMediaDir();
  const entries = await fs.readdir(dir).catch(() => [] as string[]);
  let bytes = 0;
  let files = 0;
  const present = new Set<string>();
  for (const name of entries) {
    if (!FILE_RE.test(name)) continue;
    const info = await fs.stat(path.join(dir, name)).catch(() => null);
    if (!info?.isFile()) continue;
    files += 1;
    bytes += info.size;
    present.add(name);
  }
  return { files, bytes, missing: [...referenced].filter((n) => !present.has(n)) };
}

/**
 * Borra las fotos y videos de la web que ya no usa la versión publicada ni
 * ninguna del historial, con más de 2 días de antigüedad, y los videos que
 * quedaron a medias. Así el disco no crece cada vez que alguien cambia un
 * banner. Las copias nocturnas las conservan.
 */
export async function pruneUnusedSiteImages(
  referenced: Set<string>,
  now = Date.now(),
): Promise<{ deleted: number; freedBytes: number }> {
  const dir = siteMediaDir();
  const entries = await fs.readdir(dir).catch(() => [] as string[]);
  let deleted = 0;
  let freedBytes = 0;
  for (const name of entries) {
    const partial = PART_RE.test(name);
    if (!partial && (!FILE_RE.test(name) || referenced.has(name))) continue;
    const absolute = path.join(dir, name);
    const info = await fs.stat(absolute).catch(() => null);
    const grace = partial ? PART_GRACE_MS : SITE_IMAGE_GRACE_MS;
    if (!info?.isFile() || now - info.mtimeMs < grace) continue;
    await fs.unlink(absolute).catch(() => undefined);
    deleted += 1;
    freedBytes += info.size;
  }
  return { deleted, freedBytes };
}
