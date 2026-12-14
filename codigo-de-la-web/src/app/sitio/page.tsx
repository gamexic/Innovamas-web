import Link from "next/link";
import { ArrowRight, CirclePlus, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPublishedSiteContent } from "@/lib/site/repository";
import { getSiteBase } from "@/lib/site/request";
import { siteHref } from "@/lib/site/hosts";
import { paragraphs, resolveLink, type ResolvedLink } from "@/lib/site/view";
import { HeroSlider, type HeroSlide } from "@/components/sitio/hero-slider";
import { Testimonials } from "@/components/sitio/testimonials";
import { RichText } from "@/components/sitio/rich-text";
import { Reveal } from "@/components/sitio/reveal";
import { SiteIcon } from "@/components/sitio/site-icons";
import { SiteMedia } from "@/components/sitio/site-media";
import { TICKER_STAR } from "@/components/sitio/site-colors";

/** Estilos de los cuadritos de números, en el orden de la web (se repiten si hay más). */
const STAT_STYLES = [
  { box: "bg-web-navy shadow-lg", value: "text-white", label: "text-web-cyan" },
  {
    box: "border-2 border-slate-100 bg-white shadow-md hover:border-web-magenta/30",
    value: "text-web-magenta",
    label: "text-slate-500",
  },
  {
    box: "border-2 border-slate-100 bg-white shadow-md hover:border-web-blue/30",
    value: "text-web-blue",
    label: "text-slate-500",
  },
  { box: "bg-web-cyan shadow-lg", value: "text-white", label: "text-web-navy" },
];

function ButtonLink({
  link,
  className,
  children,
}: {
  link: ResolvedLink;
  className: string;
  children: React.ReactNode;
}) {
  return link.external ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  ) : (
    <Link href={link.href} className={className}>
      {children}
    </Link>
  );
}

