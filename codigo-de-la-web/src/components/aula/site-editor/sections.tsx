"use client";

import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  SiteAboutBenefit,
  SiteCampus,
  SiteContent,
  SiteIconCard,
  SiteSlide,
  SiteTestimonial,
  SiteTickerItem,
  SiteVideo,
} from "@/lib/site/schema";
import { mapsLink, whatsappLink } from "@/lib/site/view";
import { CARD_SWATCHES, TICKER_SWATCHES } from "@/components/sitio/site-colors";
import {
  AddButton,
  ColorChoice,
  Grid,
  IconPicker,
  ItemCard,
  LinesField,
  LinkSelect,
  MediaField,
  PageIntro,
  PartCard,
  RICH_HINT,
  RowActions,
  StarsField,
  SubCard,
  TextAreaField,
  TextField,
  Toggle,
  TryLink,
  linkTargetLabel,
  moveById,
  newId,
} from "./fields";
import { previewLink, type PagePart, type SectionProps, type Update } from "./types";

/* ─────────────────────────────── Ayudas ─────────────────────────────── */

type Key = keyof SiteContent;

/** Cambia una sección del documento: patch(update, "home")({ … }). */
function sectionSetter<K extends Key>(update: Update, key: K) {
  return (fn: (value: SiteContent[K]) => SiteContent[K]) =>
    update((draft) => ({ ...draft, [key]: fn(draft[key]) }));
}

/** Lista con id: cambiar, quitar, mover y agregar. */
function listHelpers<T extends { id: string }>(
  set: (fn: (list: T[]) => T[]) => void,
) {
  return {
    patch: (id: string, patch: Partial<T>) =>
      set((list) => list.map((item) => (item.id === id ? { ...item, ...patch } : item))),
    remove: (id: string) => set((list) => list.filter((item) => item.id !== id)),
    move: (id: string, delta: -1 | 1) => set((list) => moveById(list, id, delta)),
    add: (item: T) => set((list) => [...list, item]),
  };
}

/** Tarjetas con ícono, título y texto (pilares, beneficios premium, Recursos). */
function IconCardsEditor({
  items,
  set,
  max,
  noun,
  idPrefix,
}: {
  items: SiteIconCard[];
  set: (fn: (list: SiteIconCard[]) => SiteIconCard[]) => void;
  max: number;
  noun: string;
  idPrefix: string;
}) {
  const list = listHelpers(set);
  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-2">
        {items.map((card, i) => (
          <SubCard
            key={card.id}
            title={`${noun} ${i + 1}`}
            actions={
              <RowActions
                label={`${noun.toLowerCase()} ${i + 1}`}
                onUp={i > 0 ? () => list.move(card.id, -1) : undefined}
                onDown={i < items.length - 1 ? () => list.move(card.id, 1) : undefined}
                onRemove={() => list.remove(card.id)}
              />
            }
          >
            <IconPicker value={card.icon} onChange={(icon) => list.patch(card.id, { icon })} />
            <TextAreaField
              label="Título"
              hint="Para bajar a otra línea, pulsa Enter. Ejemplo: Excelencia (Enter) Académica"
              required
              rows={2}
              max={60}
              value={card.title}
              onChange={(title) => list.patch(card.id, { title })}
            />
            <TextAreaField
              label="Texto"
              rows={2}
              max={300}
              value={card.text}
              onChange={(text) => list.patch(card.id, { text })}
            />
          </SubCard>
        ))}
      </div>
      <AddButton
        max={max}
        disabled={items.length >= max}
        onClick={() => list.add({ id: newId(idPrefix), icon: "star", title: "", text: "" })}
      >
        Agregar {noun.toLowerCase()}
      </AddButton>
    </div>
  );
}

function parts<T extends PagePart[]>(list: T) {
  return list;
}

/* ─────────────────────────────── Inicio ─────────────────────────────── */

const HOME_PARTS = parts([
  { id: "inicio-fotos", title: "Fotos grandes de arriba" },
  { id: "inicio-cinta", title: "Cinta de avisos" },
  { id: "inicio-institucion", title: "Sobre la institución" },
  { id: "inicio-ingreso", title: "Tarjeta «Tu ingreso asegurado»" },
  { id: "inicio-pilares", title: "Nuestros pilares" },
  { id: "inicio-ofrecemos", title: "¿Qué te ofrecemos?" },
  { id: "inicio-historias", title: "Historias de éxito" },
]);

