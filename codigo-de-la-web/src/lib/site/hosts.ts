/**
 * Dominios que sirven la web pública en vez del aula.
 *
 * El mismo servidor atiende aula.innovamascorp.com (aula virtual) e
 * innovamascorp.com (web pública). `proxy.ts` mira el dominio de cada visita:
 * si es uno de estos, muestra las páginas de `/sitio`.
 *
 * PUBLIC_SITE_HOSTS permite cambiarlos sin tocar código (lista separada por
 * comas). En desarrollo, `web.localhost` abre la web en http://web.localhost:3210
 * (los navegadores resuelven *.localhost a la propia computadora).
 */

export const SITE_BASE_PATH = "/sitio";

/**
 * Marca que pone `proxy.ts` en cada visita que llega por el dominio de la web.
 * Las páginas la leen para saber que no son la vista previa del aula, porque al
 * reescribir la dirección hacia /sitio `next start` no conserva el Host
 * original. Si alguien la manda a mano en el aula, solo cambia lo que ve esa
 * persona: los enlaces sin /sitio y sin el aviso de vista previa.
 */
export const PUBLIC_SITE_HEADER = "x-innovamas-public-site";

const DEFAULT_HOSTS = [
  "innovamascorp.com",
  "www.innovamascorp.com",
  "web.localhost",
];

export function publicSiteHosts(
  raw: string | undefined = process.env.PUBLIC_SITE_HOSTS,
): string[] {
  const list = (raw ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  return list.length > 0 ? list : DEFAULT_HOSTS;
}

/** Quita el puerto y normaliza: "WWW.innovamascorp.com:443" → "www.innovamascorp.com". */
export function normalizeHost(host: string | null | undefined): string {
  if (!host) return "";
  const value = host.trim().toLowerCase();
  if (value.startsWith("[")) return value.slice(0, value.indexOf("]") + 1);
  return value.split(":")[0] ?? "";
}

export function isPublicSiteHost(
  host: string | null | undefined,
  hosts: string[] = publicSiteHosts(),
): boolean {
  const normalized = normalizeHost(host);
  return normalized !== "" && hosts.includes(normalized);
}

/**
 * Rutas que siguen yendo al servidor tal cual aunque la visita sea a la web:
 * archivos de Next, imágenes públicas de la web y los íconos.
 */
export function isPassthroughPath(pathname: string): boolean {
  return (
    pathname.startsWith("/_next/") ||
    pathname.startsWith("/api/sitio/") ||
    pathname.startsWith("/brand/") ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/opengraph-image") ||
    pathname === "/icon.png" ||
    pathname === "/apple-icon.png"
  );
}

/** "/ciclos" en la web pública → "/sitio/ciclos" dentro de la app. */
export function siteRewritePath(pathname: string): string {
  if (pathname === "/" || pathname === "") return SITE_BASE_PATH;
  if (pathname === SITE_BASE_PATH || pathname.startsWith(SITE_BASE_PATH + "/"))
    return pathname;
  return `${SITE_BASE_PATH}${pathname}`;
}

/**
 * Ruta de la página para marcar el menú, igual en el servidor y en el navegador.
 * En el dominio de la web, el servidor ve la dirección ya reescrita ("/sitio/…")
 * y el navegador la de verdad ("/…"). Si no coinciden, React se queda con lo que
 * pintó el servidor: el inicio salía con el menú blanco y sin botón marcado.
 */
export function sitePagePath(pathname: string, base: string): string {
  if (!base && (pathname === SITE_BASE_PATH || pathname.startsWith(`${SITE_BASE_PATH}/`))) {
    return pathname.slice(SITE_BASE_PATH.length) || "/";
  }
  return pathname;
}

/**
 * Construye enlaces internos de la web. En el dominio público los enlaces van
 * sin prefijo ("/ciclos"); en la vista previa dentro del aula llevan "/sitio".
 */
export function siteHref(base: string, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  if (!base) return clean;
  return clean === "/" ? base : `${base}${clean}`;
}
