import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Layers,
  MapPin,
  Moon,
  Star,
  Sun,
  Sunset,
  Target,
  Wifi,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getPublishedSiteContent } from "@/lib/site/repository";
import { getSiteBase } from "@/lib/site/request";
import { siteHref } from "@/lib/site/hosts";
import { isVideoUrl, type SiteCycle, type SiteModality, type SiteSchedule } from "@/lib/site/schema";
import {
  cycleHrefPath,
  findCycle,
  modalityBenefits,
  modalityLabel,
  paragraphs,
} from "@/lib/site/view";
import { Reveal } from "@/components/sitio/reveal";
import { SiteIcon } from "@/components/sitio/site-icons";
import { SiteMedia } from "@/components/sitio/site-media";
import { ZipClock } from "@/components/sitio/zip-icons";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const content = await getPublishedSiteContent();
  const found = findCycle(content, slug);
  if (!found) return { title: "Ciclos" };
  const { cycle, university } = found;
  const description =
    cycle.forWho.replace(/\s+/g, " ").slice(0, 155) ||
    `Ciclo ${cycle.name} de Innovamas para ${university.name}.`;
  return {
    title: cycle.name,
    description,
    alternates: { canonical: cycleHrefPath(cycle) },
    openGraph: {
      title: `${cycle.name} | Innovamas`,
      description,
      images: cycle.bannerUrl && !isVideoUrl(cycle.bannerUrl) ? [{ url: cycle.bannerUrl, alt: cycle.name }] : [],
    },
  };
}

/**
 * Como en el zip, los botones de matrícula llevan a Contacto. Ahí el ciclo ya
 * viene elegido en «Ciclo de Interés».
 */
function enrollHref(base: string, cycle: SiteCycle): string {
  return siteHref(base, `/contacto?ciclo=${encodeURIComponent(cycle.slug || cycle.id)}`);
}