export function HomeSection({ content, update, previewBase }: SectionProps) {
  const home = content.home;
  const setHome = sectionSetter(update, "home");
  const slides = listHelpers<SiteSlide>((fn) => setHome((h) => ({ ...h, slides: fn(h.slides) })));
  const ticker = listHelpers<SiteTickerItem>((fn) => setHome((h) => ({ ...h, ticker: fn(h.ticker) })));
  const stats = listHelpers<SiteContent["home"]["about"]["stats"][number]>((fn) =>
    setHome((h) => ({ ...h, about: { ...h.about, stats: fn(h.about.stats) } })),
  );
  const offer = listHelpers<SiteContent["home"]["offer"]["items"][number]>((fn) =>
    setHome((h) => ({ ...h, offer: { ...h.offer, items: fn(h.offer.items) } })),
  );
  const stories = listHelpers<SiteTestimonial>((fn) =>
    setHome((h) => ({ ...h, testimonials: { ...h.testimonials, items: fn(h.testimonials.items) } })),
  );
  const setAbout = (patch: Partial<SiteContent["home"]["about"]>) =>
    setHome((h) => ({ ...h, about: { ...h.about, ...patch } }));
  const setGuarantee = (patch: Partial<SiteContent["home"]["guarantee"]>) =>
    setHome((h) => ({ ...h, guarantee: { ...h.guarantee, ...patch } }));
  const setTestimonials = (patch: Partial<SiteContent["home"]["testimonials"]>) =>
    setHome((h) => ({ ...h, testimonials: { ...h.testimonials, ...patch } }));
  const [P1, P2, P3, P4, P5, P6, P7] = HOME_PARTS;

  return (
    <div className="space-y-6">
      <PageIntro
        title="Página Inicio"
        description="La primera página que ve la gente al entrar a innovamascorp.com."
        href={previewLink(previewBase, "/")}
        parts={HOME_PARTS}
      />

      <PartCard
        part={P1}
        number={1}
        where="Arriba de todo en Inicio. Pasan solas, en este orden."
      >
        <div className="space-y-3">
          {home.slides.map((slide, i) => (
            <ItemCard
              key={slide.id}
              defaultOpen={!slide.mediaUrl}
              title={slide.alt || `Foto ${i + 1}`}
              subtitle={[`${i + 1} de ${home.slides.length}`, linkTargetLabel(slide.link, content)]
                .filter(Boolean)
                .join(" · ")}
              thumbnail={slide.mediaUrl}
              visible={slide.visible}
              onToggleVisible={() => slides.patch(slide.id, { visible: !slide.visible })}
              onMoveUp={i > 0 ? () => slides.move(slide.id, -1) : undefined}
              onMoveDown={i < home.slides.length - 1 ? () => slides.move(slide.id, 1) : undefined}
              onDelete={() => slides.remove(slide.id)}
              deleteLabel="Borrar esta foto"
            >
              <MediaField
                label="Foto o video"
                required
                hint="Horizontal, medida ideal 1920 × 850. Un video corto sin sonido también sirve (MP4, hasta 24 MB)."
                value={slide.mediaUrl}
                onChange={(mediaUrl) => slides.patch(slide.id, { mediaUrl })}
                aspect="aspect-[1920/850]"
              />
              <MediaField
                label="Versión para celular (opcional)"
                hint="Vertical, medida ideal 1080 × 1350. Si la dejas vacía, en celular se ve la de arriba."
                value={slide.mobileMediaUrl}
                onChange={(mobileMediaUrl) => slides.patch(slide.id, { mobileMediaUrl })}
                aspect="aspect-[4/5]"
                className="max-w-56"
              />
              <TextField
                label="¿Qué muestra?"
                hint="Lo leen Google y las personas ciegas. Ejemplo: Semianual San Marcos, inicio 3 de agosto."
                max={160}
                value={slide.alt}
                onChange={(alt) => slides.patch(slide.id, { alt })}
              />
              <LinkSelect
                label="Al tocarla, lleva a"
                content={content}
                value={slide.link}
                onChange={(link) => slides.patch(slide.id, { link })}
              />
            </ItemCard>
          ))}
        </div>
        <AddButton
          max={12}
          disabled={home.slides.length >= 12}
          onClick={() =>
            slides.add({
              id: newId("foto"),
              mediaUrl: "",
              mobileMediaUrl: "",
              alt: "",
              link: "",
              visible: true,
            })
          }
        >
          Agregar foto o video
        </AddButton>
      </PartCard>

      <PartCard
        part={P2}
        number={2}
        where="La franja oscura que se mueve, justo debajo de las fotos grandes."
      >
        <ul className="space-y-3">
          {home.ticker.map((item, i) => (
            <li key={item.id}>
              <SubCard
                title={`Aviso ${i + 1}`}
                actions={
                  <RowActions
                    label={`aviso ${i + 1}`}
                    onUp={i > 0 ? () => ticker.move(item.id, -1) : undefined}
                    onDown={i < home.ticker.length - 1 ? () => ticker.move(item.id, 1) : undefined}
                    onRemove={() => ticker.remove(item.id)}
                  />
                }
              >
                <TextField
                  label="Texto del aviso"
                  hint="Ejemplo: Inicio de clases: 03 de agosto"
                  required
                  max={60}
                  value={item.text}
                  onChange={(text) => ticker.patch(item.id, { text })}
                />
                <ColorChoice
                  label="Color de la estrellita"
                  options={TICKER_SWATCHES}
                  value={item.color}
                  onChange={(color) => ticker.patch(item.id, { color })}
                />
                <Toggle
                  label="Mostrar en la web"
                  checked={item.visible}
                  onChange={(visible) => ticker.patch(item.id, { visible })}
                />
              </SubCard>
            </li>
          ))}
        </ul>
        <AddButton
          max={10}
          disabled={home.ticker.length >= 10}
          onClick={() => ticker.add({ id: newId("aviso"), text: "", color: "turquesa", visible: true })}
        >
          Agregar aviso
        </AddButton>
      </PartCard>

      <PartCard
        part={P3}
        number={3}
        where="Debajo de la cinta: los cuadritos con números y el texto de la academia."
      >
        <TextField
          label="Etiqueta de arriba"
          hint="Ejemplo: Sobre la Institución"
          max={40}
          value={home.about.label}
          onChange={(label) => setAbout({ label })}
        />
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">Cuadritos con números</legend>
          <p className="text-muted-foreground text-xs">
            Los colores se ponen solos, en orden. Ejemplo: «+1mil» y «Ingresantes».
          </p>
          <ul className="space-y-3">
            {home.about.stats.map((stat, i) => (
              <li key={stat.id} className="grid items-end gap-3 sm:grid-cols-[9rem_1fr_auto]">
                <TextField
                  label={`Número ${i + 1}`}
                  required
                  max={12}
                  value={stat.value}
                  onChange={(value) => stats.patch(stat.id, { value })}
                />
                <TextField
                  label="Qué significa"
                  required
                  max={40}
                  value={stat.label}
                  onChange={(label) => stats.patch(stat.id, { label })}
                />
                <RowActions
                  label={`número ${i + 1}`}
                  onUp={i > 0 ? () => stats.move(stat.id, -1) : undefined}
                  onDown={i < home.about.stats.length - 1 ? () => stats.move(stat.id, 1) : undefined}
                  onRemove={() => stats.remove(stat.id)}
                />
              </li>
            ))}
          </ul>
          <AddButton
            max={8}
            disabled={home.about.stats.length >= 8}
            onClick={() => stats.add({ id: newId("numero"), value: "", label: "" })}
          >
            Agregar cuadrito
          </AddButton>
        </fieldset>
        <TextAreaField
          label="Texto de la academia"
          hint={RICH_HINT}
          rows={10}
          max={4000}
          value={home.about.text}
          onChange={(text) => setAbout({ text })}
        />
        <TextAreaField
          label="Frase destacada (con la raya turquesa al costado)"
          rows={3}
          max={600}
          value={home.about.highlight}
          onChange={(highlight) => setAbout({ highlight })}
        />
        <TextField
          label="Texto del enlace a Nosotros"
          hint="Ejemplo: Leer más sobre nosotros. Vacío: no se muestra el enlace."
          max={40}
          value={home.about.linkLabel}
          onChange={(linkLabel) => setAbout({ linkLabel })}
        />
      </PartCard>

      <PartCard
        part={P4}
        number={4}
        where="Al costado del texto de la academia: la tarjeta oscura con foto y botón."
      >
        <MediaField
          label="Foto o video de fondo"
          hint="Vertical, medida ideal 800 × 1000."
          value={home.guarantee.mediaUrl}
          onChange={(mediaUrl) => setGuarantee({ mediaUrl })}
          aspect="aspect-[4/5]"
          className="max-w-64"
        />
        <Grid>
          <TextField
            label="Etiqueta"
            hint="Ejemplo: Garantía Total"
            max={30}
            value={home.guarantee.badge}
            onChange={(badge) => setGuarantee({ badge })}
          />
          <div />
          <TextField
            label="Título"
            hint="Ejemplo: Tu ingreso"
            max={30}
            value={home.guarantee.title}
            onChange={(title) => setGuarantee({ title })}
          />
          <TextField
            label="Título en turquesa"
            hint="Ejemplo: Asegurado"
            max={30}
            value={home.guarantee.highlight}
            onChange={(highlight) => setGuarantee({ highlight })}
          />
        </Grid>
        <TextAreaField
          label="Texto"
          rows={2}
          max={240}
          value={home.guarantee.text}
          onChange={(text) => setGuarantee({ text })}
        />
        <Grid>
          <TextField
            label="Texto del botón"
            hint="Ejemplo: Ver ciclos 2026. Vacío: no se muestra."
            max={30}
            value={home.guarantee.buttonLabel}
            onChange={(buttonLabel) => setGuarantee({ buttonLabel })}
          />
          <LinkSelect
            label="El botón lleva a"
            content={content}
            value={home.guarantee.buttonLink}
            onChange={(buttonLink) => setGuarantee({ buttonLink })}
          />
        </Grid>
      </PartCard>

      <PartCard part={P5} number={5} where="Las tarjetas con íconos, debajo de «Sobre la institución».">
        <TextField
          label="Título de la franja"
          hint="Ejemplo: Nuestros Pilares"
          max={40}
          value={home.pillars.title}
          onChange={(title) => setHome((h) => ({ ...h, pillars: { ...h.pillars, title } }))}
        />
        <IconCardsEditor
          items={home.pillars.items}
          set={(fn) => setHome((h) => ({ ...h, pillars: { ...h.pillars, items: fn(h.pillars.items) } }))}
          max={6}
          noun="Tarjeta"
          idPrefix="pilar"
        />
      </PartCard>

      <PartCard
        part={P6}
        number={6}
        where="La franja azul con una foto al centro y frases numeradas a los lados."
      >
        <TextField
          label="Título"
          hint="Ejemplo: ¿Qué te ofrecemos?"
          max={40}
          value={home.offer.title}
          onChange={(title) => setHome((h) => ({ ...h, offer: { ...h.offer, title } }))}
        />
        <MediaField
          label="Foto del centro"
          hint="Se ve mejor sin fondo (PNG transparente)."
          value={home.offer.mediaUrl}
          onChange={(mediaUrl) => setHome((h) => ({ ...h, offer: { ...h.offer, mediaUrl } }))}
          aspect="aspect-square"
          fit="contain"
          className="max-w-64"
        />
        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold">Frases</legend>
          <p className="text-muted-foreground text-xs">
            La primera mitad va a la izquierda y la otra mitad a la derecha. Para bajar a otra línea, pulsa Enter.
            Ejemplo: Docentes (Enter) calificados.
          </p>
          <ul className="space-y-3">
            {home.offer.items.map((item, i) => (
              <li key={item.id} className="flex items-end gap-2">
                <TextAreaField
                  className="flex-1"
                  label={`Frase ${i + 1}`}
                  required
                  rows={2}
                  max={60}
                  value={item.text}
                  onChange={(text) => offer.patch(item.id, { text })}
                />
                <RowActions
                  label={`frase ${i + 1}`}
                  onUp={i > 0 ? () => offer.move(item.id, -1) : undefined}
                  onDown={i < home.offer.items.length - 1 ? () => offer.move(item.id, 1) : undefined}
                  onRemove={() => offer.remove(item.id)}
                />
              </li>
            ))}
          </ul>
          <AddButton
            max={6}
            disabled={home.offer.items.length >= 6}
            onClick={() => offer.add({ id: newId("oferta"), text: "" })}
          >
            Agregar frase
          </AddButton>
        </fieldset>
      </PartCard>

      <PartCard
        part={P7}
        number={7}
        where="Al final de Inicio: las tarjetas de colores de los alumnos que ingresaron."
      >
        <Grid>
          <TextField
            label="Etiqueta de arriba"
            hint="Ejemplo: Nuestros Cachimbos"
            max={30}
            value={home.testimonials.badge}
            onChange={(badge) => setTestimonials({ badge })}
          />
          <div />
          <TextField
            label="Título"
            hint="Ejemplo: Historias de"
            max={40}
            value={home.testimonials.title}
            onChange={(title) => setTestimonials({ title })}
          />
          <TextField
            label="Título en rosado"
            hint="Ejemplo: Éxito"
            max={30}
            value={home.testimonials.highlight}
            onChange={(highlight) => setTestimonials({ highlight })}
          />
        </Grid>
        <TextAreaField
          label="Texto debajo del título"
          rows={2}
          max={300}
          value={home.testimonials.text}
          onChange={(text) => setTestimonials({ text })}
        />
        <p className="text-muted-foreground text-xs">
          Con 4 historias o más, las tarjetas pasan solas de lado a lado.
        </p>
        <div className="space-y-3">
          {home.testimonials.items.map((story, i) => (
            <ItemCard
              key={story.id}
              defaultOpen={!story.name}
              title={story.name || `Historia ${i + 1}`}
              subtitle={story.career}
              thumbnail={story.photoUrl}
              visible={story.visible}
              onToggleVisible={() => stories.patch(story.id, { visible: !story.visible })}
              onMoveUp={i > 0 ? () => stories.move(story.id, -1) : undefined}
              onMoveDown={i < home.testimonials.items.length - 1 ? () => stories.move(story.id, 1) : undefined}
              onDelete={() => stories.remove(story.id)}
              deleteLabel="Borrar esta historia"
            >
              <Grid>
                <TextField
                  label="Nombre del alumno"
                  required
                  max={60}
                  value={story.name}
                  onChange={(name) => stories.patch(story.id, { name })}
                />
                <TextField
                  label="Carrera y universidad"
                  hint="Ejemplo: Medicina - UNFV"
                  max={60}
                  value={story.career}
                  onChange={(career) => stories.patch(story.id, { career })}
                />
              </Grid>
              <TextAreaField
                label="Lo que dice"
                required
                rows={4}
                max={600}
                value={story.quote}
                onChange={(quote) => stories.patch(story.id, { quote })}
              />
              <MediaField
                label="Foto del alumno"
                only="image"
                hint="Cuadrada, de la cara. Sin foto se muestran sus iniciales."
                value={story.photoUrl}
                onChange={(photoUrl) => stories.patch(story.id, { photoUrl })}
                aspect="aspect-square"
                className="max-w-40"
              />
              <StarsField
                label="Estrellas"
                value={story.stars}
                onChange={(stars) => stories.patch(story.id, { stars })}
              />
              <ColorChoice
                label="Color de la tarjeta"
                options={CARD_SWATCHES}
                value={story.color}
                onChange={(color) => stories.patch(story.id, { color })}
              />
            </ItemCard>
          ))}
        </div>
        <AddButton
          max={40}
          disabled={home.testimonials.items.length >= 40}
          onClick={() =>
            stories.add({
              id: newId("historia"),
              name: "",
              career: "",
              quote: "",
              photoUrl: "",
              stars: 5,
              color: "azul",
              visible: true,
            })
          }
        >
          Agregar historia
        </AddButton>
      </PartCard>
    </div>
  );
}

