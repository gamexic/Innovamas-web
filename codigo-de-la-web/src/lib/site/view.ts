import { siteHref } from "./hosts";
import type {
  SiteContent,
  SiteCycle,
  SiteCycleGroup,
  SiteModality,
  SiteUniversity,
} from "./schema";
import { eachCycle } from "./schema";

/** Dominio público definitivo de la web (para enlaces canónicos y el mapa del sitio). */
export const PUBLIC_SITE_URL = (
  process.env.PUBLIC_SITE_URL ?? "https://innovamascorp.com"
).replace(/\/+$/, "");

/** Enlace del candado del pie de página: lleva al aula virtual. */
export const AULA_URL = (
  process.env.NEXT_PUBLIC_APP_URL ?? "https://aula.innovamascorp.com"
).replace(/\/+$/, "");

export function whatsappLink(number: string, message?: string): string {
  const digits = number.replace(/\D/g, "");
  if (!digits) return "";
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}

export function telLink(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : "";
}

export function mapsEmbedUrl(query: string): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`;
}

export function mapsLink(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

/** Párrafos separados por una línea en blanco. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}

/**
 * Texto con *palabras resaltadas*: lo que va entre asteriscos se muestra en
 * negrita azul («La *academia Innovamas* te brinda…»).
 */
export function richSegments(
  text: string,
): Array<{ text: string; strong: boolean }> {
  const out: Array<{ text: string; strong: boolean }> = [];
  const re = /\*([^*\n]+)\*/g;
  let last = 0;
  for (const match of text.matchAll(re)) {
    const index = match.index ?? 0;
    if (index > last) out.push({ text: text.slice(last, index), strong: false });
    out.push({ text: match[1], strong: true });
    last = index + match[0].length;
  }
  if (last < text.length) out.push({ text: text.slice(last), strong: false });
  return out;
}

/** "Av. Uruguay 351, Cercado de Lima, Lima" → ["Av. Uruguay 351", "Cercado de Lima, Lima"]. */
export function splitAddress(address: string): [string, string] {
  const i = address.indexOf(",");
  if (i < 0) return [address.trim(), ""];
  return [address.slice(0, i).trim(), address.slice(i + 1).trim()];
}

/* ─────────────────────────────── Ciclos ─────────────────────────────── */

export function cycleHrefPath(cycle: Pick<SiteCycle, "slug" | "id">): string {
  return `/ciclos/${cycle.slug || cycle.id}`;
}

export interface VisibleCycle {
  cycle: SiteCycle;
  university: SiteUniversity;
  group?: SiteCycleGroup;
}

/**
 * Ciclos que se ven en la web: el ciclo, su grupo (si tiene) y su universidad
 * deben estar visibles.
 */
export function visibleCycles(content: Pick<SiteContent, "universities">): VisibleCycle[] {
  return eachCycle(content).filter(
    ({ cycle, university, group }) =>
      cycle.visible && university.visible && (group ? group.visible : true),
  );
}

/** Busca un ciclo visible por su dirección o, para los enlaces viejos, por su id. */
export function findCycle(
  content: Pick<SiteContent, "universities">,
  slugOrId: string,
): VisibleCycle | undefined {
  const list = visibleCycles(content);
  return (
    list.find((c) => c.cycle.slug === slugOrId) ??
    list.find((c) => c.cycle.id === slugOrId)
  );
}

/** «Presencial / Virtual», «Presencial» o «Virtual», según lo que tenga activo. */
export function modalityLabel(cycle: Pick<SiteCycle, "presencial" | "virtual">): string {
  const p = cycle.presencial.enabled;
  const v = cycle.virtual.enabled;
  if (p && v) return "Presencial / Virtual";
  if (p) return "Presencial";
  if (v) return "Virtual";
  return "";
}

/** Beneficios de una modalidad: los propios del ciclo o, si no tiene, los comunes. */
export function modalityBenefits(
  modality: SiteModality,
  common: string[],
): string[] {
  const own = modality.benefits.map((b) => b.trim()).filter(Boolean);
  return own.length > 0 ? own : common.filter((b) => b.trim());
}

export interface MenuCycle {
  kind: "cycle";
  id: string;
  name: string;
  tag: string;
  href: string;
  modality: string;
}

export interface MenuGroup {
  kind: "group";
  id: string;
  name: string;
  subtitle: string;
  tag: string;
  cycles: MenuCycle[];
}

export interface MenuUniversity {
  id: string;
  name: string;
  color: string;
  /** Lleva a la tarjeta de la universidad en «Nuestros Ciclos». */
  href: string;
  items: Array<MenuCycle | MenuGroup>;
}

/**
 * Menú CICLOS y página «Nuestros Ciclos»: universidades › ciclos o grupos ›
 * ciclos del grupo. Solo lo visible; un grupo o una universidad sin ciclos
 * visibles no aparece. Con `desktopMenu`, el ciclo o grupo elegido en
 * «Primero en el menú CICLOS» de cada universidad pasa adelante.
 */
export function cycleMenu(
  content: Pick<SiteContent, "universities">,
  base: string,
  options: { desktopMenu?: boolean } = {},
): MenuUniversity[] {
  const toCycle = (cycle: SiteCycle): MenuCycle => ({
    kind: "cycle",
    id: cycle.id,
    name: cycle.name,
    tag: cycle.tag,
    href: siteHref(base, cycleHrefPath(cycle)),
    modality: modalityLabel(cycle),
  });
  return content.universities
    .filter((u) => u.visible)
    .map((university) => {
      const items: Array<MenuCycle | MenuGroup> = [];
      for (const item of university.items) {
        if (!item.visible) continue;
        if (item.type === "cycle") {
          items.push(toCycle(item));
          continue;
        }
        const cycles = item.cycles.filter((c) => c.visible).map(toCycle);
        if (cycles.length === 0) continue;
        items.push({
          kind: "group",
          id: item.id,
          name: item.name,
          subtitle: item.subtitle,
          tag: item.tag,
          cycles,
        });
      }
      const first = options.desktopMenu ? university.menuFirst : "";
      const at = first ? items.findIndex((item) => item.id === first) : -1;
      if (at > 0) items.unshift(...items.splice(at, 1));
      return {
        id: university.id,
        name: university.name,
        color: university.color,
        href: `${siteHref(base, "/ciclos")}#${university.id}`,
        items,
      };
    })
    .filter((u) => u.items.length > 0);
}

