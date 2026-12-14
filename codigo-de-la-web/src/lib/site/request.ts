import "server-only";
import { headers } from "next/headers";
import { isPublicSiteHost, PUBLIC_SITE_HEADER, SITE_BASE_PATH } from "./hosts";

/**
 * "" cuando la visita llega por innovamascorp.com; "/sitio" cuando se abre como
 * vista previa desde el aula (aula.innovamascorp.com/sitio o localhost/sitio).
 */
export async function getSiteBase(): Promise<string> {
  const h = await headers();
  return h.get(PUBLIC_SITE_HEADER) === "1" || isPublicSiteHost(h.get("host")) ? "" : SITE_BASE_PATH;
}

/** true en la vista previa del aula: la página no debe aparecer en Google. */
export async function isSitePreview(): Promise<boolean> {
  return (await getSiteBase()) !== "";
}