/* ─────────────────────────────── Nosotros ─────────────────────────────── */

const ABOUT_PARTS = parts([
  { id: "nosotros-encabezado", title: "Encabezado" },
  { id: "nosotros-historia", title: "Nuestra historia" },
  { id: "nosotros-mision", title: "Misión, visión y valores" },
  { id: "nosotros-beneficios", title: "Beneficios académicos" },
]);

export function AboutSection({ content, update, previewBase }: SectionProps) {
  const about = content.about;
  const setAbout = (patch: Partial<SiteContent["about"]>) =>
    update((d) => ({ ...d, about: { ...d.about, ...patch } }));
  const benefits = listHelpers<SiteAboutBenefit>((fn) =>
    update((d) => ({ ...d, about: { ...d.about, benefits: fn(d.about.benefits) } })),
  );
  const [P1, P2, P3, P4] = ABOUT_PARTS;

  return (
    <div className="space-y-6">
      <PageIntro
        title="Página Nosotros"
        description="Quiénes son, su historia, misión, visión y beneficios."
        href={previewLink(previewBase, "/nosotros")}
        parts={ABOUT_PARTS}
      />

      <PartCard part={P1} number={1} where="La franja de color de arriba, con el título grande.">
        <TextField
          label="Título"
          hint="Ejemplo: Nosotros"
          max={40}
          value={about.title}
          onChange={(title) => setAbout({ title })}
        />
        <TextAreaField
          label="Texto debajo del título"
          rows={2}
          max={200}
          value={about.text}
          onChange={(text) => setAbout({ text })}
        />
      </PartCard>

      <PartCard part={P2} number={2} where="Debajo del encabezado: el texto con la foto al costado.">
        <Grid>
          <TextField
            label="Etiqueta pequeña"
            hint="Ejemplo: Nuestra Esencia"
            max={30}
            value={about.historyLabel}
            onChange={(historyLabel) => setAbout({ historyLabel })}
          />
          <TextField
            label="Título"
            hint="Ejemplo: Nuestra Historia"
            max={40}
            value={about.historyTitle}
            onChange={(historyTitle) => setAbout({ historyTitle })}
          />
        </Grid>
        <TextAreaField
          label="Texto"
          hint={RICH_HINT}
          rows={8}
          max={3000}
          value={about.historyText}
          onChange={(historyText) => setAbout({ historyText })}
        />
        <MediaField
          label="Foto o video"
          hint="Horizontal, medida ideal 1200 × 800."
          value={about.historyMediaUrl}
          onChange={(historyMediaUrl) => setAbout({ historyMediaUrl })}
          aspect="aspect-[3/2]"
        />
      </PartCard>

      <PartCard part={P3} number={3} where="Las tres tarjetas debajo de la historia.">
        <TextAreaField
          label="Misión"
          rows={4}
          max={1500}
          value={about.mission}
          onChange={(mission) => setAbout({ mission })}
        />
        <TextAreaField
          label="Visión"
          rows={4}
          max={1500}
          value={about.vision}
          onChange={(vision) => setAbout({ vision })}
        />
        <LinesField
          label="Valores"
          hint="Uno por línea. Ejemplo: Disciplina y Constancia"
          value={about.values}
          onChange={(values) => setAbout({ values })}
        />
      </PartCard>

      <PartCard part={P4} number={4} where="Al final de Nosotros: los círculos con íconos.">
        <Grid>
          <TextField
            label="Título"
            hint="Ejemplo: Beneficios"
            max={30}
            value={about.benefitsTitle}
            onChange={(benefitsTitle) => setAbout({ benefitsTitle })}
          />
          <TextField
            label="Título en color"
            hint="Ejemplo: Académicos"
            max={30}
            value={about.benefitsHighlight}
            onChange={(benefitsHighlight) => setAbout({ benefitsHighlight })}
          />
        </Grid>
        <div className="space-y-3">
          {about.benefits.map((benefit, i) => (
            <ItemCard
              key={benefit.id}
              defaultOpen={!benefit.title}
              title={benefit.title || `Beneficio ${i + 1}`}
              subtitle={benefit.bigText ? `${benefit.bigText} ${benefit.smallText}` : undefined}
              onMoveUp={i > 0 ? () => benefits.move(benefit.id, -1) : undefined}
              onMoveDown={i < about.benefits.length - 1 ? () => benefits.move(benefit.id, 1) : undefined}
              onDelete={() => benefits.remove(benefit.id)}
              deleteLabel="Borrar este beneficio"
            >
              <IconPicker value={benefit.icon} onChange={(icon) => benefits.patch(benefit.id, { icon })} />
              <Grid>
                <TextField
                  label="Número en el círculo (opcional)"
                  hint="Ejemplo: +10. Si lo llenas, se ve en vez del ícono."
                  max={8}
                  value={benefit.bigText}
                  onChange={(bigText) => benefits.patch(benefit.id, { bigText })}
                />
                <TextField
                  label="Palabra debajo del número"
                  hint="Ejemplo: Años"
                  max={16}
                  value={benefit.smallText}
                  onChange={(smallText) => benefits.patch(benefit.id, { smallText })}
                />
              </Grid>
              <TextField
                label="Título"
                required
                max={60}
                value={benefit.title}
                onChange={(title) => benefits.patch(benefit.id, { title })}
              />
              <TextAreaField
                label="Texto"
                rows={3}
                max={300}
                value={benefit.text}
                onChange={(text) => benefits.patch(benefit.id, { text })}
              />
            </ItemCard>
          ))}
        </div>
        <AddButton
          max={12}
          disabled={about.benefits.length >= 12}
          onClick={() =>
            benefits.add({
              id: newId("beneficio"),
              icon: "star",
              bigText: "",
              smallText: "",
              title: "",
              text: "",
            })
          }
        >
          Agregar beneficio
        </AddButton>
      </PartCard>
    </div>
  );
}

