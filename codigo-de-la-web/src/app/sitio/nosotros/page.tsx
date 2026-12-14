import type { Metadata } from "next";
import { Heart, Shield, Target } from "lucide-react";
import { getPublishedSiteContent } from "@/lib/site/repository";
import { paragraphs } from "@/lib/site/view";
import { PageHero } from "@/components/sitio/page-hero";
import { Reveal } from "@/components/sitio/reveal";
import { RichText } from "@/components/sitio/rich-text";
import { SiteIcon } from "@/components/sitio/site-icons";
import { SiteMedia } from "@/components/sitio/site-media";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedSiteContent();
  return {
    title: content.about.title || "Nosotros",
    description: content.about.text || undefined,
    alternates: { canonical: "/nosotros" },
  };
}

export default async function SitioNosotros() {
  const { about } = await getPublishedSiteContent();
  const cards = [
    { title: "Misión", Icon: Target, color: "border-web-cyan", circle: "bg-cyan-50 text-web-cyan", text: about.mission },
    { title: "Visión", Icon: Heart, color: "border-web-magenta", circle: "bg-pink-50 text-web-magenta", text: about.vision },
  ].filter((c) => c.text);
  const values = about.values.filter((v) => v.trim());

  return (
    <div className="bg-slate-50 pb-20">
      <PageHero title={about.title || "Nosotros"} text={about.text} />

      <div className="container mx-auto space-y-24 px-4 py-16">
        {/* Historia */}
        {about.historyText || about.historyMediaUrl ? (
          <div className="flex flex-col items-center gap-12 md:flex-row">
            <div className="w-full space-y-6 md:w-1/2 md:pl-16">
              <Reveal>
                <div>
                  {about.historyLabel ? (
                    <span className="text-sm font-bold tracking-widest text-web-cyan uppercase">{about.historyLabel}</span>
                  ) : null}
                  {about.historyTitle ? (
                    <h2 className="mt-2 font-web-display text-4xl font-black text-slate-800">{about.historyTitle}</h2>
                  ) : null}
                </div>
              </Reveal>
              <Reveal delay={0.2}>
                <div className="space-y-4 text-lg leading-relaxed text-slate-600">
                  {paragraphs(about.historyText).map((p, i) => (
                    <p key={i}>
                      <RichText text={p} />
                    </p>
                  ))}
                </div>
              </Reveal>
            </div>
            {about.historyMediaUrl ? (
              <div className="relative w-full md:w-1/2">
                <Reveal delay={0.3}>
                  <div className="relative">
                    <div aria-hidden className="absolute top-4 -right-4 h-full w-full rounded-web-xl border-4 border-web-cyan"></div>
                    <SiteMedia
                      src={about.historyMediaUrl}
                      alt={about.historyTitle || "Historia Innovamas"}
                      className="relative z-10 transform rounded-web-xl shadow-2xl transition duration-500 hover:-translate-y-2"
                    />
                  </div>
                </Reveal>
              </div>
            ) : null}
          </div>
        ) : null}

        {/* Misión, visión y valores */}
        {cards.length > 0 || values.length > 0 ? (
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {cards.map((card, i) => (
              <Reveal key={card.title} delay={i * 0.15}>
                <div
                  className={`h-full rounded-web-2xl border-t-4 bg-white p-8 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl ${card.color}`}
                >
                  <div className={`mb-6 flex h-16 w-16 items-center justify-center rounded-full ${card.circle}`}>
                    <card.Icon size={32} aria-hidden />
                  </div>
                  <h3 className="mb-4 text-2xl font-black text-slate-800">{card.title}</h3>
                  {paragraphs(card.text).map((p, j) => (
                    <p key={j} className="leading-relaxed text-slate-600 [&+p]:mt-3">
                      {p}
                    </p>
                  ))}
                </div>
              </Reveal>
            ))}
            {values.length > 0 ? (
              <Reveal delay={cards.length * 0.15}>
                <div className="h-full rounded-web-2xl border-t-4 border-web-yellow bg-white p-8 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-yellow-50 text-web-yellow">
                    <Shield size={32} aria-hidden />
                  </div>
                  <h3 className="mb-4 text-2xl font-black text-slate-800">Valores</h3>
                  <ul className="space-y-3 text-slate-600">
                    {values.map((value, j) => (
                      <li key={j} className="flex items-center gap-3">
                        <div aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-web-yellow"></div> {value}
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ) : null}
          </div>
        ) : null}

        {/* Beneficios */}
        {about.benefits.length > 0 ? (
          <div className="relative">
            <Reveal>
              <div className="mb-16 text-center">
                <h2 className="font-web-display text-3xl font-black text-slate-800 uppercase md:text-4xl">
                  {about.benefitsTitle} <span className="text-web-cyan">{about.benefitsHighlight}</span>
                </h2>
                <div aria-hidden className="mx-auto mt-4 h-1.5 w-24 rounded-full bg-web-magenta"></div>
              </div>
            </Reveal>
            <ul className="grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
              {about.benefits.map((benefit, i) => (
                <li key={benefit.id}>
                  <Reveal delay={i * 0.1}>
                    <div className="group flex cursor-default flex-col items-center text-center">
                      <div className="relative mb-8 flex h-40 w-40 items-center justify-center overflow-hidden rounded-full border-[6px] border-web-cyan bg-white shadow-xl transition-all duration-500 group-hover:scale-110 group-hover:border-web-cyan group-hover:bg-web-cyan group-hover:shadow-cyan-500/40">
                        <div className="transform text-web-cyan transition-colors duration-500 group-hover:scale-110 group-hover:text-white">
                          {benefit.bigText ? (
                            <div className="flex flex-col items-center justify-center leading-none text-web-cyan transition-colors duration-500 group-hover:text-white">
                              <span className="text-5xl font-black tracking-tighter">{benefit.bigText}</span>
                              {benefit.smallText ? (
                                <span className="mt-1 text-[10px] font-bold tracking-widest uppercase">{benefit.smallText}</span>
                              ) : null}
                            </div>
                          ) : (
                            <SiteIcon name={benefit.icon} size={48} strokeWidth={1.5} aria-hidden />
                          )}
                        </div>
                      </div>
                      <h3 className="mb-3 px-4 text-xl font-black tracking-tight text-web-cyan uppercase transition-colors duration-300 group-hover:text-web-blue">
                        {benefit.title}
                      </h3>
                      {benefit.text ? (
                        <p className="px-6 text-sm leading-relaxed font-medium text-slate-500 transition-colors duration-300 group-hover:text-slate-700">
                          {benefit.text}
                        </p>
                      ) : null}
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
