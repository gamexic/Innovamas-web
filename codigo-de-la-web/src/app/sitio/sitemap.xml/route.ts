import { getPublishedSiteContent } from "@/lib/site/repository";
import { PUBLIC_SITE_URL, cycleHrefPath, visibleCycles } from "@/lib/site/view";

export const dynamic = "force-dynamic";

// Mapa del sitio para Google: páginas fijas y un enlace por cada ciclo visible.
export async function GET() {
  const content = await getPublishedSiteContent();
  const paths = [
    "/",
    "/ciclos",
    ...visibleCycles(content).map(({ cycle }) => cycleHrefPath(cycle)),
    "/nosotros",
    "/sedes",
    "/recursos",
    "/contacto",
  ];
  const urls = paths
    .map(
      (p) =>
        `  <url><loc>${PUBLIC_SITE_URL}${p === "/" ? "" : p}</loc></url>`,
    )
    .join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