/* ─────────────────────────────── Sedes ─────────────────────────────── */

const CAMPUS_PARTS = parts([
  { id: "sedes-encabezado", title: "Encabezado" },
  { id: "sedes-lista", title: "Sedes" },
]);

export function CampusesSection({ content, update, previewBase }: SectionProps) {
  const page = content.campusesPage;
  const setPage = (patch: Partial<SiteContent["campusesPage"]>) =>
    update((d) => ({ ...d, campusesPage: { ...d.campusesPage, ...patch } }));
  const campuses = listHelpers<SiteCampus>((fn) => update((d) => ({ ...d, campuses: fn(d.campuses) })));
  const [P1, P2] = CAMPUS_PARTS;

  return (
    <div className="space-y-6">
      <PageIntro
        title="Página Sedes"
        description="Las sedes con su foto, dirección, teléfono y mapa."
        href={previewLink(previewBase, "/sedes")}
        parts={CAMPUS_PARTS}
      />

      <PartCard part={P1} number={1} where="La franja de color de arriba, con el título y dos etiquetas.">
        <TextField
          label="Título"
          hint="Ejemplo: Nuestras Sedes"
          max={40}
          value={page.title}
          onChange={(title) => setPage({ title })}
        />
        <TextAreaField
          label="Texto debajo del título"
          rows={2}
          max={200}
          value={page.text}
          onChange={(text) => setPage({ text })}
        />
        <Grid>
          <TextField
            label="Etiqueta con punto rojo"
            hint="Ejemplo: Presencial en Lima Metropolitana"
            max={60}
            value={page.chipPresencial}
            onChange={(chipPresencial) => setPage({ chipPresencial })}
          />
          <TextField
            label="Etiqueta con punto amarillo"
            hint="Ejemplo: Virtual en todo el Perú"
            max={60}
            value={page.chipVirtual}
            onChange={(chipVirtual) => setPage({ chipVirtual })}
          />
        </Grid>
      </PartCard>

      <PartCard part={P2} number={2} where="Las tarjetas de cada sede, en este orden.">
        <div className="space-y-3">
          {content.campuses.map((campus, i) => {
            const query = campus.mapQuery || campus.address;
            return (
              <ItemCard
                key={campus.id}
                defaultOpen={!campus.name}
                title={campus.name || `Sede ${i + 1}`}
                subtitle={campus.address}
                thumbnail={campus.mediaUrl}
                visible={campus.visible}
                onToggleVisible={() => campuses.patch(campus.id, { visible: !campus.visible })}
                onMoveUp={i > 0 ? () => campuses.move(campus.id, -1) : undefined}
                onMoveDown={i < content.campuses.length - 1 ? () => campuses.move(campus.id, 1) : undefined}
                onDelete={() => campuses.remove(campus.id)}
                deleteLabel="Borrar esta sede"
              >
                <Grid>
                  <TextField
                    label="Nombre de la sede"
                    hint="Ejemplo: Centro de Lima"
                    required
                    max={60}
                    value={campus.name}
                    onChange={(name) => campuses.patch(campus.id, { name })}
                  />
                  <TextField
                    label="Etiqueta sobre la foto"
                    hint="Ejemplo: Sede Oficial. Vacío: no se muestra."
                    max={30}
                    value={campus.badge}
                    onChange={(badge) => campuses.patch(campus.id, { badge })}
                  />
                </Grid>
                <MediaField
                  label="Foto o video de la sede"
                  hint="Horizontal, medida ideal 1200 × 800."
                  value={campus.mediaUrl}
                  onChange={(mediaUrl) => campuses.patch(campus.id, { mediaUrl })}
                  aspect="aspect-[3/2]"
                />
                <TextField
                  label="Dirección"
                  hint="Ejemplo: Av. Uruguay 351, Lima"
                  required
                  max={160}
                  value={campus.address}
                  onChange={(address) => campuses.patch(campus.id, { address })}
                />
                <TextField
                  label="Cómo encontrarla en el mapa (opcional)"
                  hint="Solo si el mapa no marca bien el lugar con la dirección. Ejemplo: IE Fe y Alegría N°5, San Juan de Lurigancho"
                  max={160}
                  value={campus.mapQuery}
                  onChange={(mapQuery) => campuses.patch(campus.id, { mapQuery })}
                />
                {query ? <TryLink href={mapsLink(query)}>Probar el mapa en Google Maps</TryLink> : null}
                <Grid>
                  <TextField
                    label="Teléfono"
                    hint="Ejemplo: 919 676 084"
                    type="tel"
                    max={30}
                    value={campus.phone}
                    onChange={(phone) => campuses.patch(campus.id, { phone })}
                  />
                  <TextField
                    label="Página web"
                    hint="Ejemplo: innovamascorp.com"
                    max={60}
                    value={campus.web}
                    onChange={(web) => campuses.patch(campus.id, { web })}
                  />
                </Grid>
              </ItemCard>
            );
          })}
        </div>
        <AddButton
          max={12}
          disabled={content.campuses.length >= 12}
          onClick={() =>
            campuses.add({
              id: newId("sede"),
              name: "",
              address: "",
              mapQuery: "",
              phone: content.contact.phone,
              web: "",
              badge: "",
              mediaUrl: "",
              visible: true,
            })
          }
        >
          Agregar sede
        </AddButton>
      </PartCard>
    </div>
  );
}

