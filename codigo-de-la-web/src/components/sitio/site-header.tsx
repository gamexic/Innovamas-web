"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { ChevronDown, ChevronRight, LogIn, Menu, MessageCircle, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { siteHref, sitePagePath } from "@/lib/site/hosts";
import type { MenuCycle, MenuGroup, MenuUniversity, ResolvedLink } from "@/lib/site/view";
import { ZipFacebook, ZipInstagram, ZipTikTok } from "./zip-icons";

interface Props {
  base: string;
  logoUrl: string;
  slogan: string;
  phone: string;
  telHref: string;
  whatsappHref: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  enrollLabel: string;
  enrollShortLabel: string;
  enroll: ResolvedLink | null;
  /** Dirección del aula virtual (botón «Aula virtual» junto a Matrícula). */
  aulaUrl: string;
  /** Menú CICLOS del celular y orden de la página Ciclos. */
  menu: MenuUniversity[];
  /** Menú CICLOS que se abre en computadora (puede llevar otro ciclo primero). */
  desktopMenu: MenuUniversity[];
}

const NAV = [
  { path: "/", label: "INICIO" },
  { path: "/nosotros", label: "NOSOTROS" },
  { path: "/ciclos", label: "CICLOS" },
  { path: "/sedes", label: "SEDES" },
  { path: "/recursos", label: "RECURSOS" },
] as const;

// Los submenús se abren con el mouse (como la web del zip) y también cuando
// se llega a ellos con el teclado (Tab), sin cambiar cómo se ven.
const DROPDOWN =
  "absolute left-0 z-50 w-64 translate-y-2 pt-2 opacity-0 pointer-events-none transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-hover:pointer-events-auto group-has-[:focus-visible]:translate-y-0 group-has-[:focus-visible]:opacity-100 group-has-[:focus-visible]:pointer-events-auto";
const SUBMENU =
  "absolute top-0 left-full w-64 translate-x-[-10px] pl-2 opacity-0 pointer-events-none transition-all duration-300 ease-out group-hover/submenu:translate-x-0 group-hover/submenu:opacity-100 group-hover/submenu:pointer-events-auto group-has-[:focus-visible]/submenu:translate-x-0 group-has-[:focus-visible]/submenu:opacity-100 group-has-[:focus-visible]/submenu:pointer-events-auto";
const DEEP_MENU =
  "absolute top-0 left-full w-64 translate-x-[-10px] pl-2 opacity-0 pointer-events-none transition-all duration-300 ease-out group-hover/deep:translate-x-0 group-hover/deep:opacity-100 group-hover/deep:pointer-events-auto group-has-[:focus-visible]/deep:translate-x-0 group-has-[:focus-visible]/deep:opacity-100 group-has-[:focus-visible]/deep:pointer-events-auto";
const PANEL = "rounded-web-xl border border-gray-100 bg-white py-2 shadow-xl";

/**
 * Menú de arriba, igual al de la web del zip. En el inicio va sobre el
 * degradado (letras blancas); en las demás páginas es blanco con la franja de
 * colores arriba. CICLOS abre universidades › ciclos › ciclos del grupo.
 */
