import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import { getPublishedSiteContent } from "@/lib/site/repository";
import { getSiteBase } from "@/lib/site/request";
import { cycleMenu, type MenuCycle } from "@/lib/site/view";
import { PageHero } from "@/components/sitio/page-hero";
import { CycleGroup } from "@/components/sitio/cycle-group";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedSiteContent();
  return {
    title: content.cyclesPage.title || "Nuestros Ciclos",
    description: content.cyclesPage.text || undefined,
    alternates: { canonical: "/ciclos" },
  };
}

/**
 * Colores de las filas al pasar el mouse, como en el zip: rojo para San Marcos
 * (#D32F2F) y naranja para Villarreal (#EF6C00). Con otro color se usa una
 * mezcla suave del color de la universidad.
 */
const KNOWN_TINTS: Record<string, { soft: string; line: string; tag: string }> = {
  "#d32f2f": { soft: "var(--color-red-50)", line: "var(--color-red-200)", tag: "bg-web-navy" },
  "#ef6c00": { soft: "var(--color-orange-50)", line: "var(--color-orange-200)", tag: "bg-slate-800" },
};

function tintOf(color: string) {
  return (
    KNOWN_TINTS[color.toLowerCase()] ?? {
      soft: `color-mix(in srgb, ${color} 7%, white)`,
      line: `color-mix(in srgb, ${color} 35%, white)`,
      tag: "bg-web-navy",
    }
  );
}

type UniStyle = React.CSSProperties & { "--uni": string; "--uni-soft": string; "--uni-line": string };

function CycleRow({ cycle, nested, tagClass }: { cycle: MenuCycle; nested?: boolean; tagClass: string }) {
  if (nested) {
    return (
      <Link
        href={cycle.href}
        className="group/child flex items-center justify-between border-t border-gray-100 p-4 transition-all duration-200 last:border-0 hover:bg-[var(--uni-soft)]"
      >
        <div>
          <h3 className="mb-1 text-lg leading-tight font-bold text-slate-700 group-hover/child:text-[var(--uni)]">
            {cycle.name}
          </h3>
          {cycle.modality ? <p className="text-xs font-medium text-slate-400 uppercase">{cycle.modality}</p> : null}
        </div>
        <div className="flex items-center gap-3">
          <ChevronRight size={20} aria-hidden className="text-slate-300 group-hover/child:text-[var(--uni)]" />
        </div>
      </Link>
    );
  }
  return (
    <Link
      href={cycle.href}
      className="group flex items-center justify-between rounded-web-xl border border-transparent bg-slate-50 p-4 transition-all duration-300 hover:border-[var(--uni-line)] hover:bg-[var(--uni-soft)]"
    >
      <div>
        <h3 className="mb-1 text-lg leading-tight font-bold text-slate-700 group-hover:text-[var(--uni)]">{cycle.name}</h3>
        {cycle.modality ? <p className="text-xs font-medium text-slate-400 uppercase">{cycle.modality}</p> : null}
      </div>
      <div className="flex items-center gap-3">
        {cycle.tag ? (
          <span className={`${tagClass} rounded px-2 py-1 text-[10px] font-black text-white uppercase`}>{cycle.tag}</span>
        ) : null}
        <ChevronRight size={20} aria-hidden className="text-slate-300 group-hover:text-[var(--uni)]" />
      </div>
    </Link>
  );
}

export default async function SitioCiclos() {
  const [content, base] = await Promise.all([getPublishedSiteContent(), getSiteBase()]);
  const menu = cycleMenu(content, base);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <PageHero title={content.cyclesPage.title || "Nuestros Ciclos"} text={content.cyclesPage.text} />

      <div className="container mx-auto px-4 py-16">
        {menu.length === 0 ? (
          <p className="mx-auto max-w-xl rounded-web-2xl bg-white p-8 text-center text-lg font-semibold text-slate-600 shadow">
            Pronto publicaremos los ciclos. Escríbenos por WhatsApp para más información.
          </p>
        ) : (
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 lg:grid-cols-2">
            {menu.map((university) => {
              const tint = tintOf(university.color);
              const style: UniStyle = {
                "--uni": university.color,
                "--uni-soft": tint.soft,
                "--uni-line": tint.line,
              };
              return (
                <section
                  key={university.id}
                  id={university.id}
                  aria-labelledby={`${university.id}-titulo`}
                  className="flex h-full scroll-mt-44 flex-col overflow-hidden rounded-web-3xl border border-gray-100 bg-white shadow-xl"
                  style={style}
                >
                  <div className="relative overflow-hidden p-8 text-white" style={{ backgroundColor: university.color }}>
                    <div aria-hidden className="absolute top-0 right-0 -mt-10 -mr-10 h-32 w-32 rounded-full bg-white/10 blur-xl"></div>
                    <div className="relative z-10 flex items-center justify-between">
                      <h2
                        id={`${university.id}-titulo`}
                        className="font-web-display text-3xl font-black tracking-tighter uppercase italic"
                      >
                        {university.name}
                      </h2>
                      <ArrowRight className="opacity-80" aria-hidden />
                    </div>
                  </div>
                  <div className="flex-grow space-y-4 p-8">
                    {university.items.map((item) =>
                      item.kind === "cycle" ? (
                        <CycleRow key={item.id} cycle={item} tagClass={tint.tag} />
                      ) : (
                        <CycleGroup
                          key={item.id}
                          id={item.id}
                          className="scroll-mt-44 overflow-hidden rounded-web-xl border border-transparent bg-slate-50 transition-all duration-300"
                          buttonClassName="group flex w-full items-center justify-between p-4 text-left transition-all hover:border-[var(--uni-line)] hover:bg-[var(--uni-soft)]"
                          header={
                            <>
                              <div>
                                <h3 className="mb-1 text-lg leading-tight font-bold text-slate-700 group-hover:text-[var(--uni)]">
                                  {item.name}
                                </h3>
                                {item.subtitle ? (
                                  <p className="text-xs font-medium text-slate-400 uppercase">{item.subtitle}</p>
                                ) : null}
                              </div>
                              <div className="flex items-center gap-3">
                                {item.tag ? (
                                  <span className={`${tint.tag} rounded px-2 py-1 text-[10px] font-black text-white uppercase`}>
                                    {item.tag}
                                  </span>
                                ) : null}
                                <ChevronDown
                                  size={20}
                                  aria-hidden
                                  className="text-slate-300 transition-transform duration-300 group-hover:text-[var(--uni)] group-aria-expanded:rotate-180"
                                />
                              </div>
                            </>
                          }
                        >
                          <div className="bg-slate-50/50">
                            {item.cycles.map((cycle) => (
                              <CycleRow key={cycle.id} cycle={cycle} nested tagClass={tint.tag} />
                            ))}
                          </div>
                        </CycleGroup>
                      ),
                    )}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
