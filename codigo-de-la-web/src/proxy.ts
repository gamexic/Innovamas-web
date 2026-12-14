import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifySession, SESSION_COOKIE } from "@/lib/auth/jwt";
import { ROLE_HOME } from "@/config/roles";
import {
  isPassthroughPath,
  isPublicSiteHost,
  PUBLIC_SITE_HEADER,
  siteRewritePath,
} from "@/lib/site/hosts";
import { SITE_EDITOR_ENABLED } from "@/lib/site/feature";

const PROTECTED = ["/admin", "/profesor", "/alumno", "/mensajes", "/perfil"];

function matches(pathname: string, prefix: string) {
  return pathname === prefix || pathname.startsWith(prefix + "/");
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Web pública (innovamascorp.com): mismo servidor, otras páginas. Cualquier
  // ruta se muestra desde /sitio, así el aula (login, paneles) nunca aparece
  // bajo el dominio de la web.
  // Mientras la web editable esté apagada (src/lib/site/feature.ts), nada de
  // ella se ve: ni /sitio ni sus imágenes, en ningún dominio.
  if (
    !SITE_EDITOR_ENABLED &&
    (isPublicSiteHost(req.headers.get("host")) ||
      matches(pathname, "/sitio") ||
      matches(pathname, "/api/sitio"))
  ) {
    return new NextResponse("No encontrado", { status: 404 });
  }

  if (isPublicSiteHost(req.headers.get("host"))) {
    // Con `next start --hostname 127.0.0.1` (así corre en el servidor), Next
    // trata esta reescritura como una dirección de afuera y se pide la página
    // a sí mismo con Host «localhost». Esta marca viaja en ese segundo pedido
    // y le dice a la página que es la web pública: enlaces sin /sitio, sin el
    // aviso de vista previa y visible para Google. Ese pedido va por http,
    // que es como escucha la app detrás de nginx.
    const headers = new Headers(req.headers);
    headers.set(PUBLIC_SITE_HEADER, "1");
    if (isPassthroughPath(pathname)) return NextResponse.next({ request: { headers } });
    const url = req.nextUrl.clone();
    url.pathname = siteRewritePath(pathname);
    url.protocol = "http:";
    return NextResponse.rewrite(url, { request: { headers } });
  }

  const isProtected = PROTECTED.some((p) => matches(pathname, p));
  if (!isProtected && pathname !== "/login") return NextResponse.next();

  const token = req.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);

  if (isProtected && !session) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.search = `?next=${encodeURIComponent(pathname)}`;
    return NextResponse.redirect(url);
  }

  if (pathname === "/login" && session) {
    const url = req.nextUrl.clone();
    url.pathname = ROLE_HOME[session.role] ?? "/alumno";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  // Todas las rutas menos los archivos estáticos de Next: el dominio de la web
  // pública necesita pasar por aquí en cualquier dirección.
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