/* ─────────────────────────────── Enlaces ─────────────────────────────── */

export interface ResolvedLink {
  href: string;
  external: boolean;
}

const PAGE_PATHS: Record<string, string> = {
  inicio: "/",
  ciclos: "/ciclos",
  nosotros: "/nosotros",
  sedes: "/sedes",
  recursos: "/recursos",
  contacto: "/contacto",
};

/**
 * A dónde lleva un botón: una página, un ciclo (`ciclo:<id>`) o WhatsApp.
 * null si no lleva a ningún lado (o el ciclo ya no está visible).
 */
export function resolveLink(
  target: string,
  base: string,
  content: Pick<SiteContent, "universities" | "contact">,
): ResolvedLink | null {
  if (!target) return null;
  if (target === "whatsapp") {
    const href = whatsappLink(
      content.contact.whatsapp,
      content.contact.whatsappMessage,
    );
    return href ? { href, external: true } : null;
  }
  if (target.startsWith("ciclo:")) {
    const found = findCycle(content, target.slice("ciclo:".length));
    return found
      ? { href: siteHref(base, cycleHrefPath(found.cycle)), external: false }
      : null;
  }
  const path = PAGE_PATHS[target];
  return path ? { href: siteHref(base, path), external: false } : null;
}

/** Un grupo del campo «¿Qué ciclo te interesa?»: una universidad y sus ciclos. */
export interface CycleOptionGroup {
  /** Nombre corto de la universidad: «San Marcos». */
  university: string;
  /** Título del grupo en la lista del pie de página: «San Marcos (UNMSM)». */
  label: string;
  /** Nombres de los ciclos visibles, en el orden del menú. */
  options: string[];
}

/** Opciones del campo «¿Qué ciclo te interesa?» de los formularios. */
export function cycleOptions(
  content: Pick<SiteContent, "universities">,
): CycleOptionGroup[] {
  const formNames = new Map(
    content.universities.map((u) => [u.id, u.formName.trim()] as const),
  );
  return cycleMenu(content, "")
    .map((u) => ({
      university: u.name,
      label: formNames.get(u.id) || u.name,
      options: u.items.flatMap((item) =>
        item.kind === "cycle" ? [item.name] : item.cycles.map((c) => c.name),
      ),
    }))
    .filter((u) => u.options.length > 0);
}

/**
 * Cómo se nombra un ciclo en «Ciclo de Interés» de la página Contacto. Como en
 * el zip («Escolar Sabatino San Marcos»): si el nombre del ciclo no dice la
 * universidad, se agrega al final.
 */
export function cycleFormLabel(name: string, university: string): string {
  return name.toLowerCase().includes(university.toLowerCase()) ? name : `${name} ${university}`;
}
