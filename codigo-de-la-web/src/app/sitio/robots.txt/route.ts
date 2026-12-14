import { PUBLIC_SITE_URL } from "@/lib/site/view";

// robots.txt de innovamascorp.com (proxy.ts envía /robots.txt aquí).
export function GET() {
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${PUBLIC_SITE_URL}/sitemap.xml\n`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