export default async function SitioInicio() {
  const [content, base] = await Promise.all([getPublishedSiteContent(), getSiteBase()]);
  const { home } = content;

  const slides: HeroSlide[] = home.slides
    .filter((s) => s.visible && s.mediaUrl)
    .map((s) => {
      const link = resolveLink(s.link, base, content);
      return {
        id: s.id,
        mediaUrl: s.mediaUrl,
        mobileMediaUrl: s.mobileMediaUrl,
        alt: s.alt,
        href: link?.href ?? "",
        external: link?.external ?? false,
      };
    });
  const ticker = home.ticker.filter((t) => t.visible);
  const guaranteeLink = resolveLink(home.guarantee.buttonLink, base, content);
  const testimonials = home.testimonials.items.filter((t) => t.visible);
  const offerItems = home.offer.items;
  const half = Math.ceil(offerItems.length / 2);
  const offerLeft = offerItems.slice(0, half);
  const offerRight = offerItems.slice(half);

  return (
    <div className="overflow-hidden">
      <h1 className="sr-only">{content.seo.title || "Academia Innovamas"}</h1>

      {slides.length > 0 ? <HeroSlider slides={slides} /> : null}

      {ticker.length > 0 ? (
        <section aria-label="Avisos" className="relative z-20 overflow-hidden border-t border-white/10 bg-web-navy py-4">
          <div className="web-marquee">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 || undefined} className="flex items-center space-x-12 px-6">
                {ticker.map((item) => (
                  <li key={item.id} className="flex items-center gap-3">
                    <Star size={16} aria-hidden className={cn("animate-pulse", TICKER_STAR[item.color])} />
                    <span className="text-sm font-black tracking-[0.2em] whitespace-nowrap text-white uppercase">{item.text}</span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </section>
      ) : null}

      {/* Sobre la institución */}
      <section className="bg-white py-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-stretch gap-12 lg:flex-row">
            <div className="flex w-full flex-col space-y-8 lg:w-7/12">
              <Reveal>
                {home.about.label ? (
                  <div className="mb-6 inline-block -skew-x-12 bg-web-cyan px-8 py-3 text-xl font-black text-white uppercase shadow-lg md:text-3xl">
                    <h2 className="inline-block skew-x-12 font-web-display">{home.about.label}</h2>
                  </div>
                ) : null}
                {home.about.stats.length > 0 ? (
                  <div className="mb-4 grid grid-cols-2 gap-4">
                    {home.about.stats.map((stat, i) => {
                      const style = STAT_STYLES[i % STAT_STYLES.length];
                      return (
                        <div
                          key={stat.id}
                          className={cn(
                            "flex flex-col justify-center rounded-web-2xl p-6 text-center transition-transform hover:-translate-y-1",
                            style.box,
                          )}
                        >
                          <div className={cn("mb-2 font-web-display text-4xl font-black tracking-tight md:text-5xl", style.value)}>
                            {stat.value}
                          </div>
                          <div className={cn("text-xs font-bold tracking-wider uppercase", style.label)}>{stat.label}</div>
                        </div>
                      );
                    })}
                  </div>
                ) : null}
                <div className="space-y-6 text-justify text-lg leading-relaxed font-medium text-slate-600">
                  {paragraphs(home.about.text).map((p, i) => (
                    <p key={i}>
                      <RichText text={p} />
                    </p>
                  ))}
                  {home.about.highlight ? (
                    <p className="border-l-4 border-web-cyan pl-4 text-slate-500 italic">
                      <RichText text={home.about.highlight} />
                    </p>
                  ) : null}
                </div>
                {home.about.linkLabel ? (
                  <div className="pt-4">
                    <Link
                      href={siteHref(base, "/nosotros")}
                      className="group inline-flex items-center gap-2 font-black tracking-wider text-web-cyan uppercase transition-colors hover:text-web-blue"
                    >
                      <span className="rounded-full border-2 border-current p-1 transition-colors group-hover:bg-web-cyan group-hover:text-white">
                        <CirclePlus size={16} strokeWidth={3} aria-hidden />
                      </span>
                      {home.about.linkLabel}
                    </Link>
                  </div>
                ) : null}
              </Reveal>
            </div>

            <div className="w-full lg:w-5/12">
              <Reveal className="h-full" delay={0.2}>
                <div className="group relative h-full transition-transform duration-500 hover:-translate-y-2">
                  <div
                    aria-hidden
                    className="absolute -inset-1 rounded-[2.5rem] bg-gradient-to-br from-web-blue via-web-cyan to-web-yellow opacity-75 blur transition duration-1000 group-hover:opacity-100 group-hover:duration-200"
                  />
                  <div className="relative flex h-full flex-col overflow-hidden rounded-[2.5rem] bg-web-navy shadow-2xl ring-1 ring-gray-900/5">
                    {home.guarantee.mediaUrl ? (
                      <SiteMedia
                        src={home.guarantee.mediaUrl}
                        alt=""
                        className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-1000 group-hover:scale-110"
                      />
                    ) : null}
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-web-navy via-web-navy/40 to-transparent" />
                    <div className="relative z-10 flex h-full flex-col justify-end p-8 md:p-10">
                      {home.guarantee.badge ? (
                        <div className="mb-4">
                          <span className="inline-block rounded-full border border-white/20 bg-web-yellow px-3 py-1 text-xs font-black tracking-widest text-web-navy uppercase shadow-lg">
                            {home.guarantee.badge}
                          </span>
                        </div>
                      ) : null}
                      <h3 className="mb-4 font-web-display text-4xl leading-none font-black text-white uppercase italic drop-shadow-xl lg:text-5xl">
                        {home.guarantee.title}
                        {home.guarantee.title && home.guarantee.highlight ? <br /> : null}
                        <span className="web-text-shadow-hard text-web-cyan">{home.guarantee.highlight}</span>
                      </h3>
                      {home.guarantee.text ? (
                        <p className="mb-8 text-lg leading-snug font-medium text-white/90 drop-shadow-md">{home.guarantee.text}</p>
                      ) : null}
                      {guaranteeLink && home.guarantee.buttonLabel ? (
                        <ButtonLink
                          link={guaranteeLink}
                          className="group/btn flex w-full items-center justify-center gap-2 rounded-web-xl bg-white py-4 text-center font-black tracking-widest text-web-navy uppercase shadow-xl transition-all hover:scale-[1.02] hover:bg-web-cyan hover:text-white"
                        >
                          {home.guarantee.buttonLabel}
                          <ArrowRight size={20} aria-hidden className="transition-transform group-hover/btn:translate-x-1" />
                        </ButtonLink>
                      ) : null}
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Nuestros pilares */}
      {home.pillars.items.length > 0 ? (
        <section className="relative overflow-hidden bg-slate-50 py-20">
          <div
            aria-hidden
            className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] opacity-5"
          />
          <div className="relative z-10 container mx-auto px-4">
            {home.pillars.title ? (
              <Reveal className="mb-16">
                <div className="flex w-full -skew-x-2 items-center justify-center rounded-web-lg bg-web-gradient py-4 shadow-lg md:py-6">
                  <h2 className="skew-x-2 font-web-display text-3xl font-black tracking-wider text-white uppercase italic md:text-5xl">
                    {home.pillars.title}
                  </h2>
                </div>
              </Reveal>
            ) : null}
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:gap-12">
              {home.pillars.items.map((pillar, i) => (
                <Reveal key={pillar.id} delay={i * 0.15}>
                  <div className="group flex h-full flex-col items-center rounded-[2.5rem] border border-gray-100 bg-white p-8 text-center shadow-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl">
                    <div className="relative mb-8">
                      <div className="flex h-24 w-24 rotate-45 items-center justify-center rounded-web-2xl border-[3px] border-web-cyan shadow-md transition-all duration-500 group-hover:scale-110 group-hover:bg-web-cyan">
                        <div className="-rotate-45 text-web-cyan transition-colors duration-500 group-hover:text-white">
                          <SiteIcon name={pillar.icon} size={40} strokeWidth={1.5} aria-hidden />
                        </div>
                      </div>
                    </div>
                    <h3 className="mb-4 text-2xl leading-tight font-black whitespace-pre-line text-web-blue md:text-3xl">
                      {pillar.title}
                    </h3>
                    {pillar.text ? <p className="leading-relaxed font-medium text-slate-500">{pillar.text}</p> : null}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ¿Qué te ofrecemos? */}
      {offerItems.length > 0 || home.offer.mediaUrl ? (
        <section className="relative overflow-hidden bg-web-gradient py-20 pb-32">
          <div
            aria-hidden
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent opacity-10"
          />
          <div className="relative z-10 container mx-auto px-4">
            {home.offer.title ? (
              <Reveal from="down" className="mb-16 flex justify-center">
                <div className="rounded-full border border-white/30 bg-white/20 px-10 py-4 shadow-xl backdrop-blur-md transition duration-300 hover:scale-105">
                  <h2 className="text-center text-xl font-black tracking-wide text-white uppercase drop-shadow-sm md:text-2xl">
                    {home.offer.title}
                  </h2>
                </div>
              </Reveal>
            ) : null}
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-3 lg:gap-0">
              <OfferColumn items={offerLeft} start={0} align="right" />
              <div className="relative order-1 -mt-10 flex h-[400px] items-end justify-center md:mt-0 md:h-[550px] lg:order-2">
                {home.offer.mediaUrl ? (
                  <Reveal className="flex h-full w-full justify-center">
                    <div aria-hidden className="absolute top-1/4 left-1/2 z-0 h-64 w-64 -translate-x-1/2 rounded-full bg-white opacity-20 blur-[100px]" />
                    <SiteMedia
                      src={home.offer.mediaUrl}
                      alt="Estudiantes Innovamas"
                      className="relative z-10 h-full object-cover drop-shadow-2xl transition duration-700 hover:scale-105"
                      style={{ maskImage: "linear-gradient(black 80%, transparent 100%)" }}
                    />
                  </Reveal>
                ) : null}
              </div>
              <OfferColumn items={offerRight} start={offerLeft.length} align="left" />
            </div>
          </div>
        </section>
      ) : null}

      {/* Historias de éxito */}
      {testimonials.length > 0 ? (
        <section className="relative overflow-hidden bg-white py-24">
          <div aria-hidden className="absolute top-0 left-0 z-0 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-web-cyan/5 blur-3xl" />
          <div aria-hidden className="absolute right-0 bottom-0 z-0 h-96 w-96 translate-x-1/2 translate-y-1/2 rounded-full bg-web-blue/5 blur-3xl" />
          <div className="relative z-10 container mx-auto px-4">
            <div className="mb-16 text-center">
              <Reveal>
                {home.testimonials.badge ? (
                  <span className="rounded-full bg-web-blue px-4 py-1.5 text-xs font-bold tracking-widest text-white uppercase shadow-md">
                    {home.testimonials.badge}
                  </span>
                ) : null}
                <h2 className="mt-4 font-web-display text-3xl leading-tight font-black text-slate-800 md:text-5xl">
                  {home.testimonials.title}{" "}
                  <span className="text-web-magenta italic">{home.testimonials.highlight}</span>
                </h2>
                <div aria-hidden className="mx-auto mt-4 h-2 w-24 rounded-full bg-web-yellow" />
                {home.testimonials.text ? (
                  <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-500">{home.testimonials.text}</p>
                ) : null}
              </Reveal>
            </div>
          </div>
          <Testimonials items={testimonials} />
        </section>
      ) : null}
    </div>
  );
}

function OfferColumn({
  items,
  start,
  align,
}: {
  items: Array<{ id: string; text: string }>;
  start: number;
  align: "left" | "right";
}) {
  if (items.length === 0) return <div className={align === "right" ? "order-2 lg:order-1" : "order-3"} />;
  return (
    <ul
      className={cn(
        "space-y-16 text-center",
        align === "right" ? "order-2 lg:order-1 lg:text-right" : "order-3 lg:text-left",
      )}
    >
      {items.map((item, i) => (
        <li key={item.id}>
          <Reveal
            from={align === "right" ? "left" : "right"}
            delay={i * 0.2 + 0.1}
            className={cn("group flex cursor-default flex-col items-center", align === "right" ? "lg:items-end" : "lg:items-start")}
          >
            <div
              aria-hidden
              className="mb-6 flex h-14 w-14 rotate-45 items-center justify-center rounded-web-xl border-[3px] border-white shadow-[0_0_20px_rgba(255,255,255,0.4)] transition-all duration-300 group-hover:rotate-90 group-hover:bg-white/20"
            />
            <div className="text-white">
              <p aria-hidden className="mb-2 text-5xl leading-none font-black opacity-80 md:text-6xl">
                {String(start + i + 1).padStart(2, "0")}.
              </p>
              <h3 className="text-3xl leading-none font-black tracking-tight whitespace-pre-line uppercase md:text-4xl lg:text-5xl">
                {item.text}
              </h3>
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