/* ─────────────────────────────── Recursos ─────────────────────────────── */

const RESOURCE_PARTS = parts([
  { id: "recursos-encabezado", title: "Encabezado" },
  { id: "recursos-videos", title: "Videoteca (clases gratis)" },
  { id: "recursos-franja", title: "Franja «Ver ciclos disponibles»" },
  { id: "recursos-final", title: "Llamado final" },
]);

export function ResourcesSection({ content, update, previewBase }: SectionProps) {
  const r = content.resources;
  const setR = (patch: Partial<SiteContent["resources"]>) =>
    update((d) => ({ ...d, resources: { ...d.resources, ...patch } }));
  const videos = listHelpers<SiteVideo>((fn) =>
    update((d) => ({ ...d, resources: { ...d.resources, videos: fn(d.resources.videos) } })),
  );
  const categories = [...new Set(r.videos.map((v) => v.category.trim()).filter(Boolean))];
  const [P1, P2, P3, P4] = RESOURCE_PARTS;

  return (
    <div className="space-y-6">
      <PageIntro
        title="Página Recursos"
        description="Las clases gratis en video y la invitación a matricularse."
        href={previewLink(previewBase, "/recursos")}
        parts={RESOURCE_PARTS}
      />

      <PartCard part={P1} number={1} where="La franja de color de arriba, con el título grande.">
        <TextField
          label="Título"
          hint="Ejemplo: Clases Gratuitas"
          max={40}
          value={r.title}
          onChange={(title) => setR({ title })}
        />
        <TextAreaField
          label="Texto debajo del título"
          rows={2}
          max={240}
          value={r.text}
          onChange={(text) => setR({ text })}
        />
      </PartCard>

      <PartCard part={P2} number={2} where="Debajo del encabezado: los botones para filtrar y las tarjetas de cada clase.">
        <Grid>
          <TextField
            label="Título"
            hint="Ejemplo: Videoteca"
            max={30}
            value={r.libraryTitle}
            onChange={(libraryTitle) => setR({ libraryTitle })}
          />
          <TextField
            label="Título en color"
            hint="Ejemplo: Académica"
            max={30}
            value={r.libraryHighlight}
            onChange={(libraryHighlight) => setR({ libraryHighlight })}
          />
        </Grid>
        <TextAreaField
          label="Texto"
          rows={2}
          max={300}
          value={r.libraryText}
          onChange={(libraryText) => setR({ libraryText })}
        />
        <datalist id="recursos-categorias">
          {categories.map((c) => (
            <option key={c} value={c} />
          ))}
        </datalist>
        <div className="space-y-3">
          {r.videos.map((video, i) => (
            <ItemCard
              key={video.id}
              defaultOpen={!video.url || !video.subject}
              title={[video.subject, video.topic].filter(Boolean).join(" · ") || `Clase ${i + 1}`}
              subtitle={video.category}
              visible={video.visible}
              onToggleVisible={() => videos.patch(video.id, { visible: !video.visible })}
              onMoveUp={i > 0 ? () => videos.move(video.id, -1) : undefined}
              onMoveDown={i < r.videos.length - 1 ? () => videos.move(video.id, 1) : undefined}
              onDelete={() => videos.remove(video.id)}
              deleteLabel="Borrar esta clase"
            >
              <TextField
                label="Enlace de la clase"
                hint="Copia el enlace del video en Instagram, TikTok, Facebook o YouTube. Empieza con https://"
                type="url"
                inputMode="url"
                required
                max={600}
                value={video.url}
                onChange={(url) => videos.patch(video.id, { url: url.trim() })}
              />
              {video.url.startsWith("https://") ? (
                <TryLink href={video.url}>Probar el enlace</TryLink>
              ) : null}
              <Grid>
                <TextField
                  label="Categoría"
                  hint="Los botones para filtrar salen de aquí. Ejemplo: Matemáticas"
                  required
                  max={30}
                  list="recursos-categorias"
                  value={video.category}
                  onChange={(category) => videos.patch(video.id, { category })}
                />
                <TextField
                  label="Curso"
                  hint="Ejemplo: Álgebra"
                  required
                  max={40}
                  value={video.subject}
                  onChange={(subject) => videos.patch(video.id, { subject })}
                />
                <TextField
                  label="Tema"
                  hint="Ejemplo: Productos Notables"
                  max={80}
                  value={video.topic}
                  onChange={(topic) => videos.patch(video.id, { topic })}
                />
                <TextField
                  label="Profesor"
                  hint="Ejemplo: Plana de Matemáticas"
                  max={60}
                  value={video.teacher}
                  onChange={(teacher) => videos.patch(video.id, { teacher })}
                />
              </Grid>
              <ColorChoice
                label="Color de la tarjeta"
                options={CARD_SWATCHES}
                value={video.color}
                onChange={(color) => videos.patch(video.id, { color })}
              />
            </ItemCard>
          ))}
        </div>
        <AddButton
          max={60}
          disabled={r.videos.length >= 60}
          onClick={() =>
            videos.add({
              id: newId("clase"),
              category: "",
              subject: "",
              topic: "",
              teacher: "",
              url: "",
              color: "azul",
              visible: true,
            })
          }
        >
          Agregar clase
        </AddButton>
      </PartCard>

      <PartCard part={P3} number={3} where="La franja oscura debajo de los videos, con el botón a Ciclos.">
        <TextField
          label="Etiqueta"
          hint="Ejemplo: Metodología Integral"
          max={30}
          value={r.bannerBadge}
          onChange={(bannerBadge) => setR({ bannerBadge })}
        />
        <Grid>
          <TextField
            label="Título"
            hint="Ejemplo: Mucho más que"
            max={40}
            value={r.bannerTitle}
            onChange={(bannerTitle) => setR({ bannerTitle })}
          />
          <TextField
            label="Título en amarillo"
            hint="Ejemplo: Clases en Vivo"
            max={40}
            value={r.bannerHighlight}
            onChange={(bannerHighlight) => setR({ bannerHighlight })}
          />
        </Grid>
        <TextAreaField
          label="Texto"
          hint="Para resaltar palabras, ponlas entre asteriscos: *Sistema de Preparación Completo*."
          rows={3}
          max={400}
          value={r.bannerText}
          onChange={(bannerText) => setR({ bannerText })}
        />
        <TextField
          label="Texto del botón (lleva a Ciclos)"
          hint="Ejemplo: Ver Ciclos Disponibles"
          max={30}
          value={r.bannerButton}
          onChange={(bannerButton) => setR({ bannerButton })}
        />
        <IconCardsEditor
          items={r.features}
          set={(fn) => update((d) => ({ ...d, resources: { ...d.resources, features: fn(d.resources.features) } }))}
          max={6}
          noun="Tarjeta"
          idPrefix="recurso"
        />
      </PartCard>

      <PartCard part={P4} number={4} where="Al final de Recursos, con el botón a Contacto.">
        <TextField
          label="Pregunta"
          hint="Ejemplo: ¿Quieres acceso a todas las clases completas?"
          max={80}
          value={r.ctaTitle}
          onChange={(ctaTitle) => setR({ ctaTitle })}
        />
        <TextField
          label="Texto del botón (lleva a Contacto)"
          hint="Ejemplo: Matricularme Ahora"
          max={30}
          value={r.ctaButton}
          onChange={(ctaButton) => setR({ ctaButton })}
        />
      </PartCard>
    </div>
  );
}