export function SiteHeader(props: Props) {
  const { base } = props;
  const pathname = sitePagePath(usePathname() ?? "/", base);
  const isHome = pathname === siteHref(base, "/") || pathname === `${base}/`;
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileCyclesOpen, setMobileCyclesOpen] = useState(false);
  const menuId = useId();
  const cyclesId = useId();

  // Cierra el menú del celular al cambiar de página.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  // Como en el zip: cada botón se marca solo en su propia página.
  const isActive = (path: string) => (path === "/" ? isHome : pathname === siteHref(base, path));

  const socials = [
    { href: props.facebook, label: "Facebook", icon: <ZipFacebook size={18} /> },
    { href: props.instagram, label: "Instagram", icon: <ZipInstagram size={18} /> },
    { href: props.tiktok, label: "TikTok", icon: <ZipTikTok size={18} /> },
  ].filter((s) => s.href);

  const navLink = (active: boolean) =>
    cn(
      "flex items-center rounded-full px-5 py-2 text-base font-bold tracking-wide uppercase transition-all duration-200",
      active
        ? isHome
          ? "bg-white text-web-blue shadow-lg"
          : "bg-blue-50 text-web-blue"
        : isHome
          ? "text-white/90 hover:bg-white/20 hover:text-white"
          : "text-slate-600 hover:bg-slate-50 hover:text-web-blue",
    );

  const close = () => setMenuOpen(false);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full font-web-sans shadow-lg transition-all duration-300",
        isHome ? "border-b border-white/10 bg-web-gradient text-white" : "bg-white text-slate-800",
      )}
    >
      {/* Franja de arriba: lema, redes, teléfono y WhatsApp */}
      <div
        className={cn(
          "px-4 py-2 transition-colors duration-300",
          isHome ? "border-none bg-transparent text-white" : "bg-web-gradient text-white",
        )}
      >
        <div className="container mx-auto flex items-center justify-between text-sm font-bold md:text-base">
          <div className="flex items-center space-x-4">
            {props.slogan ? <span className="hidden sm:inline">{props.slogan}</span> : null}
            {socials.length > 0 ? (
              <div className="flex items-center gap-3 border-l border-white/30 pl-4">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${s.label} de Innovamas (se abre en otra pestaña)`}
                    className="transform transition-colors duration-200 hover:scale-110 hover:text-web-yellow"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            ) : null}
          </div>
          <div className="flex items-center space-x-4">
            {props.phone ? (
              props.telHref ? (
                <a href={props.telHref} className="flex items-center gap-1">
                  <Phone size={16} /> <span>{props.phone}</span>
                </a>
              ) : (
                <div className="flex items-center gap-1">
                  <Phone size={16} /> <span>{props.phone}</span>
                </div>
              )
            ) : null}
            {props.whatsappHref ? (
              <a
                href={props.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 transition hover:text-web-yellow"
              >
                <MessageCircle size={16} /> <span>WhatsApp</span>
              </a>
            ) : null}
            <a href={props.aulaUrl} className="hidden items-center gap-1 transition hover:text-web-yellow sm:flex xl:hidden">
              <LogIn size={16} aria-hidden="true" /> <span>Aula virtual</span>
            </a>
          </div>
        </div>
      </div>

      {/* Logo, menú y Matrícula */}
      <div className="relative container mx-auto px-4">
        <div className="flex h-20 items-center justify-between md:h-24">
          <Link
            href={siteHref(base, "/")}
            aria-label="Innovamas, ir al inicio"
            className="group flex shrink-0 items-center gap-1.5 md:gap-2"
          >
            {props.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={props.logoUrl}
                alt="Innovamas Academia"
                className={cn(
                  "h-16 w-auto object-contain transition-transform duration-300 group-hover:scale-105 md:h-20",
                  isHome && "drop-shadow-lg",
                )}
              />
            ) : (
              <span className="font-web-display text-3xl font-black">Innovamas</span>
            )}
          </Link>

          <nav aria-label="Principal" className="hidden items-center space-x-2 lg:flex">
            {NAV.map((item) =>
              item.path === "/ciclos" ? (
                <div key={item.path} className="group relative">
                  <Link
                    href={siteHref(base, item.path)}
                    aria-current={isActive(item.path) ? "page" : undefined}
                    className={navLink(isActive(item.path))}
                  >
                    {item.label}{" "}
                    <ChevronDown
                      size={16}
                      className="mt-0.5 ml-1 transition-transform duration-300 group-hover:rotate-180"
                    />
                  </Link>
                  {props.desktopMenu.length > 0 ? (
                    <div className={DROPDOWN}>
                      <div className={cn(PANEL, "overflow-visible")}>
                        {props.desktopMenu.map((u) => (
                          <UniversityItem key={u.id} university={u} />
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div key={item.path} className="group relative">
                  <Link
                    href={siteHref(base, item.path)}
                    aria-current={isActive(item.path) ? "page" : undefined}
                    className={navLink(isActive(item.path))}
                  >
                    {item.label}
                  </Link>
                </div>
              ),
            )}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <a
              href={props.aulaUrl}
              className={cn(
                "hidden items-center gap-2 rounded-full border-2 px-5 py-2.5 xl:inline-flex text-sm font-black tracking-wide whitespace-nowrap uppercase transition-all hover:-translate-y-0.5",
                isHome
                  ? "border-white/80 text-white hover:bg-white hover:text-web-blue"
                  : "border-web-blue text-web-blue hover:bg-web-blue hover:text-white",
              )}
            >
              <LogIn size={18} aria-hidden="true" />
              Aula virtual
            </a>
            {props.enroll && props.enrollLabel ? (
              <EnrollLink
                link={props.enroll}
                className={cn(
                  "transform rounded-full px-8 py-3 text-base font-black tracking-wide uppercase shadow-lg ring-2 ring-web-magenta/50 transition-all hover:-translate-y-0.5 hover:shadow-xl",
                  isHome
                    ? "bg-white text-web-magenta hover:bg-web-magenta hover:text-white"
                    : "bg-web-magenta text-white hover:bg-pink-600",
                )}
              >
                {props.enrollLabel}
              </EnrollLink>
            ) : null}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            {props.enroll && (props.enrollShortLabel || props.enrollLabel) ? (
              <EnrollLink
                link={props.enroll}
                className={cn(
                  "rounded-web-md px-3 py-1.5 text-xs font-bold whitespace-nowrap uppercase shadow-sm sm:px-4 sm:py-2 sm:text-sm",
                  isHome ? "bg-white text-web-magenta" : "bg-web-magenta text-white",
                )}
              >
                {props.enrollShortLabel || props.enrollLabel}
              </EnrollLink>
            ) : null}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
              className={cn(
                "rounded-web-md p-1.5 transition-colors focus:outline-none sm:p-2",
                isHome
                  ? "bg-white/20 text-white hover:bg-white/30"
                  : "bg-slate-100 text-web-navy hover:text-web-blue",
              )}
            >
              <Menu size={24} />
            </button>
          </div>
        </div>
      </div>

      {/* Menú del celular */}
      {menuOpen ? (
        <nav
          id={menuId}
          aria-label="Menú del celular"
          className="absolute top-full left-0 z-50 flex w-full flex-col gap-2 border-t border-gray-100 bg-white px-4 py-4 shadow-xl lg:hidden"
        >
          {NAV.map((item) =>
            item.path === "/ciclos" ? (
              <div key={item.path} className="flex flex-col">
                <div className="flex w-full items-center justify-between rounded-web-lg font-bold text-slate-600 transition-colors hover:bg-blue-50">
                  <Link
                    href={siteHref(base, item.path)}
                    onClick={close}
                    aria-current={isActive(item.path) ? "page" : undefined}
                    className="flex-grow px-4 py-3 hover:text-web-blue"
                  >
                    {item.label}
                  </Link>
                  {props.menu.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setMobileCyclesOpen((v) => !v)}
                      aria-expanded={mobileCyclesOpen}
                      aria-controls={cyclesId}
                      aria-label={mobileCyclesOpen ? "Ocultar los ciclos" : "Ver los ciclos"}
                      className="px-4 py-3 hover:text-web-blue focus:outline-none"
                    >
                      <ChevronDown
                        size={16}
                        className={cn("transition-transform duration-300", mobileCyclesOpen && "rotate-180")}
                      />
                    </button>
                  ) : null}
                </div>
                {props.menu.length > 0 ? (
                  <div
                    id={cyclesId}
                    inert={!mobileCyclesOpen}
                    className={cn(
                      "overflow-hidden transition-all duration-300 ease-in-out",
                      mobileCyclesOpen ? "max-h-[800px] opacity-100" : "max-h-0 opacity-0",
                    )}
                  >
                    <div className="pb-2 pl-4">
                      <div className="ml-2 flex flex-col gap-1 border-l-2 border-slate-100 pl-4">
                        {props.menu.map((u, index) => (
                          <MobileUniversity key={u.id} university={u} first={index === 0} onNavigate={close} />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : (
              <Link
                key={item.path}
                href={siteHref(base, item.path)}
                onClick={close}
                aria-current={isActive(item.path) ? "page" : undefined}
                className="rounded-web-lg px-4 py-3 font-bold text-slate-600 transition-colors hover:bg-blue-50 hover:text-web-blue"
              >
                {item.label}
              </Link>
            ),
          )}
          <a
            href={props.aulaUrl}
            onClick={close}
            className="mt-1 flex items-center gap-2 rounded-web-lg border-2 border-web-blue px-4 py-3 font-bold text-web-blue transition-colors hover:bg-web-blue hover:text-white"
          >
            <LogIn size={18} aria-hidden="true" />
            AULA VIRTUAL
          </a>
        </nav>
      ) : null}
    </header>
  );
}

function UniversityItem({ university }: { university: MenuUniversity }) {
  return (
    <div className="group/submenu relative">
      <Link
        href={university.href}
        className="flex items-center justify-between px-6 py-3 text-base font-bold text-slate-600 transition-colors hover:bg-blue-50 hover:text-web-blue"
      >
        {university.name} <ChevronRight size={16} />
      </Link>
      {university.items.length > 0 ? (
        <div className={SUBMENU}>
          <div className={PANEL}>
            {university.items.map((item) =>
              item.kind === "group" ? (
                <GroupItem key={item.id} group={item} />
              ) : (
                <Link
                  key={item.id}
                  href={item.href}
                  className="block px-6 py-3 text-sm font-semibold text-slate-500 transition-colors hover:bg-blue-50 hover:text-web-blue"
                >
                  {item.name}
                </Link>
              ),
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function GroupItem({ group }: { group: MenuGroup }) {
  return (
    <div className="group/deep relative">
      <div className="flex cursor-pointer items-center justify-between px-6 py-3 text-sm font-semibold text-slate-500 transition-colors hover:bg-blue-50 hover:text-web-blue">
        {group.name} <ChevronRight size={14} />
      </div>
      <div className={DEEP_MENU}>
        <div className={PANEL}>
          {group.cycles.map((c) => (
            <Link
              key={c.id}
              href={c.href}
              className="block px-6 py-3 text-sm font-medium text-slate-500 transition-colors hover:bg-blue-50 hover:text-web-blue"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function MobileUniversity({
  university,
  first,
  onNavigate,
}: {
  university: MenuUniversity;
  first: boolean;
  onNavigate: () => void;
}) {
  // Como en el zip: el nombre de la universidad y debajo todos sus ciclos,
  // también los que están dentro de un grupo (Escolar Sabatino, etc.).
  const cycles: MenuCycle[] = university.items.flatMap((item) =>
    item.kind === "group" ? item.cycles : [item],
  );
  return (
    <>
      <span
        className={cn(
          "mb-1 text-xs font-black tracking-widest text-slate-400 uppercase",
          first ? "mt-2" : "mt-4",
        )}
      >
        {university.name}
      </span>
      {cycles.map((c) => (
        <Link
          key={c.id}
          href={c.href}
          onClick={onNavigate}
          className="block py-2 text-sm font-semibold text-slate-500 hover:text-web-blue"
        >
          {c.name}
        </Link>
      ))}
    </>
  );
}

function EnrollLink({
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
