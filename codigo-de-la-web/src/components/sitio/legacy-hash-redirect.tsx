"use client";

import { useEffect } from "react";

/**
 * La web anterior usaba direcciones con «#», por ejemplo
 * innovamascorp.com/#/ciclo-detalle?id=sm-anual. Esos enlaces siguen
 * circulando en WhatsApp y Facebook: aquí se llevan a la página nueva.
 */
export function LegacyHashRedirect({ base }: { base: string }) {
  useEffect(() => {
    const hash = window.location.hash;
    if (!hash.startsWith("#/")) return;
    const [route, query = ""] = hash.slice(1).split("?");
    const params = new URLSearchParams(query);
    let target: string | null = null;
    switch (route) {
      case "/":
        target = "/";
        break;
      case "/ciclo-detalle":
        target = `/ciclos/${encodeURIComponent(params.get("id") ?? "")}`;
        break;
      case "/nosotros":
      case "/ciclos":
      case "/sedes":
      case "/recursos":
      case "/contacto":
        target = route;
        break;
      default:
        target = "/";
    }
    const href = target === "/" ? base || "/" : `${base}${target}`;
    window.location.replace(href);
  }, [base]);
  return null;
}
