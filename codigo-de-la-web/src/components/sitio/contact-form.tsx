"use client";

import { useId, useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { cycleFormLabel, whatsappLink, type CycleOptionGroup } from "@/lib/site/view";

interface Props {
  /** "page": tarjeta de la página Contacto. "footer": pie de página (fondo de color). */
  variant: "page" | "footer";
  whatsapp: string;
  cycleGroups: CycleOptionGroup[];
  buttonLabel: string;
  /** Título de la tarjeta (solo en la página Contacto). */
  title?: string;
  /**
   * Ciclo ya elegido en «Ciclo de Interés» (solo en la página Contacto), con el
   * mismo nombre que muestra la lista: llega desde el botón de matrícula.
   */
  defaultCycle?: string;
}

const FOOTER_FIELD =
  "w-full rounded-web-xl border border-white/10 bg-black/20 px-5 py-3 text-white placeholder-blue-200 transition focus:border-web-yellow focus:bg-black/30 focus:outline-none";
const PAGE_FIELD =
  "w-full rounded-web-xl border border-gray-200 bg-slate-50 px-5 py-4 font-medium transition outline-none focus:border-web-cyan focus:bg-white focus:ring-2 focus:ring-web-cyan/20";
const PAGE_LABEL = "ml-1 text-xs font-bold tracking-wider text-slate-500 uppercase";

/**
 * Formularios de contacto, iguales a los de la web del zip. No guardan nada en
 * el servidor: arman el mensaje y abren WhatsApp con el texto listo para que
 * la persona lo envíe.
 */
export function ContactForm({ variant, whatsapp, cycleGroups, buttonLabel, title, defaultCycle }: Props) {
  const ids = useId();
  const [sentHref, setSentHref] = useState<string | null>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const lines =
      variant === "footer"
        ? [
            `Hola, soy ${value("name")}.`,
            value("interest") ? `Me interesa: ${value("interest")}.` : "",
            value("email") ? `Mi celular o correo: ${value("email")}.` : "",
            value("message"),
          ]
        : [
            `Hola, soy ${value("name")}.`,
            value("cycle") ? `Me interesa: ${value("cycle")}.` : "",
            value("phone") ? `Mi celular: ${value("phone")}.` : "",
            value("email") ? `Mi correo: ${value("email")}.` : "",
            value("message"),
          ];
    const href = whatsappLink(whatsapp, lines.filter(Boolean).join("\n"));
    if (!href) return;
    setSentHref(href);
    // Con "noopener" window.open siempre devuelve null; por eso se corta el
    // vínculo a mano. Si el navegador bloquea la pestaña nueva, se abre aquí.
    const opened = window.open(href, "_blank");
    if (opened) opened.opener = null;
    else window.location.href = href;
  }

  const notice = sentHref ? (
    <p
      role="status"
      className={cn(
        "rounded-web-xl px-4 py-3 text-center text-sm font-semibold",
        variant === "footer" ? "bg-white/15 text-white" : "mt-6 bg-emerald-50 text-emerald-800",
      )}
    >
      ¿No se abrió WhatsApp?{" "}
      <a href={sentHref} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
        Tócalo aquí para enviar tu mensaje
      </a>
      .
    </p>
  ) : null;

  if (variant === "footer") {
    return (
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="col-span-1">
            <label htmlFor={`${ids}-name`} className="sr-only">
              Nombres completos
            </label>
            <input
              id={`${ids}-name`}
              required
              placeholder="Nombres Completos"
              className={FOOTER_FIELD}
              type="text"
              name="name"
              autoComplete="name"
            />
          </div>
          <div className="col-span-1">
            <label htmlFor={`${ids}-email`} className="sr-only">
              Celular o correo
            </label>
            <input
              id={`${ids}-email`}
              required
              placeholder="Celular o Correo"
              className={FOOTER_FIELD}
              type="text"
              name="email"
            />
          </div>
          <div className="relative col-span-1 md:col-span-2">
            <label htmlFor={`${ids}-interest`} className="sr-only">
              ¿Qué ciclo te interesa?
            </label>
            <select
              id={`${ids}-interest`}
              name="interest"
              required
              defaultValue=""
              className={cn(FOOTER_FIELD, "cursor-pointer appearance-none")}
            >
              <option value="" className="bg-white text-slate-500">
                ¿Qué ciclo te interesa?
              </option>
              {cycleGroups.map((group) => (
                <optgroup key={group.university} label={group.label} className="bg-white font-bold text-slate-800">
                  {group.options.map((name) => (
                    <option key={name} value={`${group.university} - ${name}`} className="font-normal">
                      {`${group.university} - ${name}`}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <div className="pointer-events-none absolute top-1/2 right-5 -translate-y-1/2 transform text-white/70">
              <ChevronDown size={16} />
            </div>
          </div>
          <div className="col-span-1 md:col-span-2">
            <label htmlFor={`${ids}-message`} className="sr-only">
              Tu consulta
            </label>
            <textarea
              id={`${ids}-message`}
              name="message"
              required
              rows={3}
              placeholder="¿Tienes alguna consulta adicional?"
              className={cn(FOOTER_FIELD, "resize-none")}
            ></textarea>
          </div>
          <div className="col-span-1 md:col-span-2">
            <button
              type="submit"
              className="flex w-full transform items-center justify-center gap-2 rounded-web-xl bg-web-yellow py-3 text-lg font-black tracking-wide text-web-navy uppercase shadow-lg transition-all hover:scale-[1.02] hover:bg-white"
            >
              {buttonLabel || "Solicitar Información"} <ExternalLink size={18} />
            </button>
          </div>
        </div>
        {notice}
      </form>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="relative overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white p-8 shadow-xl md:p-12"
    >
      <div className="absolute top-0 left-0 h-2 w-full bg-gradient-to-r from-web-blue to-web-cyan"></div>
      {title ? <h3 className="mb-8 font-web-display text-3xl font-black text-slate-800">{title}</h3> : null}

      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor={`${ids}-name`} className={PAGE_LABEL}>
            Nombres *
          </label>
          <input
            id={`${ids}-name`}
            required
            className={PAGE_FIELD}
            placeholder="Juan Pérez"
            type="text"
            name="name"
            autoComplete="name"
          />
        </div>
        <div className="space-y-2">
          <label htmlFor={`${ids}-phone`} className={PAGE_LABEL}>
            Celular *
          </label>
          <input
            id={`${ids}-phone`}
            required
            className={PAGE_FIELD}
            placeholder="919 676 084"
            type="tel"
            name="phone"
            autoComplete="tel"
          />
        </div>
      </div>

      <div className="mb-6 space-y-2">
        <label htmlFor={`${ids}-email`} className={PAGE_LABEL}>
          Correo Electrónico
        </label>
        <input
          id={`${ids}-email`}
          className={PAGE_FIELD}
          placeholder="juan@ejemplo.com"
          type="email"
          name="email"
          autoComplete="email"
        />
      </div>

      <div className="mb-6 space-y-2">
        <label htmlFor={`${ids}-cycle`} className={PAGE_LABEL}>
          Ciclo de Interés
        </label>
        <select
          id={`${ids}-cycle`}
          name="cycle"
          defaultValue={defaultCycle ?? ""}
          className={cn(PAGE_FIELD, "cursor-pointer")}
        >
          <option value="">Selecciona una opción</option>
          {cycleGroups.flatMap((group) =>
            group.options.map((name) => {
              const label = cycleFormLabel(name, group.university);
              return (
                <option key={`${group.university}-${name}`} value={label}>
                  {label}
                </option>
              );
            }),
          )}
        </select>
      </div>

      <div className="mb-8 space-y-2">
        <label htmlFor={`${ids}-message`} className={PAGE_LABEL}>
          Mensaje *
        </label>
        <textarea
          id={`${ids}-message`}
          name="message"
          required
          rows={4}
          className={cn(PAGE_FIELD, "resize-none")}
          placeholder="¿En qué podemos ayudarte?"
        ></textarea>
      </div>

      <button
        type="submit"
        className="flex w-full transform items-center justify-center gap-2 rounded-web-xl bg-web-gradient py-5 font-black tracking-widest text-white uppercase transition-all hover:-translate-y-1 hover:shadow-lg hover:shadow-web-blue/30 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {buttonLabel || "Enviar Mensaje"}
      </button>
      {notice}
    </form>
  );
}
