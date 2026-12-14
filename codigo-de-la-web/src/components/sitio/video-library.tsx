"use client";

import { useState } from "react";
import { ArrowRight, Atom, BookOpen, Calculator, CirclePlay, Funnel, Languages, Microscope } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SiteVideo } from "@/lib/site/schema";
import { CARD_SOLID } from "./site-colors";
import { ZipFacebook, ZipInstagram, ZipTikTok } from "./zip-icons";

const ALL = "Todos";

function categoryIcon(category: string) {
  const name = category.toLowerCase();
  if (name.includes("mat")) return Calculator;
  if (name.includes("cien") || name.includes("quím") || name.includes("fís")) return Atom;
  if (name.includes("bio")) return Microscope;
  if (name.includes("letra") || name.includes("lengua") || name.includes("verbal")) return Languages;
  return BookOpen;
}

/** De dónde es el enlace: para el texto «Ver en Instagram» y su ícono. */
function platform(url: string): { label: string; Icon: React.ComponentType<{ size?: number; className?: string }> } {
  let host = "";
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {
    host = "";
  }
  if (host.endsWith("instagram.com")) return { label: "Ver en Instagram", Icon: ZipInstagram };
  if (host.endsWith("tiktok.com")) return { label: "Ver en TikTok", Icon: ZipTikTok };
  if (host.endsWith("facebook.com") || host === "fb.watch") return { label: "Ver en Facebook", Icon: ZipFacebook };
  if (host.endsWith("youtube.com") || host === "youtu.be") return { label: "Ver en YouTube", Icon: CirclePlay };
  return { label: "Ver la clase", Icon: CirclePlay };
}

/**
 * Clases gratis con botones para filtrar por categoría (Matemáticas, Ciencias…).
 * `children` es el título y el texto de la sección: los botones van justo debajo,
 * dentro del mismo bloque, como en la web del zip.
 */
export function VideoLibrary({ videos, children }: { videos: SiteVideo[]; children?: React.ReactNode }) {
  const [filter, setFilter] = useState(ALL);
  const categories = Array.from(new Set(videos.map((v) => v.category.trim()).filter(Boolean)));
  const shown = filter === ALL ? videos : videos.filter((v) => v.category.trim() === filter);

  if (videos.length === 0) return null;

  const chip = (value: string, Icon: React.ComponentType<{ size?: number }>) => (
    <button
      key={value}
      type="button"
      aria-pressed={filter === value}
      onClick={() => setFilter(value)}
      className={cn(
        "flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-bold shadow-md transition-all duration-300 hover:-translate-y-1",
        filter === value
          ? "bg-web-navy text-white ring-4 ring-web-blue/20"
          : "bg-white text-slate-600 hover:bg-slate-100",
      )}
    >
      <Icon size={16} /> {value}
    </button>
  );

  return (
    <>
      <div className="mb-10 text-center">
        {children}
        {categories.length > 1 ? (
          <div className="flex flex-wrap justify-center gap-3 md:gap-4" role="group" aria-label="Filtrar las clases">
            {chip(ALL, Funnel)}
            {categories.map((c) => chip(c, categoryIcon(c)))}
          </div>
        ) : null}
      </div>

      <ul className="mx-auto grid max-w-6xl grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((video) => {
          const { label, Icon } = platform(video.url);
          return (
            <li key={video.id}>
              <a
                href={video.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block h-full overflow-hidden rounded-web-2xl border border-gray-100 bg-white shadow-lg transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
              >
                <div className={cn("relative flex h-28 items-center justify-center overflow-hidden", CARD_SOLID[video.color])}>
                  <div aria-hidden className="absolute inset-0 bg-black/10" />
                  <div
                    aria-hidden
                    className="absolute -right-6 -bottom-6 rotate-12 text-white opacity-20 transition-transform duration-500 group-hover:scale-110"
                  >
                    <CirclePlay size={100} strokeWidth={2} />
                  </div>
                  <div className="relative z-10 flex flex-col items-center">
                    <div className="mb-1 rounded-full bg-white/20 p-3 backdrop-blur-md transition-transform group-hover:scale-110">
                      <Icon size={28} className="text-white" />
                    </div>
                    <span className="mt-1 text-xs font-bold tracking-widest text-white uppercase">{label}</span>
                  </div>
                </div>
                <div className="relative p-6">
                  <div className="absolute top-0 right-6 -translate-y-1/2">
                    <span className="rounded-full bg-slate-800 px-3 py-1 text-[10px] font-bold tracking-wider text-white uppercase shadow-md">
                      {video.category}
                    </span>
                  </div>
                  <h3 className="mb-1 text-2xl font-black text-slate-800 transition-colors group-hover:text-web-blue">
                    {video.subject}
                  </h3>
                  {video.topic ? <p className="mb-4 text-sm font-medium text-web-magenta">{video.topic}</p> : null}
                  {video.teacher ? (
                    <p className="flex items-center gap-2 border-t border-slate-100 pt-4 text-xs font-bold tracking-wider text-slate-400 uppercase">
                      <BookOpen size={14} aria-hidden /> {video.teacher}
                    </p>
                  ) : null}
                  <p className="mt-4 flex -translate-x-4 items-center text-sm font-bold text-web-navy opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
                    Reproducir Clase <ArrowRight size={16} className="ml-2" aria-hidden />
                  </p>
                  <span className="sr-only">(se abre en otra pestaña)</span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
