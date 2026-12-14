import { slugify } from "@/lib/utils";
import type { SiteContent, SiteCycle } from "./schema";

/**
 * Completa la dirección de los ciclos nuevos (a partir del nombre, una sola
 * vez) para que la página de cada ciclo no cambie aunque luego se renombre.
 */
export function assignCycleSlugs(content: SiteContent): SiteContent {
  const used = new Set<string>();
  for (const university of content.universities) {
    for (const item of university.items) {
      const cycles = item.type === "cycle" ? [item] : item.cycles;
      for (const cycle of cycles) if (cycle.slug) used.add(cycle.slug);
    }
  }

  const withSlug = (cycle: SiteCycle): SiteCycle => {
    if (cycle.slug) return cycle;
    const base = slugify(cycle.name).slice(0, 70) || "ciclo";
    let slug = base;
    let n = 2;
    while (used.has(slug)) slug = `${base}-${n++}`;
    used.add(slug);
    return { ...cycle, slug };
  };

  return {
    ...content,
    universities: content.universities.map((university) => ({
      ...university,
      items: university.items.map((item) =>
        item.type === "cycle"
          ? withSlug(item)
          : { ...item, cycles: item.cycles.map(withSlug) },
      ),
    })),
  };
}
