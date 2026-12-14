"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { SiteIcon } from "@/components/sitio/site-icons";
import { cn } from "@/lib/utils";
import { uploadSiteMediaAction } from "@/actions/site.actions";
import { eachCycle, isVideoUrl, type SiteContent } from "@/lib/site/schema";
import {
  SITE_ICON_LABELS,
  SITE_ICON_NAMES,
  type SiteIconName,
} from "@/lib/site/icon-names";
import type { PagePart } from "./types";

/* ─────────────────────────────── Utilidades ─────────────────────────────── */

export function newId(prefix: string) {
  const random = Math.random().toString(36).slice(2, 10).padEnd(8, "0");
  return `${prefix}-${random}`;
}

/** Mueve el elemento con ese id un lugar arriba (-1) o abajo (+1). */
export function moveById<T extends { id: string }>(list: T[], id: string, delta: -1 | 1): T[] {
  const index = list.findIndex((item) => item.id === id);
  const target = index + delta;
  if (index < 0 || target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/** Igual que moveById, para listas de frases (por posición). */
export function moveAt<T>(list: T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export const inputClass =
  "border-input bg-background focus-visible:border-ring focus-visible:ring-ring/40 w-full rounded-lg border px-3 py-2 text-[0.95rem] shadow-xs outline-none transition focus-visible:ring-3 aria-invalid:border-destructive";

function Counter({ value, max }: { value: string; max?: number }) {
  if (!max || value.length < max * 0.8) return null;
  return (
    <span
      className={cn(
        "text-xs tabular-nums",
        value.length >= max ? "text-destructive font-semibold" : "text-muted-foreground",
      )}
    >
      {value.length}/{max}
    </span>
  );
}

/* ──────────────────────────────── Campos ──────────────────────────────── */

/** Campo con nombre sencillo y una línea de ayuda con ejemplo. */
export function Field({
  label,
  hint,
  required,
  counter,
  children,
  className,
}: {
  label: string;
  hint?: ReactNode;
  required?: boolean;
  counter?: ReactNode;
  children: (id: string, hintId?: string) => ReactNode;
  className?: string;
}) {
  const fieldId = useId();
  const hintId = hint ? `${fieldId}-hint` : undefined;
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={fieldId} className="block text-sm font-semibold">
          {label}
          {required ? (
            <span className="text-muted-foreground ml-1 text-xs font-normal">(obligatorio)</span>
          ) : null}
        </label>
        {counter}
      </div>
      {children(fieldId, hintId)}
      {hint ? (
        <p id={hintId} className="text-muted-foreground text-xs leading-snug">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  hint,
  value,
  onChange,
  max,
  required,
  className,
  type = "text",
  inputMode,
  list,
}: {
  label: string;
  hint?: ReactNode;
  value: string;
  onChange: (value: string) => void;
  max?: number;
  required?: boolean;
  className?: string;
  type?: "text" | "url" | "email" | "tel";
  inputMode?: "text" | "tel" | "numeric" | "email" | "url";
  list?: string;
}) {
  return (
    <Field
      label={label}
      hint={hint}
      required={required}
      className={className}
      counter={<Counter value={value} max={max} />}
    >
      {(id, hintId) => (
        <input
          id={id}
          type={type}
          inputMode={inputMode}
          list={list}
          aria-describedby={hintId}
          aria-invalid={required && !value.trim() ? true : undefined}
          className={inputClass}
          value={value}
          maxLength={max}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}

export function TextAreaField({
  label,
  hint,
  value,
  onChange,
  rows = 4,
  max,
  required,
  className,
}: {
  label: string;
  hint?: ReactNode;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  max?: number;
  required?: boolean;
  className?: string;
}) {
  return (
    <Field
      label={label}
      hint={hint}
      required={required}
      className={className}
      counter={<Counter value={value} max={max} />}
    >
      {(id, hintId) => (
        <textarea
          id={id}
          aria-describedby={hintId}
          aria-invalid={required && !value.trim() ? true : undefined}
          className={cn(inputClass, "resize-y leading-relaxed")}
          value={value}
          rows={rows}
          maxLength={max}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </Field>
  );
}

/** Lista de frases cortas (beneficios, valores…), una por línea. */
export function LinesField({
  label,
  hint,
  value,
  onChange,
  rows = 5,
}: {
  label: string;
  hint?: ReactNode;
  value: string[];
  onChange: (value: string[]) => void;
  rows?: number;
}) {
  // Texto propio mientras se escribe: así una línea en blanco no desaparece
  // a media frase. El editor vuelve a montar el campo al descartar cambios.
  const [text, setText] = useState(value.join("\n"));
  return (
    <TextAreaField
      label={label}
      hint={hint}
      rows={rows}
      value={text}
      onChange={(next) => {
        setText(next);
        onChange(
          next
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
        );
      }}
    />
  );
}

/** Interruptor de sí / no («Mostrar en la web»). */
export function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-start gap-3">
      <button
        type="button"
        role="switch"
        id={id}
        aria-checked={checked}
        aria-describedby={hint ? `${id}-hint` : undefined}
        onClick={() => onChange(!checked)}
        className={cn(
          "focus-visible:ring-ring/50 relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors outline-none focus-visible:ring-3",
          checked ? "bg-brand" : "bg-muted-foreground/35",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "inline-block size-5 rounded-full bg-white shadow transition-transform motion-reduce:transition-none",
            checked ? "translate-x-5.5" : "translate-x-0.5",
          )}
        />
      </button>
      <div className="min-w-0">
        <label htmlFor={id} className="block cursor-pointer text-sm font-semibold">
          {label}
        </label>
        {hint ? (
          <p id={`${id}-hint`} className="text-muted-foreground text-xs leading-snug">
            {hint}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/** Muestras de color para elegir (tarjetas, estrellas de la cinta). */
export function ColorChoice<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: Record<T, { label: string; hex: string }>;
}) {
  const name = useId();
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {(Object.keys(options) as T[]).map((key) => (
          <label key={key} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={key}
              checked={value === key}
              onChange={() => onChange(key)}
              className="peer sr-only"
            />
            <span className="border-border peer-checked:border-foreground peer-checked:bg-muted peer-focus-visible:ring-ring/50 flex min-h-9 items-center gap-2 rounded-full border px-3 text-xs font-medium transition peer-focus-visible:ring-3">
              <span
                aria-hidden
                className="size-4 rounded-full ring-1 ring-black/10"
                style={{ background: options[key].hex }}
              />
              {options[key].label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Estrellas de 1 a 5 (historias de éxito). */
export function StarsField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  const name = useId();
  return (
    <fieldset className="space-y-1.5">
      <legend className="text-sm font-semibold">{label}</legend>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="peer sr-only"
            />
            <span className="peer-focus-visible:ring-ring/50 grid size-10 place-items-center rounded-lg peer-focus-visible:ring-3">
              <Star
                aria-hidden
                className={cn(
                  "size-6",
                  n <= value ? "fill-amber-400 text-amber-400" : "text-muted-foreground/50",
                )}
              />
              <span className="sr-only">
                {n} {n === 1 ? "estrella" : "estrellas"}
              </span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Ícono para tarjetas y beneficios: se elige de una cuadrícula de dibujos. */
export function IconPicker({
  label = "Ícono",
  value,
  onChange,
}: {
  label?: string;
  value: SiteIconName;
  onChange: (value: SiteIconName) => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold">{label}</p>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" aria-label={`${label}: ${SITE_ICON_LABELS[value]}. Cambiar`}>
            <SiteIcon name={value} className="size-5" aria-hidden />
            {SITE_ICON_LABELS[value]}
            <ChevronDown aria-hidden className="text-muted-foreground" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-[min(22rem,calc(100vw-2rem))] p-2">
          <p className="text-muted-foreground px-1 text-xs font-medium">Elige un ícono</p>
          <div className="grid max-h-72 grid-cols-4 gap-1 overflow-y-auto">
            {SITE_ICON_NAMES.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={name === value}
                onClick={() => {
                  onChange(name);
                  setOpen(false);
                }}
                className={cn(
                  "hover:bg-muted focus-visible:ring-ring/50 flex flex-col items-center gap-1 rounded-lg p-2 text-center text-[0.7rem] leading-tight outline-none focus-visible:ring-3",
                  name === value && "bg-brand/10 text-brand ring-brand/40 ring-1",
                )}
              >
                <SiteIcon name={name} className="size-6" aria-hidden />
                {SITE_ICON_LABELS[name]}
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

/* ─────────────────────────────── Enlaces ─────────────────────────────── */

const PAGE_LINKS = [
  { value: "inicio", label: "Página Inicio" },
  { value: "ciclos", label: "Página Ciclos" },
  { value: "nosotros", label: "Página Nosotros" },
  { value: "sedes", label: "Página Sedes" },
  { value: "recursos", label: "Página Recursos" },
  { value: "contacto", label: "Página Contacto" },
];

/** Ciclos para los enlaces, agrupados por universidad. */
function cycleLinkGroups(content: SiteContent) {
  const groups = new Map<string, Array<{ value: string; label: string }>>();
  for (const { cycle, university, group } of eachCycle(content)) {
    const list = groups.get(university.name || "Sin nombre") ?? [];
    const hidden = !cycle.visible || !university.visible || (group ? !group.visible : false);
    list.push({
      value: `ciclo:${cycle.id}`,
      label: `${group ? `${group.name} › ` : ""}${cycle.name || "Ciclo sin nombre"}${hidden ? " (oculto)" : ""}`,
    });
    groups.set(university.name || "Sin nombre", list);
  }
  return [...groups.entries()];
}

/** Nombre corto de a dónde lleva un enlace («Página Ciclos», «WhatsApp»…). */
export function linkTargetLabel(value: string, content: SiteContent): string {
  if (!value) return "";
  if (value === "whatsapp") return "Abre WhatsApp";
  const page = PAGE_LINKS.find((p) => p.value === value);
  if (page) return `Lleva a ${page.label}`;
  if (value.startsWith("ciclo:")) {
    const found = eachCycle(content).find((c) => `ciclo:${c.cycle.id}` === value);
    return found ? `Lleva a ${found.cycle.name}` : "Lleva a un ciclo que ya no está";
  }
  return "";
}

/** A dónde lleva un botón o una foto: una página, un ciclo o WhatsApp. */
export function LinkSelect({
  label,
  hint,
  value,
  onChange,
  content,
  allowNone = true,
}: {
  label: string;
  hint?: ReactNode;
  value: string;
  onChange: (value: string) => void;
  content: SiteContent;
  allowNone?: boolean;
}) {
  const groups = cycleLinkGroups(content);
  const known =
    (allowNone && value === "") ||
    value === "whatsapp" ||
    PAGE_LINKS.some((p) => p.value === value) ||
    groups.some(([, options]) => options.some((o) => o.value === value));
  return (
    <Field label={label} hint={hint}>
      {(id, hintId) => (
        <select
          id={id}
          aria-describedby={hintId}
          className={cn(inputClass, "h-10")}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        >
          {allowNone ? <option value="">No lleva a ningún lado</option> : null}
          {!known ? <option value={value}>Un ciclo que ya no está (elige otro)</option> : null}
          <optgroup label="Páginas de la web">
            {PAGE_LINKS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </optgroup>
          <optgroup label="WhatsApp">
            <option value="whatsapp">Abrir WhatsApp con el mensaje de bienvenida</option>
          </optgroup>
          {groups.map(([university, options]) => (
            <optgroup key={university} label={`Ciclos de ${university}`}>
              {options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      )}
    </Field>
  );
}

/** Enlace de prueba que abre en otra pestaña («Probar el mapa»). */
export function TryLink({ href, children }: { href: string; children: ReactNode }) {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-brand inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
    >
      {children}
      <ExternalLink className="size-3.5" aria-hidden />
    </a>
  );
}

/* ──────────────────────────── Fotos y videos ──────────────────────────── */

const MAX_IMAGE_MB = 20;
const MAX_VIDEO_MB = 24;

function isVideoFile(file: File) {
  return file.type.startsWith("video/") || /\.(mp4|m4v|mov|webm)$/i.test(file.name);
}

/**
 * Foto o video con vista previa. «Subir» lo manda al aula (las fotos se
 * vuelven WebP) y guarda su dirección; sale en la web recién al pulsar
 * «Guardar y publicar». `only="image"` para los logos.
 */
export function MediaField({
  label,
  hint,
  value,
  onChange,
  only = "any",
  aspect = "aspect-video",
  fit = "cover",
  required,
  className,
}: {
  label: string;
  hint?: ReactNode;
  value: string;
  onChange: (url: string) => void;
  only?: "any" | "image";
  aspect?: string;
  fit?: "cover" | "contain";
  required?: boolean;
  className?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState<null | "image" | "video">(null);
  const hintId = useId();
  const video = value ? isVideoUrl(value) : false;
  const noun = only === "image" ? "foto" : "foto o video";

  function resetInput() {
    if (inputRef.current) inputRef.current.value = "";
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    const isVideo = isVideoFile(file);
    if (isVideo && only === "image") {
      toast.error("Aquí solo va una foto (JPG, PNG o WebP).");
      resetInput();
      return;
    }
    const limit = (isVideo ? MAX_VIDEO_MB : MAX_IMAGE_MB) * 1024 * 1024;
    if (file.size > limit) {
      toast.error(
        isVideo
          ? `El video pesa más de ${MAX_VIDEO_MB} MB. Recórtalo o expórtalo en 1080p e inténtalo de nuevo.`
          : `La foto pesa más de ${MAX_IMAGE_MB} MB. Expórtala más liviana e inténtalo de nuevo.`,
      );
      resetInput();
      return;
    }
    setUploading(isVideo ? "video" : "image");
    try {
      const fd = new FormData();
      fd.append("file", file);
      if (only === "image") fd.append("kind", "image");
      const result = await uploadSiteMediaAction(fd);
      if (result.ok) {
        onChange(result.url);
        toast.success(
          `${isVideo ? "Video listo" : "Foto lista"}. Pulsa «Guardar y publicar» para que salga en la web.`,
        );
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error(
        isVideo
          ? "No se pudo subir el video. Revisa tu conexión e inténtalo otra vez."
          : "No se pudo subir la foto. Revisa tu conexión e inténtalo otra vez.",
      );
    } finally {
      setUploading(null);
      resetInput();
    }
  }

  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-sm font-semibold">
        {label}
        {required ? (
          <span className="text-muted-foreground ml-1 text-xs font-normal">(obligatorio)</span>
        ) : null}
      </p>
      <div
        className={cn(
          "bg-muted/60 border-border relative grid w-full max-w-xl place-items-center overflow-hidden rounded-xl border",
          aspect,
          required && !value && "border-destructive/60 border-dashed",
        )}
      >
        {value ? (
          video ? (
            <video
              src={value}
              muted
              playsInline
              controls
              preload="metadata"
              className={cn("h-full w-full", fit === "contain" ? "object-contain" : "object-cover")}
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={value}
              alt=""
              className={cn("h-full w-full", fit === "contain" ? "object-contain" : "object-cover")}
            />
          )
        ) : (
          <span className="text-muted-foreground flex flex-col items-center gap-1 p-4 text-center text-xs">
            <ImagePlus className="size-6" aria-hidden />
            Sin {noun}
          </span>
        )}
        {value ? (
          <span className="absolute top-2 left-2 rounded-full bg-black/70 px-2 py-0.5 text-[0.7rem] font-semibold text-white">
            {video ? "Video" : "Foto"}
          </span>
        ) : null}
        {uploading ? (
          <span className="bg-background/85 absolute inset-0 grid place-items-center text-center text-sm font-medium">
            <span className="flex flex-col items-center gap-2 p-4">
              <Loader2 className="text-brand size-7 animate-spin" aria-hidden />
              {uploading === "video" ? "Subiendo el video… puede tardar un poco" : "Subiendo la foto…"}
            </span>
          </span>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <input
          ref={inputRef}
          type="file"
          accept={
            only === "image"
              ? "image/jpeg,image/png,image/webp,image/avif"
              : "image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm,video/quicktime,.mov,.m4v"
          }
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        <Button
          type="button"
          variant="outline"
          disabled={uploading !== null}
          aria-describedby={hint ? hintId : undefined}
          aria-label={`${value ? "Cambiar" : "Subir"} ${noun}: ${label}`}
          onClick={() => inputRef.current?.click()}
        >
          <Upload aria-hidden />
          {uploading ? "Subiendo…" : value ? `Cambiar ${noun}` : `Subir ${noun}`}
        </Button>
        {value ? (
          <Button
            type="button"
            variant="ghost"
            disabled={uploading !== null}
            aria-label={`Quitar ${video ? "video" : "foto"}: ${label}`}
            onClick={() => onChange("")}
          >
            <X aria-hidden /> Quitar
          </Button>
        ) : null}
      </div>
      {hint ? (
        <p id={hintId} className="text-muted-foreground text-xs leading-snug">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Miniatura de una foto o video en las listas. */
export function MediaThumb({ src, className }: { src: string; className?: string }) {
  return (
    <span
      className={cn(
        "bg-muted grid h-12 w-20 shrink-0 place-items-center overflow-hidden rounded-lg",
        className,
      )}
    >
      {src ? (
        isVideoUrl(src) ? (
          <video src={src} muted playsInline preload="metadata" className="h-full w-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="h-full w-full object-cover" />
        )
      ) : (
        <ImagePlus className="text-muted-foreground size-5" aria-hidden />
      )}
    </span>
  );
}

/* ─────────────────────────────── Listas ─────────────────────────────── */

/**
 * Tarjeta plegable de un elemento de una lista (foto del carrusel, historia,
 * sede…), con sus botones para ocultar, mover y borrar.
 */
export function ItemCard({
  title,
  subtitle,
  thumbnail,
  visible,
  onToggleVisible,
  onMoveUp,
  onMoveDown,
  onDelete,
  deleteLabel,
  children,
  defaultOpen = false,
}: {
  title: string;
  subtitle?: string;
  thumbnail?: string;
  visible?: boolean;
  onToggleVisible?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDelete?: () => void;
  deleteLabel: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const bodyId = useId();
  return (
    <div
      className={cn(
        "bg-card border-border rounded-2xl border shadow-xs",
        visible === false && "border-dashed",
      )}
    >
      <button
        type="button"
        className="flex w-full min-w-0 items-center gap-3 p-3 text-left sm:p-4"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((v) => !v)}
      >
        {thumbnail !== undefined ? (
          <MediaThumb src={thumbnail} className={cn(visible === false && "opacity-50")} />
        ) : null}
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{title || "Sin nombre"}</span>
          {subtitle || visible === false ? (
            <span className="text-muted-foreground block truncate text-xs">
              {visible === false ? (
                <span className="font-semibold text-amber-700">Oculto en la web · </span>
              ) : null}
              {subtitle}
            </span>
          ) : null}
        </span>
        <span className="text-muted-foreground hidden text-xs font-medium sm:inline">
          {open ? "Cerrar" : "Editar"}
        </span>
        <ChevronDown
          aria-hidden
          className={cn(
            "text-muted-foreground size-5 shrink-0 transition-transform motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <div id={bodyId} className="border-border space-y-5 border-t p-4 sm:p-5">
          {children}
          <div className="border-border flex flex-wrap items-center gap-2 border-t pt-4">
            {onToggleVisible ? (
              <Button type="button" variant="outline" onClick={onToggleVisible}>
                {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
                {visible ? "Ocultar en la web" : "Mostrar en la web"}
              </Button>
            ) : null}
            {onMoveUp ? (
              <Button type="button" variant="ghost" onClick={onMoveUp}>
                <ArrowUp aria-hidden /> Subir
              </Button>
            ) : null}
            {onMoveDown ? (
              <Button type="button" variant="ghost" onClick={onMoveDown}>
                <ArrowDown aria-hidden /> Bajar
              </Button>
            ) : null}
            {onDelete ? (
              <ConfirmDialog
                trigger={
                  <Button type="button" variant="destructive" className="ml-auto">
                    <Trash2 aria-hidden /> {deleteLabel}
                  </Button>
                }
                title={`¿${deleteLabel}?`}
                description="Se quita del editor. La web cambia recién cuando pulses «Guardar y publicar», y en el Historial puedes recuperar la versión anterior."
                confirmText={deleteLabel}
                destructive
                onConfirm={onDelete}
              />
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

/** Subir, bajar y quitar en las listas cortas (avisos, números, horarios). */
export function RowActions({
  label,
  onUp,
  onDown,
  onRemove,
}: {
  label: string;
  onUp?: () => void;
  onDown?: () => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      <Button type="button" size="icon" variant="ghost" disabled={!onUp} onClick={onUp} aria-label={`Subir ${label}`}>
        <ArrowUp aria-hidden />
      </Button>
      <Button type="button" size="icon" variant="ghost" disabled={!onDown} onClick={onDown} aria-label={`Bajar ${label}`}>
        <ArrowDown aria-hidden />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="text-destructive hover:text-destructive"
        onClick={onRemove}
        aria-label={`Quitar ${label}`}
      >
        <Trash2 aria-hidden />
      </Button>
    </div>
  );
}

export function AddButton({
  children,
  onClick,
  disabled,
  max,
}: {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  /** Si se llegó al máximo, lo dice junto al botón. */
  max?: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <Button
        type="button"
        variant="outline"
        className="border-dashed"
        onClick={onClick}
        disabled={disabled}
      >
        <Plus aria-hidden /> {children}
      </Button>
      {disabled && max ? (
        <span className="text-muted-foreground text-xs">Máximo {max}.</span>
      ) : null}
    </div>
  );
}

/* ─────────────────────────── Partes de la página ─────────────────────────── */

/** Encabezado de cada pestaña: qué página es, cómo verla y sus partes numeradas. */
export function PageIntro({
  title,
  description,
  href,
  hrefLabel = "Ver esta página en la web",
  parts,
  partsLabel = "Partes de esta página, de arriba hacia abajo",
}: {
  title: string;
  description: ReactNode;
  href?: string;
  hrefLabel?: string;
  parts: PagePart[];
  partsLabel?: string;
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2 className="font-heading text-xl font-bold">{title}</h2>
          <p className="text-muted-foreground mt-0.5 text-sm text-pretty">{description}</p>
        </div>
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener"
            className="border-border bg-background hover:bg-muted inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-semibold"
          >
            {hrefLabel}
            <ExternalLink className="size-4" aria-hidden />
          </a>
        ) : null}
      </div>
      {parts.length > 1 ? (
        <nav aria-label={partsLabel} className="border-border rounded-xl border border-dashed p-3">
          <p className="text-muted-foreground mb-2 text-xs font-semibold">{partsLabel}</p>
          <ol className="flex flex-wrap gap-2">
            {parts.map((part, index) => (
              <li key={part.id}>
                <a
                  href={`#${part.id}`}
                  className="border-border bg-background hover:bg-muted inline-flex min-h-9 items-center gap-2 rounded-full border py-1 pr-3 pl-1 text-sm"
                >
                  <span className="bg-brand/10 text-brand grid size-7 place-items-center rounded-full text-xs font-bold">
                    {index + 1}
                  </span>
                  {part.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
    </div>
  );
}

/**
 * Una parte numerada de la página («2. Cinta de avisos»), con una línea que
 * dice dónde se ve en la web.
 */
export function PartCard({
  part,
  number,
  where,
  action,
  children,
}: {
  part: PagePart;
  number?: number;
  where?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();
  return (
    <section
      id={part.id}
      aria-labelledby={titleId}
      className="bg-card border-border scroll-mt-24 space-y-5 rounded-2xl border p-4 shadow-xs sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 gap-3">
          {number !== undefined ? (
            <span
              aria-hidden
              className="bg-brand grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white"
            >
              {number}
            </span>
          ) : null}
          <div className="min-w-0">
            <h3 id={titleId} className="font-heading text-lg leading-tight font-bold">
              {number !== undefined ? <span className="sr-only">{number}. </span> : null}
              {part.title}
            </h3>
            {where ? (
              <p className="text-muted-foreground mt-1 flex items-start gap-1.5 text-sm">
                <Eye className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  <span className="text-foreground font-medium">Dónde se ve:</span> {where}
                </span>
              </p>
            ) : null}
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}

/** Caja gris con campos relacionados (por ejemplo, una tarjeta de pilares). */
export function SubCard({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="border-border bg-muted/30 space-y-4 rounded-xl border p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-bold">{title}</p>
        {actions}
      </div>
      {children}
    </div>
  );
}

/** Dos columnas en computadora, una en celular. */
export function Grid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid gap-4 sm:grid-cols-2", className)}>{children}</div>;
}

export const RICH_HINT =
  "Deja una línea en blanco entre párrafos. Para resaltar palabras en azul, ponlas entre asteriscos: *academia Innovamas*.";
