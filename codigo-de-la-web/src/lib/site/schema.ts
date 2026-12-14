import { z } from "zod";
import { SITE_ICON_NAMES } from "./icon-names";

/**
 * Documento de contenido de la web pública (innovamascorp.com).
 *
 * Todo lo que el administrador edita en «Página web» vive en este documento
 * JSON, validado aquí antes de guardarse. La web lee la versión guardada y, si
 * todavía no hay ninguna (o la guardada es de la web anterior), usa el
 * contenido inicial de `defaults.ts`, que es la web de julio de 2026.
 *
 * Versión 2 (diciembre de 2026): universidades con sus ciclos y grupos de
 * ciclos (por ejemplo «Escolar San Marcos» › «Escolar Sabatino»), fotos o
 * videos en cada espacio de imagen y todos los textos de cada página.
 */

export const SITE_SCHEMA_VERSION = 2;
export const SITE_MEDIA_PREFIX = "/api/sitio/media/";

const text = (max = 160) => z.string().trim().max(max);
const requiredText = (label: string, max = 160) =>
  z.string().trim().min(1, `Falta completar: ${label}.`).max(max);

const id = z
  .string()
  .trim()
  .min(1)
  .max(64)
  .regex(/^[a-z0-9-]+$/);

const VIDEO_EXT = /\.(mp4|webm)(?:[?#].*)?$/i;

/** true si la dirección es un video (subido al aula o enlace .mp4/.webm). */
export function isVideoUrl(url: string): boolean {
  return VIDEO_EXT.test(url);
}

/**
 * Foto o video: subido al aula (/api/sitio/media/…) o enlace https
 * (por ejemplo las fotos que todavía están en Cloudinary).
 */
export const mediaUrl = z
  .string()
  .trim()
  .max(600)
  .refine(
    (value) =>
      value === "" ||
      value.startsWith(SITE_MEDIA_PREFIX) ||
      /^https:\/\/[^\s"'<>]+$/i.test(value),
    "La foto o el video debe subirse desde el aula o ser un enlace https.",
  );

/** Solo foto (logos): un video no sirve ahí. */
export const imageUrl = mediaUrl.refine(
  (value) => !isVideoUrl(value),
  "Aquí solo va una foto (JPG, PNG o WebP).",
);

/** Enlace externo: solo https (nunca javascript:, data:, etc.). */
export const externalUrl = z
  .string()
  .trim()
  .max(600)
  .refine(
    (value) => value === "" || /^https:\/\/[^\s"'<>]+$/i.test(value),
    "El enlace debe empezar con https://",
  );

const digits = z
  .string()
  .trim()
  .max(20)
  .refine(
    (value) => value === "" || /^\d{6,15}$/.test(value.replace(/[\s+-]/g, "")),
    "Escribe solo números, por ejemplo 51919676084.",
  );

const email = z
  .string()
  .trim()
  .max(120)
  .refine(
    (v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
    "Escribe un correo válido, por ejemplo informes@innovamascorp.com.",
  );

const hexColor = z
  .string()
  .trim()
  .regex(/^#[0-9a-f]{6}$/i, "El color debe tener la forma #D32F2F.");

export const iconName = z.enum(SITE_ICON_NAMES);

/** Colores de tarjeta (testimonios y videos de Recursos). */
export const CARD_COLORS = [
  "dorado",
  "turquesa",
  "azul",
  "celeste",
  "verde",
  "rosado",
  "rojo",
  "naranja-intenso",
  "naranja",
  "morado",
] as const;
export const cardColor = z.enum(CARD_COLORS);

/** Color de la estrella de cada aviso de la cinta. */
export const TICKER_COLORS = ["turquesa", "rosado", "amarillo"] as const;

/**
 * A dónde lleva un botón o una foto del carrusel: una página de la web, un
 * ciclo (`ciclo:<id>`), WhatsApp o nada.
 */
export const LINK_PAGES = [
  "inicio",
  "ciclos",
  "nosotros",
  "sedes",
  "recursos",
  "contacto",
  "whatsapp",
] as const;
export const linkTarget = z
  .string()
  .trim()
  .max(80)
  .regex(
    /^(|inicio|ciclos|nosotros|sedes|recursos|contacto|whatsapp|ciclo:[a-z0-9-]{1,64})$/,
    "Elige a dónde lleva el botón.",
  );

/* ───────────────────────────── Ciclos ───────────────────────────── */

export const scheduleSchema = z.object({
  id,
  label: requiredText("el turno del horario (por ejemplo Mañana)", 30),
  time: requiredText("la hora del horario", 40),
});

export const modalitySchema = z.object({
  enabled: z.boolean(),
  days: text(80),
  schedules: z.array(scheduleSchema).max(8),
  /** Vacío: se muestran los beneficios comunes de esa modalidad. */
  benefits: z.array(text(140)).max(12),
  priceImageUrl: mediaUrl,
});

export const cycleSchema = z.object({
  type: z.literal("cycle"),
  id,
  /** Dirección de su página (/ciclos/<slug>). Se completa sola al publicar. */
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-z0-9-]*$/),
  name: requiredText("el nombre del ciclo", 80),
  /** Etiqueta corta en la lista de ciclos: «Popular», «Nuevo»… */
  tag: text(20),
  visible: z.boolean(),
  subtitle: text(60),
  bannerUrl: mediaUrl,
  forWho: text(1500),
  methodology: text(80),
  startDate: text(60),
  endDate: text(60),
  duration: text(40),
  /** Vacío: se usa la foto común de las páginas de ciclos. */
  sideMediaUrl: mediaUrl,
  presencial: modalitySchema,
  virtual: modalitySchema,
});

export const cycleGroupSchema = z.object({
  type: z.literal("group"),
  id,
  name: requiredText("el nombre del grupo de ciclos", 80),
  /** Línea pequeña debajo del nombre: «Sabatino e Interdiario». */
  subtitle: text(80),
  tag: text(20),
  visible: z.boolean(),
  cycles: z.array(cycleSchema).max(12),
});

export const universitySchema = z.object({
  id,
  name: requiredText("el nombre de la universidad", 40),
  /** Cómo aparece en la lista de ciclos del pie de página: «San Marcos (UNMSM)». */
  formName: text(60).default(""),
  /**
   * Ciclo o grupo que sale primero en el menú CICLOS de la computadora (como en
   * el zip, donde «Repaso Intensivo» va antes que «Semianual»). Vacío: el orden
   * de la lista. La página Ciclos y el menú del celular siguen la lista.
   */
  menuFirst: z.string().max(64).default(""),
  color: hexColor,
  visible: z.boolean(),
  items: z
    .array(z.discriminatedUnion("type", [cycleSchema, cycleGroupSchema]))
    .max(20),
});

/* ───────────────────────────── Listas ───────────────────────────── */

export const slideSchema = z.object({
  id,
  mediaUrl: mediaUrl.refine((v) => v !== "", "Cada foto del carrusel necesita su foto o video."),
  /** Opcional: versión vertical para celulares. */
  mobileMediaUrl: mediaUrl,
  alt: text(160),
  link: linkTarget,
  visible: z.boolean(),
});

export const tickerItemSchema = z.object({
  id,
  text: requiredText("el texto del aviso", 60),
  color: z.enum(TICKER_COLORS),
  visible: z.boolean(),
});

export const statSchema = z.object({
  id,
  value: requiredText("el número", 12),
  label: requiredText("lo que significa el número", 40),
});

export const iconCardSchema = z.object({
  id,
  icon: iconName,
  title: requiredText("el título", 60),
  text: text(300),
});

export const offerItemSchema = z.object({
  id,
  text: requiredText("el texto", 60),
});

export const testimonialSchema = z.object({
  id,
  name: requiredText("el nombre del alumno", 60),
  career: text(60),
  quote: requiredText("lo que dice el alumno", 600),
  photoUrl: mediaUrl,
  stars: z.number().int().min(1).max(5),
  color: cardColor,
  visible: z.boolean(),
});

export const aboutBenefitSchema = z.object({
  id,
  icon: iconName,
  /** Si tiene texto, se muestra en el círculo en vez del ícono: «+10». */
  bigText: text(8),
  smallText: text(16),
  title: requiredText("el título del beneficio", 60),
  text: text(300),
});

export const campusSchema = z.object({
  id,
  name: requiredText("el nombre de la sede", 60),
  address: requiredText("la dirección de la sede", 160),
  /** Opcional: cómo buscar el lugar en Google Maps si la dirección no basta. */
  mapQuery: text(160),
  phone: text(30),
  web: text(60),
  badge: text(30),
  mediaUrl,
  visible: z.boolean(),
});

export const videoSchema = z.object({
  id,
  category: requiredText("la categoría (por ejemplo Matemáticas)", 30),
  subject: requiredText("el curso", 40),
  topic: text(80),
  teacher: text(60),
  url: externalUrl.refine((v) => v !== "", "Cada clase necesita su enlace."),
  color: cardColor,
  visible: z.boolean(),
});

/* ──────────────────────────── Documento ─────────────────────────── */

export const siteContentSchema = z.object({
  schemaVersion: z.literal(SITE_SCHEMA_VERSION),

  /** Datos que se repiten en toda la web. */
  contact: z.object({
    phone: text(30),
    whatsapp: digits,
    whatsappMessage: text(300),
    email,
    address: text(160),
    hoursDays: text(40),
    hoursTime: text(40),
  }),
  social: z.object({
    facebook: externalUrl,
    instagram: externalUrl,
    tiktok: externalUrl,
  }),
  header: z.object({
    slogan: text(80),
    logoUrl: imageUrl,
    enrollLabel: text(30),
    enrollShortLabel: text(16),
    enrollLink: linkTarget,
  }),
  floating: z.object({
    showPhone: z.boolean(),
    showWhatsapp: z.boolean(),
  }),
  footer: z.object({
    logoUrl: imageUrl,
    title: text(40),
    titleHighlight: text(40),
    text: text(300),
    leftBadgeTitle: text(30),
    leftBadgeText: text(30),
    rightBadgeTitle: text(30),
    rightBadgeText: text(30),
    formTitle: text(40),
    formButton: text(30),
    /** Horario del pie de página. Vacío = el de «Datos de contacto». */
    hoursDays: text(40).default(""),
    hoursTime: text(40).default(""),
    hoursNote: text(40),
    copyright: text(120),
  }),
  seo: z.object({
    title: text(70),
    description: text(170),
  }),

  home: z.object({
    slides: z.array(slideSchema).max(12),
    ticker: z.array(tickerItemSchema).max(10),
    about: z.object({
      label: text(40),
      stats: z.array(statSchema).max(8),
      text: text(4000),
      highlight: text(600),
      linkLabel: text(40),
    }),
    guarantee: z.object({
      mediaUrl,
      badge: text(30),
      title: text(30),
      highlight: text(30),
      text: text(240),
      buttonLabel: text(30),
      buttonLink: linkTarget,
    }),
    pillars: z.object({
      title: text(40),
      items: z.array(iconCardSchema).max(6),
    }),
    offer: z.object({
      title: text(40),
      mediaUrl,
      items: z.array(offerItemSchema).max(6),
    }),
    testimonials: z.object({
      badge: text(30),
      title: text(40),
      highlight: text(30),
      text: text(300),
      items: z.array(testimonialSchema).max(40),
    }),
  }),

  /** Página «Nuestros Ciclos» y el menú CICLOS. */
  cyclesPage: z.object({
    title: text(40),
    text: text(200),
  }),
  universities: z.array(universitySchema).max(8),
  /** Lo que comparten todas las páginas de ciclos. */
  cycleCommon: z.object({
    sideMediaUrl: mediaUrl,
    sideLabel: text(30),
    sideTitle: text(30),
    premiumTitle: text(30),
    premiumHighlight: text(30),
    premium: z.array(iconCardSchema).max(16),
    modalitiesTitle: text(30),
    presencialTitle: text(20),
    presencialSubtitle: text(60),
    presencialBenefitsTitle: text(40),
    presencialBenefits: z.array(text(140)).max(12),
    virtualTitle: text(20),
    virtualSubtitle: text(60),
    virtualBenefitsTitle: text(40),
    virtualBenefits: z.array(text(140)).max(12),
    enrollButton: text(30),
    ctaTitle: text(80),
    ctaButton: text(30),
  }),

  about: z.object({
    title: text(40),
    text: text(200),
    historyLabel: text(30),
    historyTitle: text(40),
    historyText: text(3000),
    historyMediaUrl: mediaUrl,
    mission: text(1500),
    vision: text(1500),
    values: z.array(text(60)).max(10),
    benefitsTitle: text(30),
    benefitsHighlight: text(30),
    benefits: z.array(aboutBenefitSchema).max(12),
  }),

  campusesPage: z.object({
    title: text(40),
    text: text(200),
    chipPresencial: text(60),
    chipVirtual: text(60),
  }),
  campuses: z.array(campusSchema).max(12),

  resources: z.object({
    title: text(40),
    text: text(240),
    libraryTitle: text(30),
    libraryHighlight: text(30),
    libraryText: text(300),
    videos: z.array(videoSchema).max(60),
    bannerBadge: text(30),
    bannerTitle: text(40),
    bannerHighlight: text(40),
    bannerText: text(400),
    bannerButton: text(30),
    features: z.array(iconCardSchema).max(6),
    ctaTitle: text(80),
    ctaButton: text(30),
  }),

  contactPage: z.object({
    title: text(40),
    text: text(200),
    cardTitle: text(30),
    cardSubtitle: text(40),
    phoneNote: text(40),
    formTitle: text(40),
    formButton: text(30),
  }),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type SiteUniversity = z.infer<typeof universitySchema>;
export type SiteCycle = z.infer<typeof cycleSchema>;
export type SiteCycleGroup = z.infer<typeof cycleGroupSchema>;
export type SiteCycleItem = SiteCycle | SiteCycleGroup;
export type SiteModality = z.infer<typeof modalitySchema>;
export type SiteSchedule = z.infer<typeof scheduleSchema>;
export type SiteSlide = z.infer<typeof slideSchema>;
export type SiteTickerItem = z.infer<typeof tickerItemSchema>;
export type SiteStat = z.infer<typeof statSchema>;
export type SiteIconCard = z.infer<typeof iconCardSchema>;
export type SiteTestimonial = z.infer<typeof testimonialSchema>;
export type SiteAboutBenefit = z.infer<typeof aboutBenefitSchema>;
export type SiteCampus = z.infer<typeof campusSchema>;
export type SiteVideo = z.infer<typeof videoSchema>;
export type SiteCardColor = (typeof CARD_COLORS)[number];
export type SiteTickerColor = (typeof TICKER_COLORS)[number];

/** Recorre todos los ciclos (sueltos y dentro de grupos) en el orden del menú. */
export function eachCycle(
  content: Pick<SiteContent, "universities">,
): Array<{ cycle: SiteCycle; university: SiteUniversity; group?: SiteCycleGroup }> {
  const out: Array<{ cycle: SiteCycle; university: SiteUniversity; group?: SiteCycleGroup }> = [];
  for (const university of content.universities) {
    for (const item of university.items) {
      if (item.type === "cycle") out.push({ cycle: item, university });
      else for (const cycle of item.cycles) out.push({ cycle, university, group: item });
    }
  }
  return out;
}

/**
 * true si el documento guardado es de la web anterior (antes de diciembre de
 * 2026). No se puede abrir en el editor nuevo: se muestra el contenido inicial.
 */
export function isLegacySiteContent(input: unknown): boolean {
  return (
    !!input &&
    typeof input === "object" &&
    (input as { schemaVersion?: unknown }).schemaVersion !== SITE_SCHEMA_VERSION
  );
}

/**
 * Reglas que zod no expresa por campo: ids únicos y enlaces de ciclo únicos.
 * Devuelve el primer problema en lenguaje sencillo o null si todo está bien.
 */
export function crossCheckSiteContent(content: SiteContent): string | null {
  const universityIds = new Set<string>();
  const universityNames = new Set<string>();
  for (const university of content.universities) {
    if (universityIds.has(university.id)) return "Hay dos universidades repetidas.";
    universityIds.add(university.id);
    const name = university.name.toLowerCase();
    if (universityNames.has(name)) {
      return `Hay dos universidades con el mismo nombre: «${university.name}».`;
    }
    universityNames.add(name);
  }
  const ids = new Set<string>();
  const repeated = (itemId: string, name: string) => {
    if (ids.has(itemId)) return `«${name}» está repetido en el menú de ciclos.`;
    ids.add(itemId);
    return null;
  };
  for (const university of content.universities) {
    for (const item of university.items) {
      const problem = repeated(item.id, item.name);
      if (problem) return problem;
      if (item.type === "group") {
        for (const cycle of item.cycles) {
          const inner = repeated(cycle.id, cycle.name);
          if (inner) return inner;
        }
      }
    }
  }
  const slugs = new Set<string>();
  for (const { cycle } of eachCycle(content)) {
    if (cycle.slug) {
      if (slugs.has(cycle.slug)) {
        return `Hay dos ciclos con la misma dirección: «${cycle.name}». Cambia el nombre de uno.`;
      }
      slugs.add(cycle.slug);
    }
    if (!cycle.presencial.enabled && !cycle.virtual.enabled) {
      return `El ciclo «${cycle.name}» necesita al menos una modalidad: presencial o virtual.`;
    }
  }
  return null;
}

export function parseSiteContent(
  input: unknown,
):
  | { ok: true; data: SiteContent }
  | { ok: false; error: string; path?: string } {
  if (isLegacySiteContent(input)) {
    return {
      ok: false,
      error: "Ese contenido es de la web anterior y ya no se puede abrir.",
    };
  }
  const parsed = siteContentSchema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const path = issue?.path ?? [];
    const where = describePath(path);
    let message = issue?.message ?? "Revisa los datos.";
    if (issue?.code === "too_big" && "maximum" in issue) {
      message =
        issue.origin === "array"
          ? `Hay demasiados elementos (máximo ${issue.maximum}).`
          : `El texto es muy largo (máximo ${issue.maximum} letras).`;
    } else if (issue?.code === "too_small" && issue.origin === "array") {
      message = "Debe haber al menos uno.";
    } else if (/^(Invalid|Too |Expected|Unrecognized|Required)/.test(message)) {
      // Mensajes técnicos de zod (en inglés): se reemplazan por uno sencillo.
      message = "Hay un dato con un formato que no se reconoce.";
    }
    return {
      ok: false,
      error: where ? `${where}: ${message}` : message,
      path: path.join("."),
    };
  }
  const problem = crossCheckSiteContent(parsed.data);
  if (problem) return { ok: false, error: problem };
  return { ok: true, data: parsed.data };
}

const SECTION_NAMES: Record<string, string> = {
  contact: "Todas las páginas › Datos de contacto",
  social: "Todas las páginas › Redes sociales",
  header: "Todas las páginas › Menú de arriba",
  floating: "Todas las páginas › Botones flotantes",
  footer: "Todas las páginas › Pie de página",
  seo: "Todas las páginas › Google",
  home: "Inicio",
  cyclesPage: "Ciclos",
  universities: "Ciclos",
  cycleCommon: "Ciclos › Textos comunes",
  about: "Nosotros",
  campusesPage: "Sedes",
  campuses: "Sedes",
  resources: "Recursos",
  contactPage: "Contacto",
};

const LIST_NAMES: Record<string, string> = {
  slides: "foto del carrusel",
  ticker: "aviso de la cinta",
  stats: "número",
  items: "elemento",
  premium: "beneficio premium",
  universities: "universidad",
  cycles: "ciclo",
  schedules: "horario",
  benefits: "beneficio",
  presencialBenefits: "beneficio presencial",
  virtualBenefits: "beneficio virtual",
  values: "valor",
  campuses: "sede",
  videos: "clase",
  features: "tarjeta",
};

/** "universities.0.items.2.name" → "Ciclos › universidad 1 › elemento 3". */
export function describePath(path: PropertyKey[]): string {
  const parts: string[] = [];
  const first = String(path[0] ?? "");
  if (SECTION_NAMES[first]) parts.push(SECTION_NAMES[first]);
  for (let i = 0; i < path.length; i++) {
    const key = path[i];
    const next = path[i + 1];
    if (typeof next === "number" && LIST_NAMES[String(key)]) {
      parts.push(`${LIST_NAMES[String(key)]} ${next + 1}`);
    }
  }
  return parts.join(" › ");
}