/* ─────────────────────────────── Contacto ─────────────────────────────── */

const CONTACT_PARTS = parts([
  { id: "contacto-encabezado", title: "Encabezado" },
  { id: "contacto-sede", title: "Tarjeta «Sede Central» y mapa" },
  { id: "contacto-formulario", title: "Formulario" },
]);

export function ContactSection({ content, update, previewBase, goTo }: SectionProps) {
  const page = content.contactPage;
  const setPage = (patch: Partial<SiteContent["contactPage"]>) =>
    update((d) => ({ ...d, contactPage: { ...d.contactPage, ...patch } }));
  const [P1, P2, P3] = CONTACT_PARTS;
  const goToContactData = (
    <Button type="button" variant="outline" onClick={() => goTo("global", "todas-contacto")}>
      Ir a Datos de contacto <ArrowRight aria-hidden />
    </Button>
  );

  return (
    <div className="space-y-6">
      <PageIntro
        title="Página Contacto"
        description="La sede central, el mapa y el formulario para escribir."
        href={previewLink(previewBase, "/contacto")}
        parts={CONTACT_PARTS}
      />

      <PartCard part={P1} number={1} where="La franja de color de arriba, con el título grande.">
        <TextField
          label="Título"
          hint="Ejemplo: Contáctanos"
          max={40}
          value={page.title}
          onChange={(title) => setPage({ title })}
        />
        <TextAreaField
          label="Texto debajo del título"
          rows={2}
          max={200}
          value={page.text}
          onChange={(text) => setPage({ text })}
        />
      </PartCard>

      <PartCard
        part={P2}
        number={2}
        where="A la izquierda: la tarjeta con dirección, teléfono y horario, y el mapa debajo."
      >
        <Grid>
          <TextField
            label="Título de la tarjeta"
            hint="Ejemplo: Sede Central"
            max={30}
            value={page.cardTitle}
            onChange={(cardTitle) => setPage({ cardTitle })}
          />
          <TextField
            label="Texto pequeño del título"
            hint="Ejemplo: Lima Centro"
            max={40}
            value={page.cardSubtitle}
            onChange={(cardSubtitle) => setPage({ cardSubtitle })}
          />
        </Grid>
        <TextField
          label="Nota debajo del teléfono"
          hint="Ejemplo: Consultas académicas"
          max={40}
          value={page.phoneNote}
          onChange={(phoneNote) => setPage({ phoneNote })}
        />
        <div className="bg-muted/40 flex flex-col gap-3 rounded-xl p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>
            La dirección, el teléfono, el horario y el mapa salen de{" "}
            <span className="font-semibold">Todas las páginas › Datos de contacto</span>.
          </p>
          {goToContactData}
        </div>
      </PartCard>

      <PartCard part={P3} number={3} where="A la derecha: el formulario «Envíanos un mensaje».">
        <Grid>
          <TextField
            label="Título del formulario"
            hint="Ejemplo: Envíanos un mensaje"
            max={40}
            value={page.formTitle}
            onChange={(formTitle) => setPage({ formTitle })}
          />
          <TextField
            label="Texto del botón"
            hint="Ejemplo: Enviar Mensaje"
            max={30}
            value={page.formButton}
            onChange={(formButton) => setPage({ formButton })}
          />
        </Grid>
        <div className="bg-muted/40 space-y-1 rounded-xl p-4 text-sm">
          <p>
            Al enviarlo se abre WhatsApp con el mensaje ya escrito, para el número de{" "}
            <span className="font-semibold">Datos de contacto</span>
            {content.contact.whatsapp ? ` (${content.contact.whatsapp})` : ""}. No se guarda nada en el aula.
          </p>
          <p>La lista «Ciclo de interés» se arma sola con los ciclos que se ven en la web.</p>
        </div>
      </PartCard>
    </div>
  );
}

