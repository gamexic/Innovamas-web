import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ExternalLink, Laptop, Trophy, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { getPublishedSiteContent } from "@/lib/site/repository";
import { getSiteBase } from "@/lib/site/request";
import { siteHref } from "@/lib/site/hosts";
import { PageHero } from "@/components/sitio/page-hero";
import { RichText } from "@/components/sitio/rich-text";
import { SiteIcon } from "@/components/sitio/site-icons";
import { VideoLibrary } from "@/components/sitio/video-library";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedSiteContent();
  return {
    title: content.resources.title || "Recursos",
    description: content.resources.text || undefined,
    alternates: { canonical: "/recursos" },
  };
}

/** Color del cuadrito de cada tarjeta de «Mucho más que clases en vivo» (en orden). */
const FEATURE_COLORS = ["bg-web-magenta", "bg-web-cyan", "bg-web-yellow", "bg-web-blue"];

export default async function SitioRecursos() {
  const [content, base] = await Promise.all([getPublishedSiteContent(), getSiteBase()]);
  const r = content.resources;
  const videos = r.videos.filter((v) => v.visible);

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      <PageHero title={r.title || "Recursos"} text={r.text} />

      {videos.length > 0 ? (
        <section className="container mx-auto px-4 py-12">
          <VideoLibrary videos={videos}>
            <h2 className="mb-4 font-web-display text-3xl font-black tracking-tight text-slate-800 uppercase">
              {r.libraryTitle} <span className="text-web-cyan">{r.libraryHighlight}</span>
            </h2>
            {r.libraryText ? (
              <p className="mx-auto mb-8 max-w-2xl text-lg font-medium text-slate-500">{r.libraryText}</p>
            ) : null}
          </VideoLibrary>
        </section>
      ) : null}

      {r.bannerTitle || r.bannerText || r.features.length > 0 ? (
        <section className="container mx-auto my-20 px-4">
          <div className="relative overflow-hidden rounded-web-3xl bg-gradient-to-br from-web-navy to-web-blue p-8 text-white shadow-2xl md:p-12">
            <div aria-hidden className="absolute top-0 right-0 translate-x-20 -translate-y-10 rotate-12 opacity-10">
              <Laptop size={350} strokeWidth={2} />
            </div>
            <div aria-hidden className="absolute bottom-0 left-0 -translate-x-10 translate-y-10 -rotate-12 opacity-10">
              <Trophy size={200} strokeWidth={2} />
            </div>
            <div className="relative z-10 flex flex-col items-center gap-12 lg:flex-row">
              <div className="w-full space-y-6 lg:w-1/2">
                {r.bannerBadge ? (
                  <div className="inline-flex items-center gap-2 rounded-full border border-web-cyan/30 bg-web-cyan/20 px-4 py-1.5 text-xs font-bold tracking-widest text-web-cyan uppercase backdrop-blur-sm">
                    <Zap size={14} aria-hidden /> {r.bannerBadge}
                  </div>
                ) : null}
                <h2 className="font-web-display text-3xl leading-tight font-black md:text-5xl">
                  {r.bannerTitle}
                  {r.bannerTitle && r.bannerHighlight ? <br /> : null}
                  <span className="text-web-yellow">{r.bannerHighlight}</span>
                </h2>
                {r.bannerText ? (
                  <p className="text-lg leading-relaxed font-medium text-blue-100">
                    <RichText text={r.bannerText} strongClassName="text-inherit" />
                  </p>
                ) : null}
                {r.bannerButton ? (
                  <Link
                    href={siteHref(base, "/ciclos")}
                    className="mt-4 inline-flex items-center gap-3 rounded-web-xl bg-white px-8 py-4 font-black text-web-navy uppercase shadow-lg transition-all hover:scale-105 hover:bg-web-yellow hover:text-web-navy"
                  >
                    {r.bannerButton} <ArrowRight size={20} aria-hidden />
                  </Link>
                ) : null}
              </div>
              {r.features.length > 0 ? (
                <ul className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:w-1/2">
                  {r.features.map((f, i) => (
                    <li
                      key={f.id}
                      className="group flex items-start gap-4 rounded-web-2xl border border-white/10 bg-white/10 p-5 backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:bg-white/20"
                    >
                      <div
                        className={cn(
                          "shrink-0 rounded-web-xl p-3 text-white shadow-lg transition-transform group-hover:scale-110",
                          FEATURE_COLORS[i % FEATURE_COLORS.length],
                        )}
                      >
                        <SiteIcon name={f.icon} size={24} aria-hidden />
                      </div>
                      <div>
                        <h3 className="mb-1 text-sm font-black tracking-wide text-white uppercase">{f.title}</h3>
                        {f.text ? <p className="text-xs leading-snug font-medium text-blue-100">{f.text}</p> : null}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {r.ctaTitle || r.ctaButton ? (
        <div className="container mx-auto mb-12 px-4 text-center">
          {r.ctaTitle ? <h2 className="mb-6 text-2xl font-bold text-slate-700">{r.ctaTitle}</h2> : null}
          {r.ctaButton ? (
            <Link
              href={siteHref(base, "/contacto")}
              className="inline-flex items-center gap-3 rounded-full bg-web-magenta px-10 py-4 font-black tracking-wide text-white uppercase shadow-xl transition-all duration-300 hover:scale-105 hover:bg-pink-600 hover:shadow-2xl"
            >
              {r.ctaButton} <ExternalLink size={20} aria-hidden />
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
