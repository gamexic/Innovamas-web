import type { SiteContent } from "@/lib/site/schema";

/** Cambia el contenido del editor (todavía sin publicar). */
export type Update = (fn: (draft: SiteContent) => SiteContent) => void;

/** Pestañas del editor: una por página de la web, más las comunes. */
export type TabKey =
  | "home"
  | "cycles"
  | "about"
  | "campuses"
  | "resources"
  | "contact"
  | "global"
  | "history";

/** Qué muestra la pestaña Ciclos: la lista o la página de un ciclo. */
export type CyclesView = { kind: "list" } | { kind: "cycle"; id: string };

export interface SectionProps {
  content: SiteContent;
  update: Update;
  /** Dirección de la vista previa de la web (/sitio). */
  previewBase: string;
  /** Lleva a otra pestaña y, si se indica, a una de sus partes. */
  goTo: (tab: TabKey, partId?: string) => void;
}

/** Una parte numerada de una página («1. Fotos grandes de arriba»). */
export interface PagePart {
  id: string;
  title: string;
}

/** Enlace a una página de la vista previa: ("/sitio", "/ciclos") → "/sitio/ciclos". */
export function previewLink(base: string, path: string): string {
  if (path === "/") return base || "/";
  return `${base}${path}`;
}
