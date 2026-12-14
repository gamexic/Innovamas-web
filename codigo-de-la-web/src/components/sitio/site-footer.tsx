import Link from "next/link";
import { ChevronRight, GraduationCap, Lock, Mail, MapPin, Phone, Trophy } from "lucide-react";
import { siteHref } from "@/lib/site/hosts";
import type { SiteContent } from "@/lib/site/schema";
import type { CycleOptionGroup } from "@/lib/site/view";
import { ContactForm } from "./contact-form";
import { ZipFacebook, ZipInstagram, ZipTikTok } from "./zip-icons";

interface Props {
  base: string;
  footer: SiteContent["footer"];
  contact: SiteContent["contact"];
  social: SiteContent["social"];
  cycleGroups: CycleOptionGroup[];
  aulaUrl: string;
}

const EXPLORE = [
  { path: "/", label: "Inicio" },
  { path: "/nosotros", label: "Nosotros" },
  { path: "/ciclos", label: "Ciclos Académicos" },
  { path: "/sedes", label: "Nuestras Sedes" },
  { path: "/recursos", label: "Recursos" },
];

const SOCIAL_BUTTON =
  "flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-sm transition-all duration-300 hover:bg-white";

/** Pie de página igual al de la web del zip, con los datos de «Página web». */
export function SiteFooter({ base, footer, contact, social, cycleGroups, aulaUrl }: Props) {
  const socials = [
    { href: social.facebook, label: "Facebook", hover: "hover:text-blue-600", icon: <ZipFacebook size={24} /> },
    { href: social.instagram, label: "Instagram", hover: "hover:text-pink-600", icon: <ZipInstagram size={24} /> },
    { href: social.tiktok, label: "TikTok", hover: "hover:text-black", icon: <ZipTikTok size={22} /> },
  ].filter((s) => s.href);
  const hoursDays = footer.hoursDays || contact.hoursDays;
  const hoursTime = footer.hoursTime || contact.hoursTime;

  return (
    <footer className="relative overflow-hidden bg-web-navy pt-20 pb-10 font-web-sans text-white">
      <div aria-hidden className="absolute inset-0 z-0 bg-web-gradient opacity-90"></div>
      <div
        aria-hidden
        className="absolute inset-0 z-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"
      ></div>
      <div
        aria-hidden
        className="pointer-events-none absolute top-0 right-0 h-[500px] w-[500px] translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-10 blur-[100px]"
      ></div>
      <div
        aria-hidden
        className="pointer-events-none absolute bottom-0 left-0 h-[500px] w-[500px] -translate-x-1/2 translate-y-1/2 rounded-full bg-web-magenta opacity-20 blur-3xl"
      ></div>

      {footer.leftBadgeTitle || footer.leftBadgeText ? (
        <div
          aria-hidden
          className="web-float pointer-events-none absolute bottom-32 left-8 z-10 hidden flex-col items-center gap-3 opacity-80 xl:flex 2xl:left-24"
        >
          <div className="-rotate-6 transform rounded-web-2xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-md">
            <Trophy size={48} strokeWidth={1.5} className="text-web-yellow drop-shadow-lg" />
          </div>
          <div className="text-center">
            <p className="text-sm font-black tracking-widest text-white uppercase drop-shadow-md">{footer.leftBadgeTitle}</p>
            <p className="text-xs font-bold tracking-wide text-web-yellow">{footer.leftBadgeText}</p>
          </div>
        </div>
      ) : null}
      {footer.rightBadgeTitle || footer.rightBadgeText ? (
        <div
          aria-hidden
          className="web-float pointer-events-none absolute right-8 bottom-32 z-10 hidden flex-col items-center gap-3 opacity-80 xl:flex 2xl:right-24"
          style={{ animationDelay: "2s" }}
        >
          <div className="rotate-6 transform rounded-web-2xl border border-white/20 bg-white/10 p-5 shadow-2xl backdrop-blur-md">
            <GraduationCap size={48} strokeWidth={1.5} className="text-web-cyan drop-shadow-lg" />
          </div>
          <div className="text-center">
            <p className="text-sm font-black tracking-widest text-white uppercase drop-shadow-md">{footer.rightBadgeTitle}</p>
            <p className="text-xs font-bold tracking-wide text-web-cyan">{footer.rightBadgeText}</p>
          </div>
        </div>
      ) : null}

      <div className="relative z-10 container mx-auto px-4">
        <div className="mb-20 grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="space-y-8 text-center lg:col-span-5 lg:text-left">
            {footer.logoUrl ? (
              <div className="inline-block transform transition-transform duration-500 hover:scale-105">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={footer.logoUrl} alt="Academia Innovamas" className="h-32 w-auto object-contain drop-shadow-2xl md:h-40" />
              </div>
            ) : null}
            {footer.title || footer.titleHighlight || footer.text ? (
              <div>
                {footer.title || footer.titleHighlight ? (
                  <h2 className="mb-4 font-web-display text-3xl leading-tight font-black tracking-tight md:text-5xl">
                    {footer.title} {footer.title && footer.titleHighlight ? <br /> : null}
                    <span className="web-text-shadow-hard text-web-yellow">{footer.titleHighlight}</span>
                  </h2>
                ) : null}
                {footer.text ? (
                  <p className="mx-auto max-w-md text-lg leading-relaxed font-medium text-blue-100 opacity-90 lg:mx-0">
                    {footer.text}
                  </p>
                ) : null}
              </div>
            ) : null}
            {socials.length > 0 ? (
              <div className="flex justify-center gap-4 pt-4 lg:justify-start">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.label} de Innovamas (se abre en otra pestaña)`}
                    className={`${SOCIAL_BUTTON} ${s.hover}`}
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {contact.whatsapp ? (
            <div className="lg:col-span-7">
              <div className="relative overflow-hidden rounded-[2.5rem] border border-white/20 bg-white/10 p-8 shadow-2xl backdrop-blur-md md:p-10">
                <div
                  aria-hidden
                  className="pointer-events-none absolute top-0 right-0 h-32 w-32 rounded-full bg-web-cyan opacity-20 blur-3xl"
                ></div>
                <h3 className="mb-6 flex items-center gap-2 text-2xl font-bold">
                  <span className="rounded bg-web-yellow p-1 text-web-navy">
                    <Mail size={20} />
                  </span>
                  {footer.formTitle || "Escríbenos ahora"}
                </h3>
                <ContactForm
                  variant="footer"
                  whatsapp={contact.whatsapp}
                  cycleGroups={cycleGroups}
                  buttonLabel={footer.formButton}
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="my-12 border-t border-white/20"></div>

        <div className="relative mx-auto grid max-w-6xl grid-cols-1 justify-items-center gap-12 md:grid-cols-3 md:justify-items-start lg:gap-16">
          <div className="w-full max-w-xs">
            <h4 className="mb-6 flex items-center justify-center gap-2 text-xl font-black md:justify-start">
              <span className="h-1 w-8 rounded-full bg-web-cyan"></span> Explorar
            </h4>
            <ul className="space-y-3">
              {EXPLORE.map((item) => (
                <li key={item.path} className="flex justify-center md:justify-start">
                  <Link
                    href={siteHref(base, item.path)}
                    className="flex items-center gap-2 text-blue-100 transition-transform duration-300 hover:translate-x-2 hover:text-white"
                  >
                    <ChevronRight size={14} className="text-web-yellow" /> {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="w-full max-w-xs">
            <h4 className="mb-6 flex items-center justify-center gap-2 text-xl font-black md:justify-start">
              <span className="h-1 w-8 rounded-full bg-web-magenta"></span> Contacto
            </h4>
            <ul className="space-y-4">
              {contact.address ? (
                <li className="flex items-start justify-center gap-4 text-left md:justify-start">
                  <div className="shrink-0 rounded-web-lg bg-white/10 p-2 text-web-yellow">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <strong className="block text-white">Sede Principal</strong>
                    <span className="text-sm text-blue-100">{contact.address}</span>
                  </div>
                </li>
              ) : null}
              {contact.phone ? (
                <li className="flex items-center justify-center gap-4 text-left md:justify-start">
                  <div className="shrink-0 rounded-web-lg bg-white/10 p-2 text-web-cyan">
                    <Phone size={20} />
                  </div>
                  <div>
                    <strong className="block text-white">Teléfono</strong>
                    <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className="text-sm text-blue-100">
                      {contact.phone}
                    </a>
                  </div>
                </li>
              ) : null}
              {contact.email ? (
                <li className="flex items-center justify-center gap-4 text-left md:justify-start">
                  <div className="shrink-0 rounded-web-lg bg-white/10 p-2 text-white">
                    <Mail size={20} />
                  </div>
                  <div>
                    <strong className="block text-white">Correo</strong>
                    <a href={`mailto:${contact.email}`} className="text-sm break-all text-blue-100">
                      {contact.email}
                    </a>
                  </div>
                </li>
              ) : null}
            </ul>
          </div>

          {hoursDays || hoursTime ? (
            <div className="w-full max-w-xs">
              <h4 className="mb-6 flex items-center justify-center gap-2 text-xl font-black md:justify-start">
                <span className="h-1 w-8 rounded-full bg-white"></span> Horario
              </h4>
              <div className="rounded-web-xl border border-white/5 bg-black/20 p-6">
                <p className="mb-2 flex justify-between border-b border-white/10 pb-2 text-sm">
                  <span className="text-blue-100">{hoursDays}</span>
                  <span className="font-bold">{hoursTime}</span>
                </p>
                {footer.hoursNote ? (
                  <p className="mt-2 text-center text-xs text-blue-200 italic">{footer.hoursNote}</p>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-sm font-medium text-blue-200/60 md:flex-row">
          <p className="text-center md:text-left">{footer.copyright}</p>
          <div className="flex items-center justify-center gap-6">
            <Link href={siteHref(base, "/")} className="transition-colors hover:text-white">
              Términos y Condiciones
            </Link>
            <Link href={siteHref(base, "/")} className="transition-colors hover:text-white">
              Política de Privacidad
            </Link>
            <a href={aulaUrl} className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
              <Lock size={14} aria-hidden="true" />
              Aula virtual
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
