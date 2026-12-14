import type { SiteCardColor, SiteTickerColor } from "@/lib/site/schema";

/**
 * Colores de las tarjetas de la web (historias de éxito y clases gratis) y de
 * las estrellas de la cinta de avisos. El editor muestra las mismas muestras.
 */

/** Fondo degradado de las tarjetas de historias de éxito. */
export const CARD_GRADIENT: Record<SiteCardColor, string> = {
  dorado: "from-yellow-500 to-amber-600 shadow-yellow-200",
  turquesa: "from-web-cyan to-teal-600 shadow-teal-200",
  azul: "from-web-blue to-blue-700 shadow-blue-200",
  celeste: "from-sky-400 to-blue-500 shadow-sky-200",
  verde: "from-emerald-500 to-green-600 shadow-emerald-200",
  rosado: "from-web-magenta to-rose-600 shadow-pink-200",
  rojo: "from-red-600 to-red-800 shadow-red-200",
  "naranja-intenso": "from-orange-500 to-red-500 shadow-red-200",
  naranja: "from-orange-400 to-orange-600 shadow-orange-200",
  morado: "from-violet-500 to-purple-700 shadow-violet-200",
};

/** Franja de color de las tarjetas de clases gratis. */
export const CARD_SOLID: Record<SiteCardColor, string> = {
  dorado: "bg-amber-500",
  turquesa: "bg-teal-500",
  azul: "bg-blue-600",
  celeste: "bg-blue-500",
  verde: "bg-emerald-500",
  rosado: "bg-rose-500",
  rojo: "bg-red-600",
  "naranja-intenso": "bg-orange-600",
  naranja: "bg-orange-500",
  morado: "bg-violet-600",
};

/** Muestras del editor: nombre sencillo y color. */
export const CARD_SWATCHES: Record<SiteCardColor, { label: string; hex: string }> = {
  dorado: { label: "Dorado", hex: "#eab308" },
  turquesa: { label: "Turquesa", hex: "#00d2aa" },
  azul: { label: "Azul", hex: "#5b6bf1" },
  celeste: { label: "Celeste", hex: "#3b82f6" },
  verde: { label: "Verde", hex: "#10b981" },
  rosado: { label: "Rosado", hex: "#f43f5e" },
  rojo: { label: "Rojo", hex: "#dc2626" },
  "naranja-intenso": { label: "Naranja fuerte", hex: "#f97316" },
  naranja: { label: "Naranja", hex: "#fb923c" },
  morado: { label: "Morado", hex: "#7c3aed" },
};

/** Estrella de cada aviso de la cinta. */
export const TICKER_STAR: Record<SiteTickerColor, string> = {
  turquesa: "fill-web-cyan text-web-cyan",
  rosado: "fill-web-magenta text-web-magenta",
  amarillo: "fill-web-yellow text-web-yellow",
};

export const TICKER_SWATCHES: Record<SiteTickerColor, { label: string; hex: string }> = {
  turquesa: { label: "Turquesa", hex: "#00d2aa" },
  rosado: { label: "Rosado", hex: "#f43f5e" },
  amarillo: { label: "Amarillo", hex: "#facc15" },
};