export default async function SitioCiclo({ params }: Props) {
  const { slug } = await params;
  const [content, base] = await Promise.all([getPublishedSiteContent(), getSiteBase()]);
  const found = findCycle(content, slug);
  if (!found) redirect(siteHref(base, "/ciclos"));
  const { cycle, university } = found;
  // Enlaces viejos con el código del ciclo: se pasan a su dirección actual.
  if (cycle.slug && slug !== cycle.slug) redirect(siteHref(base, cycleHrefPath(cycle)));

  const common = content.cycleCommon;
  const sideMedia = cycle.sideMediaUrl || common.sideMediaUrl;
  const modality = modalityLabel(cycle);
  const both = cycle.presencial.enabled && cycle.virtual.enabled;

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20">
      <div className="web-fade-in">
        <section className="relative overflow-hidden pt-12 pb-16 md:pt-20">
          <div
            aria-hidden
            className="absolute top-0 right-0 -z-10 h-[800px] w-[800px] translate-x-1/3 -translate-y-1/4 rounded-full bg-gradient-to-bl from-blue-50 via-cyan-50 to-transparent opacity-60 blur-3xl"
          />
          <div className="container mx-auto px-4">
            <div className="mb-8 flex items-center justify-between gap-4">
              <Link
                href={siteHref(base, "/ciclos")}
                className="flex items-center gap-2 text-sm font-bold tracking-wider text-slate-500 uppercase transition-colors hover:text-web-blue"
              >
                <ArrowLeft size={18} aria-hidden /> Volver a Ciclos
              </Link>
              <span
                className="rounded-full px-4 py-1.5 text-xs font-black tracking-widest text-white uppercase"
                style={{ backgroundColor: university.color }}
              >
                {university.name}
              </span>
            </div>

            {cycle.bannerUrl ? (
              <div className="mx-auto mb-12 w-full max-w-6xl">
                <Reveal onMount>
                  <div className="group relative aspect-[1920/850] w-full overflow-hidden rounded-[2.5rem] border-4 border-white shadow-2xl">
                    <div aria-hidden className="absolute inset-0 z-10 bg-black/5 transition-colors group-hover:bg-transparent" />
                    <SiteMedia
                      src={cycle.bannerUrl}
                      alt={cycle.name}
                      priority
                      className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                </Reveal>
              </div>
            ) : null}

            <div className="flex flex-col gap-12 lg:flex-row lg:items-center">
              <div className="relative z-20 w-full space-y-8 lg:w-1/2">
                <Reveal onMount>
                  <h1 className="mb-4 font-web-display text-5xl leading-none font-black tracking-tight text-slate-900 italic md:text-6xl">
                    {cycle.subtitle ? (
                      <span className="mb-2 block text-2xl font-extrabold tracking-normal text-web-blue uppercase not-italic opacity-90 md:text-3xl">
                        {cycle.subtitle}
                      </span>
                    ) : null}
                    {cycle.name}
                  </h1>
                  <div aria-hidden className="mb-8 h-2 w-32 rounded-full bg-web-cyan" />

                  {cycle.forWho ? (
                    <div className="mb-6 rounded-web-2xl border border-l-4 border-slate-100 border-l-web-blue bg-white p-6 shadow-sm">
                      <div className="flex items-start gap-4">
                        <div className="shrink-0 rounded-web-lg bg-blue-50 p-2 text-web-blue">
                          <Target size={24} aria-hidden />
                        </div>
                        <div>
                          <h2 className="mb-1 text-sm font-bold tracking-wide text-slate-800 uppercase">¿Para quién es este ciclo?</h2>
                          {paragraphs(cycle.forWho).map((p, i) => (
                            <p key={i} className="leading-relaxed font-medium text-slate-600 [&+p]:mt-3">
                              {p}
                            </p>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {cycle.methodology ? (
                    <div className="mb-8 inline-flex items-center gap-3 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-bold text-white shadow-lg">
                      <Layers size={18} className="text-web-yellow" aria-hidden />
                      <span>
                        METODOLOGÍA: <span className="text-web-cyan uppercase">{cycle.methodology}</span>
                      </span>
                    </div>
                  ) : null}

                  <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {cycle.startDate ? <InfoCard icon={Calendar} label="Inicio" value={cycle.startDate} color="cyan" /> : null}
                    {cycle.endDate ? <InfoCard icon={Calendar} label="Fin" value={cycle.endDate} color="magenta" /> : null}
                    {modality ? <InfoCard icon={MapPin} label="Modalidad" value={modality} color="blue" small /> : null}
                  </div>
                </Reveal>
              </div>

              {sideMedia ? (
                <div className="relative flex h-[500px] w-full items-center justify-center lg:h-[700px] lg:w-1/2">
                  <Reveal onMount from="zoom" className="relative flex h-full w-full items-center justify-center">
                    <div
                      aria-hidden
                      className="absolute top-1/2 left-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"
                    />
                    <div aria-hidden className="absolute right-0 bottom-0 h-64 w-64 rounded-full bg-web-cyan opacity-30 blur-[80px]" />
                    <div className="group relative h-full max-h-[650px] w-full overflow-hidden rounded-[3rem] border-8 border-white shadow-2xl">
                      <div aria-hidden className="absolute inset-0 z-10 bg-web-navy/10 transition-colors group-hover:bg-transparent" />
                      <SiteMedia
                        src={sideMedia}
                        alt=""
                        className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
                      />
                      {common.sideLabel || common.sideTitle ? (
                        <a
                          href="#modalidades"
                          className="group/panel absolute right-4 bottom-4 left-4 z-20 cursor-pointer rounded-web-2xl border border-white/50 bg-white/90 p-4 shadow-lg backdrop-blur-md transition-transform duration-300 hover:scale-105 md:right-8 md:bottom-8 md:left-8 md:p-6"
                        >
                          <span className="flex items-center justify-between gap-2">
                            <span>
                              <span className="mb-1 block text-[10px] font-bold tracking-widest text-slate-400 uppercase md:text-xs">
                                {common.sideLabel}
                              </span>
                              <span className="block text-lg leading-none font-black text-web-navy uppercase transition-colors group-hover/panel:text-web-cyan md:text-xl">
                                {common.sideTitle}
                              </span>
                            </span>
                            <span className="shrink-0 rounded-full bg-web-magenta p-2 text-white shadow-lg transition-colors group-hover/panel:bg-web-cyan md:p-3">
                              <Wifi className="md:h-6 md:w-6" aria-hidden />
                            </span>
                          </span>
                        </a>
                      ) : null}
                    </div>
                  </Reveal>
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {common.premium.length > 0 ? (
          <section className="mt-0 w-full">
            <div className="container mx-auto px-4">
              <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-r from-blue-600 to-teal-400 shadow-2xl">
                <div
                  aria-hidden
                  className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"
                />
                <div className="relative z-20 p-8 md:p-12 lg:p-16">
                  <div className="mb-10 text-center">
                    <h2 className="font-web-display text-4xl font-black tracking-tight text-white uppercase italic md:text-5xl">
                      {common.premiumTitle} <span className="text-web-yellow">{common.premiumHighlight}</span>
                    </h2>
                    <div aria-hidden className="mx-auto mt-4 h-1 w-24 rounded-full bg-white opacity-50" />
                  </div>
                  <ul className="grid grid-cols-1 gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
                    {common.premium.map((b) => (
                      <li key={b.id} className="group flex gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-web-xl border border-white/20 bg-white/10 shadow-lg transition-all duration-300 group-hover:bg-white/20">
                          <SiteIcon name={b.icon} size={24} className="text-white" aria-hidden />
                        </div>
                        <div>
                          <h3 className="mb-1 text-lg leading-tight font-bold text-white transition-colors group-hover:text-web-yellow">
                            {b.title}
                          </h3>
                          {b.text ? (
                            <p className="text-sm leading-relaxed text-blue-100 opacity-80 transition-opacity group-hover:opacity-100">
                              {b.text}
                            </p>
                          ) : null}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        ) : null}

        <section id="modalidades" className="container mx-auto scroll-mt-40 px-4 py-24">
          <div className="mb-16 text-center">
            <h2 className="font-web-display text-4xl font-black tracking-tight text-slate-800 uppercase md:text-5xl">
              {common.modalitiesTitle || "Modalidades"}
            </h2>
            <div aria-hidden className="mx-auto mt-4 h-2 w-24 rounded-full bg-web-cyan" />
          </div>
          <div className={cn("mx-auto grid grid-cols-1 gap-8 lg:gap-12", both ? "max-w-[95%] lg:grid-cols-2" : "max-w-2xl")}>
            {cycle.presencial.enabled ? (
              <ModalityCard
                kind="presencial"
                modality={cycle.presencial}
                title={common.presencialTitle || "Presencial"}
                subtitle={common.presencialSubtitle}
                benefitsTitle={common.presencialBenefitsTitle}
                benefits={modalityBenefits(cycle.presencial, common.presencialBenefits)}
                buttonLabel={common.enrollButton}
                href={enrollHref(base, cycle)}
              />
            ) : null}
            {cycle.virtual.enabled ? (
              <ModalityCard
                kind="virtual"
                modality={cycle.virtual}
                title={common.virtualTitle || "Virtual"}
                subtitle={common.virtualSubtitle}
                benefitsTitle={common.virtualBenefitsTitle}
                benefits={modalityBenefits(cycle.virtual, common.virtualBenefits)}
                buttonLabel={common.enrollButton}
                href={enrollHref(base, cycle)}
              />
            ) : null}
          </div>
        </section>

        {common.ctaTitle || common.ctaButton ? (
          <div className="container mx-auto px-4 pb-12 text-center">
            <Reveal>
              {common.ctaTitle ? <h2 className="mb-6 text-2xl font-bold text-slate-700">{common.ctaTitle}</h2> : null}
              {common.ctaButton ? (
                <Link
                  href={enrollHref(base, cycle)}
                  className="inline-flex items-center gap-3 rounded-full bg-web-magenta px-10 py-4 font-black tracking-wide text-white uppercase shadow-xl transition-all duration-300 hover:scale-105 hover:bg-pink-600 hover:shadow-2xl"
                >
                  {common.ctaButton} <ArrowRight size={20} aria-hidden />
                </Link>
              ) : null}
            </Reveal>
          </div>
        ) : null}
      </div>
    </div>
  );
}

const INFO_COLORS = {
  cyan: { border: "border-l-web-cyan", box: "bg-cyan-100 text-web-cyan" },
  magenta: { border: "border-l-web-magenta", box: "bg-pink-100 text-web-magenta" },
  blue: { border: "border-l-web-blue", box: "bg-indigo-100 text-web-blue" },
} as const;

function InfoCard({
  icon: Icon,
  label,
  value,
  color,
  small,
}: {
  icon: React.ComponentType<{ size?: number; "aria-hidden"?: boolean }>;
  label: string;
  value: string;
  color: keyof typeof INFO_COLORS;
  small?: boolean;
}) {
  const c = INFO_COLORS[color];
  return (
    <div
      className={cn(
        "group rounded-web-2xl border-l-8 bg-white p-6 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl",
        c.border,
      )}
    >
      <div className="mb-2 flex items-center gap-4">
        <div className={cn("flex h-12 w-12 items-center justify-center rounded-web-xl transition-transform group-hover:rotate-12", c.box)}>
          <Icon size={24} aria-hidden />
        </div>
        <p className="text-sm font-bold tracking-wider text-slate-400 uppercase">{label}</p>
      </div>
      <p className={cn("pl-2 font-black text-slate-800", small ? "text-xl" : "text-2xl")}>{value}</p>
    </div>
  );
}

function scheduleStyle(schedule: SiteSchedule, index: number) {
  const label = schedule.label.toLowerCase();
  if (label.includes("mañana")) return SCHEDULE_STYLES.morning;
  if (label.includes("tarde")) return SCHEDULE_STYLES.afternoon;
  if (label.includes("noche")) return SCHEDULE_STYLES.night;
  return [SCHEDULE_STYLES.morning, SCHEDULE_STYLES.afternoon, SCHEDULE_STYLES.night][index % 3];
}

const SCHEDULE_STYLES = {
  morning: { Icon: Sun, box: "border-orange-200 bg-orange-50", text: "text-orange-700", gradient: "from-orange-400 to-yellow-400" },
  afternoon: { Icon: Sunset, box: "border-rose-200 bg-rose-50", text: "text-rose-700", gradient: "from-pink-500 to-rose-400" },
  night: { Icon: Moon, box: "border-indigo-200 bg-indigo-50", text: "text-indigo-700", gradient: "from-indigo-500 to-violet-500" },
};

function ModalityCard({
  kind,
  modality,
  title,
  subtitle,
  benefitsTitle,
  benefits,
  buttonLabel,
  href,
}: {
  kind: "presencial" | "virtual";
  modality: SiteModality;
  title: string;
  subtitle: string;
  benefitsTitle: string;
  benefits: string[];
  buttonLabel: string;
  href: string;
}) {
  const presencial = kind === "presencial";
  const Icon = presencial ? MapPin : Wifi;
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white shadow-xl transition-all duration-300 hover:shadow-2xl">
      <div
        className={cn(
          "relative overflow-hidden bg-gradient-to-r p-8",
          presencial ? "from-web-blue to-blue-600" : "from-purple-600 to-web-magenta",
        )}
      >
        <div aria-hidden className="absolute top-0 right-0 -mt-10 -mr-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
        <div className="relative z-10 flex items-center gap-4">
          <div className="rounded-web-2xl bg-white/20 p-3 backdrop-blur-sm">
            <Icon className="text-white" size={32} aria-hidden />
          </div>
          <div>
            <h3 className="text-3xl font-black tracking-tight text-white uppercase italic">{title}</h3>
            {subtitle ? (
              <p className={cn("text-sm font-medium", presencial ? "text-blue-100" : "text-purple-100")}>{subtitle}</p>
            ) : null}
          </div>
        </div>
      </div>

      {modality.schedules.length > 0 || modality.days ? (
        <div className="p-8 pb-4">
          <div
            className={cn(
              "rounded-web-2xl border p-6",
              presencial ? "border-slate-100 bg-slate-50/50" : "border-purple-50 bg-purple-50/30",
            )}
          >
            <h4 className="mb-6 flex items-center gap-2 text-sm font-bold tracking-wider text-slate-800 uppercase">
              <ZipClock className={presencial ? "text-web-blue" : "text-purple-600"} size={16} aria-hidden /> Horarios de Clase
            </h4>
            {modality.days ? (
              <div
                className={cn(
                  "mb-4 inline-block rounded-web-lg border bg-white px-4 py-2",
                  presencial ? "border-slate-200" : "border-purple-100",
                )}
              >
                <span
                  className={cn("text-xs font-black tracking-widest uppercase", presencial ? "text-web-blue" : "text-purple-600")}
                >
                  Días: {modality.days}
                </span>
              </div>
            ) : null}
            <div className="grid grid-cols-1 gap-4">
              {modality.schedules.map((schedule, i) => {
                const style = scheduleStyle(schedule, i);
                const ScheduleIcon = style.Icon;
                return (
                  <div
                    key={schedule.id}
                    className={cn(
                      "group/item relative overflow-hidden rounded-web-2xl border-2 p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg",
                      style.box,
                    )}
                  >
                    <div className="relative z-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                      <div
                        className={cn(
                          "flex h-16 w-16 shrink-0 items-center justify-center rounded-web-2xl bg-gradient-to-br text-white shadow-lg transition-transform duration-300 group-hover/item:rotate-6",
                          style.gradient,
                        )}
                      >
                        <ScheduleIcon aria-hidden />
                      </div>
                      <div className="flex-grow">
                        <h5 className={cn("mb-1 text-sm font-bold tracking-widest uppercase opacity-90", style.text)}>
                          {schedule.label}
                        </h5>
                        <div className="flex items-center gap-3">
                          <span className="font-web-display text-3xl leading-none font-black tracking-tight text-slate-800 sm:text-4xl">
                            {schedule.time}
                          </span>
                        </div>
                      </div>
                    </div>
                    <ScheduleIcon
                      aria-hidden
                      className={cn("pointer-events-none absolute -right-6 -bottom-6 h-32 w-32 -rotate-12 opacity-5", style.text)}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : null}

      {benefits.length > 0 ? (
        <div className="px-8 pb-4">
          <div className="border-t border-slate-100 pt-4">
            <h4 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider text-slate-800 uppercase">
              <Star className="fill-web-yellow text-web-yellow" size={16} aria-hidden /> {benefitsTitle}
            </h4>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {benefits.map((b, i) => (
                <li key={i} className="flex items-center gap-2 text-sm font-medium text-slate-600">
                  <Check className={presencial ? "text-web-cyan" : "text-purple-500"} size={16} aria-hidden /> {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      <div className="mt-auto p-8 pt-2">
        <div className="overflow-hidden rounded-web-2xl border border-gray-100 shadow-lg transition-transform duration-500 group-hover:scale-[1.01]">
          {modality.priceImageUrl ? (
            <SiteMedia src={modality.priceImageUrl} alt={`Inversión ${title.toLowerCase()}`} className="h-auto w-full" />
          ) : null}
        </div>
        {buttonLabel ? (
          <Link
            href={href}
            className={cn(
              "mt-6 flex w-full items-center justify-center gap-2 rounded-web-xl py-4 font-black tracking-wide text-white uppercase shadow-lg transition-colors",
              presencial ? "bg-web-navy hover:bg-web-blue" : "bg-purple-600 hover:bg-purple-700",
            )}
          >
            {buttonLabel} <ArrowRight size={18} aria-hidden />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
