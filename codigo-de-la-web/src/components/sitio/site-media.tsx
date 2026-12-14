"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { isVideoUrl } from "@/lib/site/schema";

/**
 * Foto o video de la web. Cada espacio de imagen acepta las dos cosas: si la
 * dirección termina en .mp4 o .webm se muestra como video sin sonido, que se
 * repite solo. Con «reducir movimiento» activado, el video queda quieto y se
 * puede reproducir con sus controles.
 */

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const media = window.matchMedia(REDUCED_MOTION);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

interface Props {
  src: string;
  alt: string;
  className?: string;
  /** Foto principal de la página: se carga primero. */
  priority?: boolean;
  /** Para videos del carrusel: solo se reproduce el que está a la vista. */
  playing?: boolean;
  /** Para videos del carrusel: se repite (true) o avisa al terminar. */
  loop?: boolean;
  onEnded?: () => void;
  style?: React.CSSProperties;
}

export function SiteMedia({
  src,
  alt,
  className,
  priority,
  playing = true,
  loop = true,
  onEnded,
  style,
}: Props) {
  if (!src) return null;
  if (isVideoUrl(src)) {
    return (
      <SiteVideo
        src={src}
        label={alt}
        className={className}
        playing={playing}
        loop={loop}
        onEnded={onEnded}
        style={style}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}

function SiteVideo({
  src,
  label,
  className,
  playing,
  loop,
  onEnded,
  style,
}: {
  src: string;
  label: string;
  className?: string;
  playing: boolean;
  loop: boolean;
  onEnded?: () => void;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (playing && !reduced) {
      video.play().catch(() => undefined);
    } else {
      video.pause();
      if (!playing) video.currentTime = 0;
    }
  }, [playing, reduced]);

  return (
    <video
      ref={ref}
      src={src}
      className={className}
      style={style}
      muted
      playsInline
      loop={loop}
      autoPlay={playing && !reduced}
      controls={reduced}
      preload={playing ? "auto" : "metadata"}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      onEnded={onEnded}
    />
  );
}
