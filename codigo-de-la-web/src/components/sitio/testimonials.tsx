import { Award, Quote, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SiteTestimonial } from "@/lib/site/schema";
import { CARD_GRADIENT } from "./site-colors";
import { SiteMedia } from "./site-media";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/** La web anterior muestra cada testimonio entre comillas «…». */
function withQuotes(text: string): string {
  const t = text.trim();
  if (!t || /^[«"“]/.test(t)) return t;
  return `«${t}»`;
}

function TestimonialCard({ item, hidden }: { item: SiteTestimonial; hidden?: boolean }) {
  return (
    <figure
      aria-hidden={hidden || undefined}
      className={cn(
        "relative flex h-full flex-col items-center rounded-[2.5rem] bg-gradient-to-br p-8 text-center text-white shadow-xl transition-transform duration-300 hover:scale-105",
        CARD_GRADIENT[item.color],
      )}
    >
      <div aria-hidden className="absolute top-6 right-6 opacity-20">
        <Quote size={64} fill="currentColor" stroke="none" />
      </div>
      <div className="relative mb-6">
        <div className="h-24 w-24 rounded-full border-4 border-white/30 p-1 shadow-lg md:h-28 md:w-28">
          {item.photoUrl ? (
            <SiteMedia
              src={item.photoUrl}
              alt={hidden ? "" : item.name}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <span className="grid h-full w-full place-items-center rounded-full bg-white/20 font-web-display text-3xl font-black">
              {initials(item.name)}
            </span>
          )}
        </div>
        <div aria-hidden className="absolute -right-2 bottom-0 rounded-full bg-white p-1.5 text-web-navy shadow-md">
          <Award size={16} />
        </div>
      </div>
      <figcaption className="contents">
        <p className="mb-1 font-web-display text-xl font-black tracking-tight md:text-2xl">{item.name}</p>
        {item.career ? (
          <span className="mb-6 inline-block rounded-full border border-white/10 bg-white/20 px-3 py-1 text-xs font-bold tracking-wider uppercase">
            {item.career}
          </span>
        ) : null}
      </figcaption>
      <blockquote className="relative z-10 mb-4 text-sm leading-relaxed font-medium text-white/90 italic md:text-base">
        {withQuotes(item.quote)}
      </blockquote>
      <div className="mt-auto flex w-full justify-center border-t border-white/20 pt-6">
        <div className="flex gap-1" role="img" aria-label={`${item.stars} de 5 estrellas`}>
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              size={14}
              aria-hidden
              className={s <= item.stars ? "fill-web-yellow text-web-yellow" : "text-white/40"}
            />
          ))}
        </div>
      </div>
    </figure>
  );
}

/**
 * Historias de éxito: con 4 o más pasan solas en una cinta que se detiene al
 * poner el mouse encima, como en la web anterior; con menos se muestran
 * quietas y centradas.
 */
export function Testimonials({ items }: { items: SiteTestimonial[] }) {
  if (items.length === 0) return null;
  if (items.length < 4) {
    return (
      <div className="relative z-10 container mx-auto flex flex-wrap justify-center gap-8 px-4 py-4">
        {items.map((item) => (
          <div key={item.id} className="w-[320px] shrink-0 md:w-[400px]">
            <TestimonialCard item={item} />
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="relative z-10 w-full overflow-hidden">
      <ul className="web-marquee gap-8 py-4 hover:[animation-play-state:paused]">
        {[...items, ...items].map((item, i) => (
          <li key={`${item.id}-${i}`} className="w-[320px] shrink-0 md:w-[400px]">
            <TestimonialCard item={item} hidden={i >= items.length} />
          </li>
        ))}
      </ul>
    </div>
  );
}
