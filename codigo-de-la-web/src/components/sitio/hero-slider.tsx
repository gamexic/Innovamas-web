"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { isVideoUrl } from "@/lib/site/schema";
import { cn } from "@/lib/utils";
import { SiteMedia } from "./site-media";

export interface HeroSlide {
  id: string;
  mediaUrl: string;
  mobileMediaUrl: string;
  alt: string;
  href: string;
  external: boolean;
}

/** Cada foto se queda 5 segundos; un video, hasta que termina. */
const INTERVAL_MS = 5000;
const PHONE = "(max-width: 639px)";

function subscribePhone(onChange: () => void) {
  const media = window.matchMedia(PHONE);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

/**
 * Carrusel del inicio, igual al de la web anterior: alto fijo por tamaño de
 * pantalla y la foto estirada a todo el ancho. Si una foto tiene versión para
 * celular, en el celular se usa esa. Un video pasa a la siguiente foto cuando
 * termina.
 */
export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const isPhone = useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
  const touchStart = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback(
    (next: number) => setIndex(((next % count) + count) % count),
    [count],
  );

  const current = slides[index];
  const currentSrc =
    isPhone && current?.mobileMediaUrl ? current.mobileMediaUrl : (current?.mediaUrl ?? "");
  const currentIsVideo = isVideoUrl(currentSrc);

  useEffect(() => {
    // Un video pasa al siguiente cuando termina (ver onEnded).
    if (count < 2 || currentIsVideo) return;
    const timer = window.setTimeout(() => go(index + 1), INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [count, currentIsVideo, index, go]);

  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Ciclos destacados"
      className="group relative h-[220px] w-full bg-slate-50 transition-all duration-300 sm:h-[350px] md:h-[480px] lg:h-[calc(100vh-140px)]"
      onTouchStart={(e) => {
        touchStart.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        const end = e.changedTouches[0]?.clientX;
        touchStart.current = null;
        if (start == null || end == null) return;
        if (Math.abs(end - start) > 40) go(index + (end < start ? 1 : -1));
      }}
    >
      {slides.map((slide, i) => {
        const active = i === index;
        const src = isPhone && slide.mobileMediaUrl ? slide.mobileMediaUrl : slide.mediaUrl;
        const media = isVideoUrl(src) ? (
          <SiteMedia
            src={src}
            alt={slide.alt}
            className="h-full w-full object-cover"
            playing={active}
            loop={count < 2}
            onEnded={() => {
              if (active) go(i + 1);
            }}
          />
        ) : (
          <picture className="block h-full w-full">
            {slide.mobileMediaUrl && !isVideoUrl(slide.mobileMediaUrl) ? (
              <source media={PHONE} srcSet={slide.mobileMediaUrl} />
            ) : null}
            <img
              src={slide.mediaUrl}
              alt={slide.alt}
              className="h-full w-full object-fill object-center"
              fetchPriority={i === 0 ? "high" : "auto"}
            />
          </picture>
        );
        return (
          <div
            key={slide.id}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${i + 1} de ${count}`}
            aria-hidden={!active}
            inert={!active}
            className={cn(
              "absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-in-out",
              active ? "z-10 opacity-100" : "z-0 opacity-0",
            )}
          >
            {slide.href ? (
              slide.external ? (
                <a href={slide.href} target="_blank" rel="noopener noreferrer" className="block h-full w-full">
                  {media}
                </a>
              ) : (
                <Link href={slide.href} className="block h-full w-full">
                  {media}
                </Link>
              )
            ) : (
              media
            )}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-b from-black/5 via-transparent to-black/30"
            />
          </div>
        );
      })}

      {count > 1 ? (
        <>
          <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-between px-2 md:px-4">
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Foto anterior"
              className="pointer-events-auto rounded-full border border-white/20 bg-black/20 p-1 text-white backdrop-blur-sm transition-all hover:scale-110 hover:bg-web-navy md:p-3"
            >
              <ChevronLeft aria-hidden className="md:h-8 md:w-8" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Foto siguiente"
              className="pointer-events-auto rounded-full border border-white/20 bg-black/20 p-1 text-white backdrop-blur-sm transition-all hover:scale-110 hover:bg-web-navy md:p-3"
            >
              <ChevronRight aria-hidden className="md:h-8 md:w-8" />
            </button>
          </div>
          <div className="absolute right-0 bottom-4 left-0 z-30 flex justify-center gap-1.5 md:bottom-8 md:gap-3">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Ver foto ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                className={cn(
                  // El área de toque es más grande que el punto (after), sin cambiar cómo se ve.
                  "relative rounded-full border border-black/10 shadow-sm transition-all duration-300 after:absolute after:-inset-2 after:content-['']",
                  i === index ? "h-1 w-4 bg-web-cyan md:h-3 md:w-10" : "h-1 w-1 bg-white/60 hover:bg-white md:h-3 md:w-3",
                )}
              />
            ))}
          </div>
        </>
      ) : null}
    </section>
  );
}