/* ─────────────────────────── Todas las páginas ─────────────────────────── */

const GLOBAL_PARTS = parts([
  { id: "todas-contacto", title: "Datos de contacto" },
  { id: "todas-menu", title: "Menú de arriba" },
  { id: "todas-redes", title: "Redes sociales" },
  { id: "todas-flotantes", title: "Botones flotantes" },
  { id: "todas-pie", title: "Pie de página" },
  { id: "todas-google", title: "Cómo aparece en Google" },
]);

export function GlobalSection({ content, update, previewBase, goTo }: SectionProps) {
  const set = <K extends "contact" | "social" | "header" | "floating" | "footer" | "seo">(
    key: K,
    patch: Partial<SiteContent[K]>,
  ) => update((d) => ({ ...d, [key]: { ...d[key], ...patch } }));
  const { contact, social, header, floating, footer, seo } = content;
  const [P1, P2, P3, P4, P5, P6] = GLOBAL_PARTS;
  const waTest = whatsappLink(contact.whatsapp, contact.whatsappMessage);

  return (
    <div className="space-y-6">
      <PageIntro
        title="Todas las páginas"
        description="Lo que se repite en toda la web: datos de contacto, menú de arriba, pie de página, redes y Google."
        href={previewLink(previewBase, "/")}
        hrefLabel="Ver la web"
        parts={GLOBAL_PARTS}
        partsLabel="En esta pestaña"
      />

      <PartCard
        part={P1}
        number={1}
        where="Arriba (teléfono), en los botones flotantes, en el pie de página y en Contacto."
      >
        <Grid>
          <TextField
            label="Teléfono"
            hint="Como quieres que se lea. Ejemplo: 919 676 084"
            type="tel"
            max={30}
            value={contact.phone}
            onChange={(phone) => set("contact", { phone })}
          />
          <TextField
            label="Número de WhatsApp"
            hint="Con el 51 adelante y sin espacios. Ejemplo: 51919676084"
            inputMode="numeric"
            max={20}
            value={contact.whatsapp}
            onChange={(whatsapp) => set("contact", { whatsapp })}
          />
        </Grid>
        <TextAreaField
          label="Mensaje que aparece escrito al abrir WhatsApp"
          hint="Ejemplo: Hola, quiero información sobre los ciclos de Innovamas."
          rows={2}
          max={300}
          value={contact.whatsappMessage}
          onChange={(whatsappMessage) => set("contact", { whatsappMessage })}
        />
        {waTest ? <TryLink href={waTest}>Probar el WhatsApp</TryLink> : null}
        <p className="text-muted-foreground text-xs">
          Los formularios de la web también mandan su mensaje a este WhatsApp.
        </p>
        <Grid>
          <TextField
            label="Correo (opcional)"
            hint="Ejemplo: informes@innovamascorp.com. Vacío: no se muestra."
            type="email"
            inputMode="email"
            max={120}
            value={contact.email}
            onChange={(email) => set("contact", { email })}
          />
          <TextField
            label="Dirección de la sede principal"
            hint="Ejemplo: Av. Uruguay 351, Cercado de Lima, Lima"
            max={160}
            value={contact.address}
            onChange={(address) => set("contact", { address })}
          />
          <TextField
            label="Días de atención"
            hint="Ejemplo: Lunes a Sábado"
            max={40}
            value={contact.hoursDays}
            onChange={(hoursDays) => set("contact", { hoursDays })}
          />
          <TextField
            label="Horario de atención"
            hint="Ejemplo: 8:00 am - 4:00 pm"
            max={40}
            value={contact.hoursTime}
            onChange={(hoursTime) => set("contact", { hoursTime })}
          />
        </Grid>
      </PartCard>

      <PartCard part={P2} number={2} where="La barra de arriba, en todas las páginas.">
        <MediaField
          label="Logo"
          only="image"
          hint="PNG sin fondo, horizontal."
          value={header.logoUrl}
          onChange={(logoUrl) => set("header", { logoUrl })}
          aspect="aspect-[3/1]"
          fit="contain"
          className="max-w-sm"
        />
        <TextField
          label="Frase junto al teléfono"
          hint="Se ve en computadora, en la franja más alta. Ejemplo: ¡Tu ingreso es nuestro objetivo!"
          max={80}
          value={header.slogan}
          onChange={(slogan) => set("header", { slogan })}
        />
        <Grid>
          <TextField
            label="Botón de matrícula"
            hint="Ejemplo: Matrícula 2026. Vacío: no se muestra."
            max={30}
            value={header.enrollLabel}
            onChange={(enrollLabel) => set("header", { enrollLabel })}
          />
          <TextField
            label="El mismo botón, en celular"
            hint="Más corto. Ejemplo: Matrícula"
            max={16}
            value={header.enrollShortLabel}
            onChange={(enrollShortLabel) => set("header", { enrollShortLabel })}
          />
        </Grid>
        <LinkSelect
          label="El botón de matrícula lleva a"
          content={content}
          value={header.enrollLink}
          onChange={(enrollLink) => set("header", { enrollLink })}
        />
        <div className="bg-muted/40 flex flex-col gap-3 rounded-xl p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>La lista que se abre en «Ciclos» se cambia en la pestaña Ciclos.</p>
          <Button type="button" variant="outline" onClick={() => goTo("cycles", "ciclos-arbol")}>
            Ir a Ciclos <ArrowRight aria-hidden />
          </Button>
        </div>
      </PartCard>

      <PartCard part={P3} number={3} where="Arriba a la derecha y en el pie de página.">
        <TextField
          label="Facebook"
          hint="Enlace completo. Ejemplo: https://www.facebook.com/innovamasacademia. Vacío: no se muestra."
          type="url"
          inputMode="url"
          max={600}
          value={social.facebook}
          onChange={(facebook) => set("social", { facebook: facebook.trim() })}
        />
        <TextField
          label="Instagram"
          hint="Ejemplo: https://www.instagram.com/innovamasacademia"
          type="url"
          inputMode="url"
          max={600}
          value={social.instagram}
          onChange={(instagram) => set("social", { instagram: instagram.trim() })}
        />
        <TextField
          label="TikTok"
          hint="Ejemplo: https://www.tiktok.com/@innovamasacademia"
          type="url"
          inputMode="url"
          max={600}
          value={social.tiktok}
          onChange={(tiktok) => set("social", { tiktok: tiktok.trim() })}
        />
      </PartCard>

      <PartCard part={P4} number={4} where="Los botones redondos de abajo a la derecha, en todas las páginas.">
        <Toggle
          label="Mostrar el botón para llamar"
          hint="Llama al teléfono de Datos de contacto."
          checked={floating.showPhone}
          onChange={(showPhone) => set("floating", { showPhone })}
        />
        <Toggle
          label="Mostrar el botón de WhatsApp"
          hint="Abre WhatsApp con el mensaje de bienvenida."
          checked={floating.showWhatsapp}
          onChange={(showWhatsapp) => set("floating", { showWhatsapp })}
        />
      </PartCard>

      <PartCard part={P5} number={5} where="Al final de todas las páginas.">
        <MediaField
          label="Logo del pie"
          only="image"
          hint="PNG sin fondo. Se ve sobre fondo azul oscuro."
          value={footer.logoUrl}
          onChange={(logoUrl) => set("footer", { logoUrl })}
          aspect="aspect-[3/1]"
          fit="contain"
          className="max-w-sm"
        />
        <Grid>
          <TextField
            label="Título"
            hint="Ejemplo: Tu Ingreso es"
            max={40}
            value={footer.title}
            onChange={(title) => set("footer", { title })}
          />
          <TextField
            label="Título en amarillo"
            hint="Ejemplo: Nuestro Objetivo"
            max={40}
            value={footer.titleHighlight}
            onChange={(titleHighlight) => set("footer", { titleHighlight })}
          />
        </Grid>
        <TextAreaField
          label="Texto"
          rows={3}
          max={300}
          value={footer.text}
          onChange={(text) => set("footer", { text })}
        />
        <Grid>
          <TextField
            label="Insignia izquierda: título"
            hint="Ejemplo: Excelencia"
            max={30}
            value={footer.leftBadgeTitle}
            onChange={(leftBadgeTitle) => set("footer", { leftBadgeTitle })}
          />
          <TextField
            label="Insignia izquierda: texto"
            hint="Ejemplo: Académica"
            max={30}
            value={footer.leftBadgeText}
            onChange={(leftBadgeText) => set("footer", { leftBadgeText })}
          />
          <TextField
            label="Insignia derecha: título"
            hint="Ejemplo: Especialistas"
            max={30}
            value={footer.rightBadgeTitle}
            onChange={(rightBadgeTitle) => set("footer", { rightBadgeTitle })}
          />
          <TextField
            label="Insignia derecha: texto"
            hint="Ejemplo: San Marcos / Villa"
            max={30}
            value={footer.rightBadgeText}
            onChange={(rightBadgeText) => set("footer", { rightBadgeText })}
          />
          <TextField
            label="Título del formulario"
            hint="Ejemplo: Escríbenos ahora"
            max={40}
            value={footer.formTitle}
            onChange={(formTitle) => set("footer", { formTitle })}
          />
          <TextField
            label="Botón del formulario"
            hint="Ejemplo: Solicitar Información"
            max={30}
            value={footer.formButton}
            onChange={(formButton) => set("footer", { formButton })}
          />
          <TextField
            label="Días del horario"
            hint="Ejemplo: Lunes - Sábado. Vacío: se usan los de «Datos de contacto»."
            max={40}
            value={footer.hoursDays}
            onChange={(hoursDays) => set("footer", { hoursDays })}
          />
          <TextField
            label="Horas del horario"
            hint="Ejemplo: 8:00 AM - 4:00 PM. Vacío: se usan las de «Datos de contacto»."
            max={40}
            value={footer.hoursTime}
            onChange={(hoursTime) => set("footer", { hoursTime })}
          />
          <TextField
            label="Nota debajo del horario"
            hint="Ejemplo: ¡Te esperamos!"
            max={40}
            value={footer.hoursNote}
            onChange={(hoursNote) => set("footer", { hoursNote })}
          />
          <TextField
            label="Línea final"
            hint="Ejemplo: © 2026 Academia Innovamas. Todos los derechos reservados."
            max={120}
            value={footer.copyright}
            onChange={(copyright) => set("footer", { copyright })}
          />
        </Grid>
      </PartCard>

      <PartCard part={P6} number={6} where="En los resultados de Google y al compartir el enlace por WhatsApp.">
        <TextField
          label="Título"
          hint="Ejemplo: Innovamas | Tu ingreso es nuestro objetivo"
          max={70}
          value={seo.title}
          onChange={(title) => set("seo", { title })}
        />
        <TextAreaField
          label="Descripción"
          hint="Una o dos frases sobre la academia."
          rows={3}
          max={170}
          value={seo.description}
          onChange={(description) => set("seo", { description })}
        />
        <div className="border-border max-w-xl rounded-xl border bg-white p-4 text-left" aria-hidden>
          <p className="text-xs text-slate-600">innovamascorp.com</p>
          <p className="truncate text-lg text-[#1a0dab]">{seo.title || "Innovamas"}</p>
          <p className="line-clamp-2 text-sm text-slate-700">{seo.description}</p>
        </div>
      </PartCard>
    </div>
  );
}
