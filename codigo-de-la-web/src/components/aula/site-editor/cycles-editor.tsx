"use client";

import { useState, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Eye,
  EyeOff,
  FolderOpen,
  FolderPlus,
  GraduationCap,
  MoreHorizontal,
  MoveRight,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type {
  SiteContent,
  SiteCycle,
  SiteCycleGroup,
  SiteCycleItem,
  SiteIconCard,
  SiteModality,
  SiteSchedule,
  SiteUniversity,
} from "@/lib/site/schema";
import { modalityLabel } from "@/lib/site/view";
import {
  AddButton,
  Field,
  Grid,
  IconPicker,
  LinesField,
  MediaField,
  PageIntro,
  PartCard,
  RowActions,
  SubCard,
  TextAreaField,
  TextField,
  Toggle,
  inputClass,
  moveById,
  newId,
} from "./fields";
import { previewLink, type CyclesView, type PagePart, type SectionProps } from "./types";

type Universities = SiteUniversity[];

const MAX_ITEMS = 20;
const MAX_GROUP_CYCLES = 12;
const MAX_UNIVERSITIES = 8;

/* ─────────────────────── Cambios en el árbol de ciclos ─────────────────────── */

interface NodeLocation {
  university: SiteUniversity;
  group?: SiteCycleGroup;
  index: number;
  count: number;
}

/** Dónde está un ciclo o grupo: su universidad, su grupo y su lugar en la lista. */
function locate(us: Universities, id: string): NodeLocation | null {
  for (const university of us) {
    const index = university.items.findIndex((item) => item.id === id);
    if (index >= 0) return { university, index, count: university.items.length };
    for (const item of university.items) {
      if (item.type !== "group") continue;
      const inner = item.cycles.findIndex((c) => c.id === id);
      if (inner >= 0) return { university, group: item, index: inner, count: item.cycles.length };
    }
  }
  return null;
}

function findCycle(us: Universities, id: string): SiteCycle | null {
  for (const university of us) {
    for (const item of university.items) {
      if (item.type === "cycle" && item.id === id) return item;
      if (item.type === "group") {
        const found = item.cycles.find((c) => c.id === id);
        if (found) return found;
      }
    }
  }
  return null;
}

function updateCycleIn(us: Universities, id: string, fn: (c: SiteCycle) => SiteCycle): Universities {
  return us.map((university) => ({
    ...university,
    items: university.items.map((item) => {
      if (item.type === "cycle") return item.id === id ? fn(item) : item;
      return item.cycles.some((c) => c.id === id)
        ? { ...item, cycles: item.cycles.map((c) => (c.id === id ? fn(c) : c)) }
        : item;
    }),
  }));
}

function updateGroupIn(
  us: Universities,
  id: string,
  fn: (g: SiteCycleGroup) => SiteCycleGroup,
): Universities {
  return us.map((university) => ({
    ...university,
    items: university.items.map((item) => (item.type === "group" && item.id === id ? fn(item) : item)),
  }));
}

/** Quita un ciclo o grupo de donde esté. */
function takeOut(us: Universities, id: string): { rest: Universities; node: SiteCycleItem | null } {
  const found: { node: SiteCycleItem | null } = { node: null };
  const rest = us.map((university) => {
    const top = university.items.find((item) => item.id === id);
    if (top) {
      found.node = top;
      return { ...university, items: university.items.filter((item) => item.id !== id) };
    }
    return {
      ...university,
      items: university.items.map((item) => {
        if (item.type !== "group") return item;
        const inner = item.cycles.find((c) => c.id === id);
        if (!inner) return item;
        found.node = inner;
        return { ...item, cycles: item.cycles.filter((c) => c.id !== id) };
      }),
    };
  });
  return { rest, node: found.node };
}

/** Sube o baja un ciclo o grupo dentro de su lista. */
function moveWithin(us: Universities, id: string, delta: -1 | 1): Universities {
  return us.map((university) => {
    if (university.items.some((item) => item.id === id)) {
      return { ...university, items: moveById(university.items, id, delta) };
    }
    return {
      ...university,
      items: university.items.map((item) =>
        item.type === "group" && item.cycles.some((c) => c.id === id)
          ? { ...item, cycles: moveById(item.cycles, id, delta) }
          : item,
      ),
    };
  });
}

/** Pone un ciclo o grupo al final de una universidad («u:<id>») o un grupo («g:<id>»). */
function placeInto(us: Universities, node: SiteCycleItem, destination: string): Universities {
  if (destination.startsWith("u:")) {
    const universityId = destination.slice(2);
    return us.map((u) => (u.id === universityId ? { ...u, items: [...u.items, node] } : u));
  }
  if (node.type !== "cycle") return us;
  return updateGroupIn(us, destination.slice(2), (g) => ({ ...g, cycles: [...g.cycles, node] }));
}

function blankModality(): SiteModality {
  return { enabled: true, days: "", schedules: [], benefits: [], priceImageUrl: "" };
}

function blankCycle(name: string): SiteCycle {
  return {
    type: "cycle",
    id: newId("ciclo"),
    slug: "",
    name,
    tag: "",
    visible: true,
    subtitle: "",
    bannerUrl: "",
    forWho: "",
    methodology: "",
    startDate: "",
    endDate: "",
    duration: "",
    sideMediaUrl: "",
    presencial: blankModality(),
    virtual: blankModality(),
  };
}

function cycleCount(item: SiteCycleItem) {
  return item.type === "cycle" ? 1 : item.cycles.length;
}

function plural(n: number, one: string, many: string) {
  return `${n} ${n === 1 ? one : many}`;
}

/* ─────────────────────────────── Menú de opciones ─────────────────────────────── */

function NodeMenu({
  name,
  visible,
  onUp,
  onDown,
  onToggleVisible,
  onMove,
  moveLabel,
  onDelete,
}: {
  name: string;
  visible: boolean;
  onUp?: () => void;
  onDown?: () => void;
  onToggleVisible: () => void;
  onMove?: () => void;
  moveLabel?: string;
  onDelete: () => void;
}) {
  return (
    // modal={false}: abre diálogos desde el menú sin dejar la página bloqueada.
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="ghost" aria-label={`Más opciones: ${name}`}>
          <MoreHorizontal aria-hidden />
          <span className="hidden sm:inline">Opciones</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuItem disabled={!onUp} onSelect={onUp}>
          <ArrowUp aria-hidden /> Subir
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!onDown} onSelect={onDown}>
          <ArrowDown aria-hidden /> Bajar
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onToggleVisible}>
          {visible ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
          {visible ? "Ocultar en la web" : "Mostrar en la web"}
        </DropdownMenuItem>
        {onMove ? (
          <DropdownMenuItem onSelect={onMove}>
            <MoveRight aria-hidden /> {moveLabel ?? "Mover a…"}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={onDelete}>
          <Trash2 aria-hidden /> Borrar…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function HiddenTag({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[0.7rem] font-semibold text-amber-800">
      Oculto en la web
    </span>
  );
}

/* ─────────────────────────────── Diálogos ─────────────────────────────── */

type NodeDialogState =
  | { mode: "new-university" }
  | { mode: "edit-university"; id: string }
  | { mode: "new-group"; universityId: string }
  | { mode: "edit-group"; id: string }
  | { mode: "new-cycle"; universityId: string; groupId?: string };

const COLOR_PRESETS = ["#D32F2F", "#EF6C00", "#5172F6", "#1E3A8A", "#0F766E", "#7C3AED", "#A6C558", "#B43A3A"];

interface NodeValues {
  name: string;
  formName: string;
  menuFirst: string;
  color: string;
  subtitle: string;
  tag: string;
}

/** Nombre y color de una universidad, nombre de un grupo o nombre de un ciclo nuevo. */
function NodeDialog({
  state,
  content,
  onClose,
  onApply,
}: {
  state: NodeDialogState;
  content: SiteContent;
  onClose: () => void;
  onApply: (values: NodeValues) => void;
}) {
  const us = content.universities;
  const university =
    state.mode === "edit-university" ? us.find((u) => u.id === state.id) : undefined;
  const group =
    state.mode === "edit-group"
      ? (locate(us, state.id)?.university.items.find((i) => i.id === state.id) as SiteCycleGroup | undefined)
      : undefined;
  const [name, setName] = useState(university?.name ?? group?.name ?? "");
  const [formName, setFormName] = useState(university?.formName ?? "");
  const [menuFirst, setMenuFirst] = useState(
    university?.items.some((item) => item.id === university.menuFirst) ? university.menuFirst : "",
  );
  const [color, setColor] = useState(university?.color ?? "#5172F6");
  const [subtitle, setSubtitle] = useState(group?.subtitle ?? "");
  const [tag, setTag] = useState(group?.tag ?? "");

  const isUniversity = state.mode === "new-university" || state.mode === "edit-university";
  const isGroup = state.mode === "new-group" || state.mode === "edit-group";
  const isNew = state.mode.startsWith("new-");
  const where =
    state.mode === "new-cycle"
      ? (() => {
          const u = us.find((x) => x.id === state.universityId);
          const g = state.groupId
            ? u?.items.find((i) => i.id === state.groupId)
            : undefined;
          return [u?.name, g?.name].filter(Boolean).join(" › ");
        })()
      : state.mode === "new-group"
        ? us.find((x) => x.id === state.universityId)?.name
        : undefined;

  const title = {
    "new-university": "Agregar universidad",
    "edit-university": "Cambiar universidad",
    "new-group": "Agregar grupo de ciclos",
    "edit-group": "Cambiar grupo de ciclos",
    "new-cycle": "Agregar ciclo",
  }[state.mode];
  const description = {
    "new-university": "Aparece en el menú CICLOS y en la página Ciclos, con sus ciclos debajo.",
    "edit-university": "El nombre y el color se ven en el menú CICLOS y en la página Ciclos.",
    "new-group": `Un grupo junta varios ciclos bajo un solo nombre en el menú, por ejemplo «Escolar San Marcos» con «Escolar Sabatino» y «Escolar Interdiario».${where ? ` Va dentro de ${where}.` : ""}`,
    "edit-group": "Un grupo junta varios ciclos bajo un solo nombre en el menú.",
    "new-cycle": `Escribe su nombre. Después completas su página: fotos, fechas, horarios y beneficios.${where ? ` Va dentro de ${where}.` : ""}`,
  }[state.mode];
  const nameMax = isUniversity ? 40 : 80;
  const canSave = name.trim().length > 0;

  return (
    <Dialog open onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent className="sm:max-w-md">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!canSave) return;
            onApply({
              name: name.trim(),
              formName: formName.trim(),
              menuFirst,
              color,
              subtitle: subtitle.trim(),
              tag: tag.trim(),
            });
          }}
        >
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>
          <TextField
            label={isUniversity ? "Nombre de la universidad" : isGroup ? "Nombre del grupo" : "Nombre del ciclo"}
            hint={
              isUniversity
                ? "Ejemplo: San Marcos"
                : isGroup
                  ? "Ejemplo: Escolar San Marcos"
                  : "Ejemplo: Semestral San Marcos"
            }
            required
            max={nameMax}
            value={name}
            onChange={setName}
          />
          {isUniversity ? (
            <TextField
              label="Nombre en el formulario del pie de página (opcional)"
              hint="Ejemplo: San Marcos (UNMSM). Vacío: se usa el nombre de arriba."
              max={60}
              value={formName}
              onChange={setFormName}
            />
          ) : null}
          {university && university.items.length > 1 ? (
            <Field
              label="Primero en el menú CICLOS (computadora)"
              hint="Ejemplo: Repaso Intensivo San Marcos. Solo cambia el menú que se abre al pasar el mouse por CICLOS. La página Ciclos y el celular siguen el orden de la lista."
            >
              {(fieldId, hintId) => (
                <select
                  id={fieldId}
                  aria-describedby={hintId}
                  className={cn(inputClass, "h-10")}
                  value={menuFirst}
                  onChange={(e) => setMenuFirst(e.target.value)}
                >
                  <option value="">Ninguno: el mismo orden de la lista</option>
                  {university.items.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name || "Sin nombre"}
                      {item.type === "group" ? " (grupo)" : ""}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          ) : null}
          {isUniversity ? (
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold">Color</legend>
              <div className="flex flex-wrap items-center gap-2">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    aria-label={`Usar el color ${preset}`}
                    aria-pressed={color.toLowerCase() === preset.toLowerCase()}
                    onClick={() => setColor(preset)}
                    className={cn(
                      "focus-visible:ring-ring/50 size-9 rounded-full ring-1 ring-black/10 outline-none focus-visible:ring-3",
                      color.toLowerCase() === preset.toLowerCase() && "ring-foreground ring-offset-background ring-2 ring-offset-2",
                    )}
                    style={{ background: preset }}
                  />
                ))}
                <label className="border-border flex min-h-9 cursor-pointer items-center gap-2 rounded-full border px-3 text-xs font-medium">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value.toUpperCase())}
                    className="size-5 cursor-pointer rounded border-0 bg-transparent p-0"
                  />
                  Otro color
                </label>
              </div>
            </fieldset>
          ) : null}
          {isGroup ? (
            <>
              <TextField
                label="Línea pequeña debajo del nombre (opcional)"
                hint="Ejemplo: Sabatino e Interdiario"
                max={80}
                value={subtitle}
                onChange={setSubtitle}
              />
              <TextField
                label="Etiqueta (opcional)"
                hint="Ejemplo: Nuevo. Vacío: sin etiqueta."
                max={20}
                value={tag}
                onChange={setTag}
              />
            </>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!canSave}>
              {isNew ? title : "Listo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Avisa qué ciclo o grupo sale primero en el menú CICLOS de la computadora. */
function MenuFirstNote({ university }: { university: SiteUniversity }) {
  const first = university.items.find((item) => item.id === university.menuFirst);
  if (!first) return null;
  return (
    <p className="text-muted-foreground text-xs">
      Primero en el menú CICLOS (computadora): {first.name || "sin nombre"}
    </p>
  );
}

/** Elegir a qué universidad o grupo se mueve un ciclo o un grupo. */
function MoveDialog({
  id,
  content,
  onClose,
  onMove,
}: {
  id: string;
  content: SiteContent;
  onClose: () => void;
  onMove: (destination: string) => void;
}) {
  const us = content.universities;
  const location = locate(us, id);
  const node = location
    ? location.group
      ? location.group.cycles[location.index]
      : location.university.items[location.index]
    : undefined;
  const current = location ? (location.group ? `g:${location.group.id}` : `u:${location.university.id}`) : "";
  const options: Array<{ value: string; label: string; disabled: boolean }> = [];
  for (const u of us) {
    options.push({
      value: `u:${u.id}`,
      label: u.name || "Universidad sin nombre",
      disabled: u.items.length >= MAX_ITEMS,
    });
    if (node?.type === "cycle") {
      for (const item of u.items) {
        if (item.type !== "group") continue;
        options.push({
          value: `g:${item.id}`,
          label: `${u.name || "Universidad sin nombre"} › ${item.name || "Grupo sin nombre"}`,
          disabled: item.cycles.length >= MAX_GROUP_CYCLES,
        });
      }
    }
  }
  const choices = options.filter((o) => o.value !== current);
  const [destination, setDestination] = useState(choices.find((o) => !o.disabled)?.value ?? "");
  if (!node) return null;
  const isGroup = node.type === "group";

  return (
    <Dialog open onOpenChange={(open) => (open ? null : onClose())}>
      <DialogContent className="sm:max-w-md">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (destination) onMove(destination);
          }}
        >
          <DialogHeader>
            <DialogTitle>Mover «{node.name || "sin nombre"}»</DialogTitle>
            <DialogDescription>
              {isGroup
                ? "El grupo pasa a otra universidad, con todos sus ciclos. Queda al final de su lista."
                : "El ciclo pasa a otra universidad o a un grupo. Queda al final de su lista. Su página no cambia de dirección."}
            </DialogDescription>
          </DialogHeader>
          {choices.length === 0 ? (
            <p className="text-sm">No hay otra universidad ni grupo a donde moverlo.</p>
          ) : (
            <Field label="Mover a">
              {(fieldId) => (
                <select
                  id={fieldId}
                  className={cn(inputClass, "h-10")}
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                >
                  {choices.map((o) => (
                    <option key={o.value} value={o.value} disabled={o.disabled}>
                      {o.label}
                      {o.disabled ? " (llena)" : ""}
                    </option>
                  ))}
                </select>
              )}
            </Field>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!destination}>
              Mover
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

type DeleteState = { kind: "university" | "group" | "cycle"; id: string; name: string; inside: number };

function DeleteDialog({
  state,
  onClose,
  onConfirm,
}: {
  state: DeleteState;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const noun = { university: "la universidad", group: "el grupo", cycle: "el ciclo" }[state.kind];
  return (
    <AlertDialog open onOpenChange={(open) => (open ? null : onClose())}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            ¿Borrar {noun} «{state.name || "sin nombre"}»?
          </AlertDialogTitle>
          <AlertDialogDescription>
            {state.kind === "cycle"
              ? "Se borra su página. "
              : state.inside > 0
                ? `También se borran sus ${plural(state.inside, "ciclo", "ciclos")}. `
                : ""}
            La web cambia recién cuando pulses «Guardar y publicar», y en el Historial puedes recuperar la
            versión anterior. Si solo quieres que no se vea por un tiempo, usa «Ocultar en la web».
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>
            Borrar
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/* ─────────────────────────────── Horarios ─────────────────────────────── */

function SchedulesEditor({
  schedules,
  onChange,
}: {
  schedules: SiteSchedule[];
  onChange: (schedules: SiteSchedule[]) => void;
}) {
  const patch = (id: string, change: Partial<SiteSchedule>) =>
    onChange(schedules.map((s) => (s.id === id ? { ...s, ...change } : s)));
  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">Horarios</legend>
      <p className="text-muted-foreground text-xs">
        Ejemplo: «Mañana» de «8:00 a.m. a 2:00 p.m.». Si el turno dice Mañana, Tarde o Noche, se pone su
        dibujito (sol, atardecer o luna).
      </p>
      {schedules.length === 0 ? (
        <p className="text-muted-foreground text-sm">Todavía no tiene horarios.</p>
      ) : null}
      <ul className="space-y-3">
        {schedules.map((schedule, i) => (
          <li key={schedule.id} className="grid items-end gap-3 sm:grid-cols-[10rem_1fr_auto]">
            <TextField
              label={`Turno ${i + 1}`}
              required
              max={30}
              value={schedule.label}
              onChange={(label) => patch(schedule.id, { label })}
            />
            <TextField
              label="Hora"
              required
              max={40}
              value={schedule.time}
              onChange={(time) => patch(schedule.id, { time })}
            />
            <RowActions
              label={`horario ${i + 1}`}
              onUp={i > 0 ? () => onChange(moveById(schedules, schedule.id, -1)) : undefined}
              onDown={i < schedules.length - 1 ? () => onChange(moveById(schedules, schedule.id, 1)) : undefined}
              onRemove={() => onChange(schedules.filter((s) => s.id !== schedule.id))}
            />
          </li>
        ))}
      </ul>
      <AddButton
        max={8}
        disabled={schedules.length >= 8}
        onClick={() => onChange([...schedules, { id: newId("horario"), label: "", time: "" }])}
      >
        Agregar horario
      </AddButton>
    </fieldset>
  );
}

function ModalityEditor({
  part,
  number,
  name,
  where,
  modality,
  commonBenefits,
  otherEnabled,
  onChange,
}: {
  part: PagePart;
  number: number;
  name: "presencial" | "virtual";
  where: ReactNode;
  modality: SiteModality;
  commonBenefits: string[];
  otherEnabled: boolean;
  onChange: (patch: Partial<SiteModality>) => void;
}) {
  const sample = commonBenefits.slice(0, 2).join(", ");
  return (
    <PartCard part={part} number={number} where={where}>
      <Toggle
        label={`Este ciclo tiene modalidad ${name}`}
        hint={modality.enabled ? "Se ve su tarjeta en «Modalidades»." : "Apagado: no se muestra su tarjeta."}
        checked={modality.enabled}
        onChange={(enabled) => onChange({ enabled })}
      />
      {!modality.enabled && !otherEnabled ? (
        <p role="alert" className="text-destructive text-sm font-medium">
          El ciclo necesita al menos una modalidad: deja prendida la presencial o la virtual.
        </p>
      ) : null}
      {modality.enabled ? (
        <>
          <TextField
            label="Días de clase"
            hint="Ejemplo: Lunes a Sábado"
            max={80}
            value={modality.days}
            onChange={(days) => onChange({ days })}
          />
          <SchedulesEditor schedules={modality.schedules} onChange={(schedules) => onChange({ schedules })} />
          <LinesField
            label="Beneficios de esta modalidad"
            hint={`Uno por línea. Vacío: se muestran los de «Textos comunes»${sample ? ` (${sample}…)` : ""}.`}
            value={modality.benefits}
            onChange={(benefits) => onChange({ benefits })}
          />
          <MediaField
            label="Foto de precios (opcional)"
            hint="Si tienes una imagen con los precios de esta modalidad, va debajo de los beneficios."
            value={modality.priceImageUrl}
            onChange={(priceImageUrl) => onChange({ priceImageUrl })}
            aspect="aspect-[4/5]"
            fit="contain"
            className="max-w-56"
          />
        </>
      ) : null}
    </PartCard>
  );
}

/* ─────────────────────────────── Página de un ciclo ─────────────────────────────── */

const DETAIL_PARTS: PagePart[] = [
  { id: "ciclo-foto", title: "Foto o video grande" },
  { id: "ciclo-nombre", title: "Nombre y etiqueta" },
  { id: "ciclo-para-quien", title: "¿Para quién es?" },
  { id: "ciclo-fechas", title: "Fechas y duración" },
  { id: "ciclo-costado", title: "Foto del costado" },
  { id: "ciclo-presencial", title: "Modalidad presencial" },
  { id: "ciclo-virtual", title: "Modalidad virtual" },
];

function CycleDetail({
  content,
  update,
  previewBase,
  cycleId,
  onBack,
  onMove,
  onDelete,
  onGoCommon,
}: SectionProps & {
  cycleId: string;
  onBack: () => void;
  onMove: () => void;
  onDelete: () => void;
  onGoCommon: () => void;
}) {
  const us = content.universities;
  const cycle = findCycle(us, cycleId);
  const location = locate(us, cycleId);
  if (!cycle || !location) {
    return (
      <div className="bg-card space-y-3 rounded-2xl border p-6">
        <p>Ese ciclo ya no está.</p>
        <Button type="button" variant="outline" onClick={onBack}>
          <ArrowLeft aria-hidden /> Volver a la lista de ciclos
        </Button>
      </div>
    );
  }
  const set = (fn: (c: SiteCycle) => SiteCycle) =>
    update((d) => ({ ...d, universities: updateCycleIn(d.universities, cycleId, fn) }));
  const patch = (change: Partial<SiteCycle>) => set((c) => ({ ...c, ...change }));
  const setModality = (key: "presencial" | "virtual", change: Partial<SiteModality>) =>
    set((c) => ({ ...c, [key]: { ...c[key], ...change } }));
  const common = content.cycleCommon;
  const [P1, P2, P3, P4, P5, P6, P7] = DETAIL_PARTS;
  const crumbs = [location.university.name || "Universidad sin nombre", location.group?.name].filter(
    Boolean,
  ) as string[];

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Button type="button" variant="outline" onClick={onBack}>
          <ArrowLeft aria-hidden /> Volver a la lista de ciclos
        </Button>
        <nav aria-label="Dónde está este ciclo" className="text-muted-foreground text-sm">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>Ciclos</li>
            {crumbs.map((crumb) => (
              <li key={crumb} className="flex items-center gap-1.5">
                <span aria-hidden>›</span> {crumb}
              </li>
            ))}
            <li className="text-foreground flex items-center gap-1.5 font-semibold" aria-current="page">
              <span aria-hidden className="text-muted-foreground font-normal">
                ›
              </span>{" "}
              {cycle.name || "Ciclo sin nombre"}
            </li>
          </ol>
        </nav>
      </div>

      <PageIntro
        title={`Página del ciclo «${cycle.name || "sin nombre"}»`}
        description={
          cycle.slug
            ? `Su dirección es innovamascorp.com/ciclos/${cycle.slug} y no cambia aunque le cambies el nombre.`
            : "Su dirección en la web se crea al publicar, a partir del nombre."
        }
        href={cycle.slug ? previewLink(previewBase, `/ciclos/${cycle.slug}`) : undefined}
        parts={DETAIL_PARTS}
      />

      <PartCard part={P1} number={1} where="Arriba de todo en la página del ciclo.">
        <MediaField
          label="Foto o video"
          hint="Horizontal, medida ideal 1920 × 850. Un video corto sin sonido también sirve (MP4, hasta 24 MB)."
          value={cycle.bannerUrl}
          onChange={(bannerUrl) => patch({ bannerUrl })}
          aspect="aspect-[1920/850]"
        />
      </PartCard>

      <PartCard
        part={P2}
        number={2}
        where="El título grande de la página, el menú CICLOS y la lista de la página Ciclos."
      >
        <Toggle
          label="Mostrar este ciclo en la web"
          hint={cycle.visible ? "Se ve en el menú y tiene su página." : "Oculto: no sale en el menú y su página no abre."}
          checked={cycle.visible}
          onChange={(visible) => patch({ visible })}
        />
        <TextField
          label="Nombre del ciclo"
          hint="Ejemplo: Semestral San Marcos"
          required
          max={80}
          value={cycle.name}
          onChange={(name) => patch({ name })}
        />
        <Grid>
          <TextField
            label="Línea pequeña sobre el nombre"
            hint="Ejemplo: Ciclo académico"
            max={60}
            value={cycle.subtitle}
            onChange={(subtitle) => patch({ subtitle })}
          />
          <TextField
            label="Etiqueta en el menú (opcional)"
            hint="Ejemplo: Popular o Nuevo. Vacío: sin etiqueta."
            max={20}
            value={cycle.tag}
            onChange={(tag) => patch({ tag })}
          />
        </Grid>
      </PartCard>

      <PartCard part={P3} number={3} where="Debajo del título: el recuadro «¿Para quién es este ciclo?».">
        <TextAreaField
          label="¿Para quién es este ciclo?"
          rows={5}
          max={1500}
          value={cycle.forWho}
          onChange={(forWho) => patch({ forWho })}
        />
        <TextField
          label="Metodología"
          hint="Ejemplo: Teórico - Práctico"
          max={80}
          value={cycle.methodology}
          onChange={(methodology) => patch({ methodology })}
        />
      </PartCard>

      <PartCard
        part={P4}
        number={4}
        where="Los cuadritos de colores Inicio y Fin. El de Modalidad se llena solo."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Inicio"
            hint="Ejemplo: 03 de Agosto"
            max={60}
            value={cycle.startDate}
            onChange={(startDate) => patch({ startDate })}
          />
          <TextField
            label="Fin"
            hint="Ejemplo: 23 de Diciembre"
            max={60}
            value={cycle.endDate}
            onChange={(endDate) => patch({ endDate })}
          />
        </div>
        <p className="text-muted-foreground text-xs">Un cuadrito vacío no se muestra.</p>
      </PartCard>

      <PartCard
        part={P5}
        number={5}
        where={`Al costado de los cuadritos, con el botón «${common.sideTitle || "Horario de clase"}».`}
      >
        <MediaField
          label="Foto o video del costado (opcional)"
          hint="Vertical. Vacío: se usa la foto común de todos los ciclos."
          value={cycle.sideMediaUrl}
          onChange={(sideMediaUrl) => patch({ sideMediaUrl })}
          aspect="aspect-[4/5]"
          className="max-w-56"
        />
      </PartCard>

      <ModalityEditor
        part={P6}
        number={6}
        name="presencial"
        where="En «Modalidades», la tarjeta azul «Presencial»."
        modality={cycle.presencial}
        commonBenefits={common.presencialBenefits}
        otherEnabled={cycle.virtual.enabled}
        onChange={(change) => setModality("presencial", change)}
      />
      <ModalityEditor
        part={P7}
        number={7}
        name="virtual"
        where="En «Modalidades», la tarjeta morada «Virtual»."
        modality={cycle.virtual}
        commonBenefits={common.virtualBenefits}
        otherEnabled={cycle.presencial.enabled}
        onChange={(change) => setModality("virtual", change)}
      />

      <div className="border-border flex flex-col gap-3 rounded-2xl border border-dashed p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-muted-foreground text-sm">
          Lo que es igual en todos los ciclos (beneficios premium, títulos y el botón final) está en los
          textos comunes.
        </p>
        <Button type="button" variant="outline" onClick={onGoCommon}>
          Ir a los textos comunes <ArrowRight aria-hidden />
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" onClick={onMove}>
          <MoveRight aria-hidden /> Mover a otra universidad o grupo
        </Button>
        <Button type="button" variant="destructive" onClick={onDelete}>
          <Trash2 aria-hidden /> Borrar este ciclo
        </Button>
        <Button type="button" variant="ghost" className="sm:ml-auto" onClick={onBack}>
          <ArrowLeft aria-hidden /> Volver a la lista de ciclos
        </Button>
      </div>
    </div>
  );
}

/* ─────────────────────────────── Pestaña Ciclos ─────────────────────────────── */

const LIST_PARTS: PagePart[] = [
  { id: "ciclos-encabezado", title: "Encabezado de «Nuestros Ciclos»" },
  { id: "ciclos-arbol", title: "Universidades y ciclos" },
  { id: "ciclos-costado", title: "Foto del costado (común)" },
  { id: "ciclos-premium", title: "Beneficios premium (común)" },
  { id: "ciclos-modalidades", title: "Modalidades (común)" },
  { id: "ciclos-final", title: "Llamado final (común)" },
];

function scrollToId(id: string, block: ScrollLogicalPosition = "start") {
  requestAnimationFrame(() =>
    document.getElementById(id)?.scrollIntoView({ block, behavior: "auto" }),
  );
}

export function CyclesSection(
  props: SectionProps & { view: CyclesView; setView: (view: CyclesView) => void },
) {
  const { content, update, previewBase, view, setView } = props;
  const us = content.universities;
  const [dialog, setDialog] = useState<NodeDialogState | null>(null);
  const [moving, setMoving] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<DeleteState | null>(null);

  const setUniversities = (fn: (list: Universities) => Universities) =>
    update((d) => ({ ...d, universities: fn(d.universities) }));
  const setCommon = (change: Partial<SiteContent["cycleCommon"]>) =>
    update((d) => ({ ...d, cycleCommon: { ...d.cycleCommon, ...change } }));

  const openCycle = (id: string) => {
    setView({ kind: "cycle", id });
    scrollToId("pagina-web-editor");
  };
  const backToList = (focusId?: string) => {
    setView({ kind: "list" });
    if (focusId) scrollToId(`nodo-${focusId}`, "center");
  };

  const applyDialog = (values: NodeValues) => {
    if (!dialog) return;
    switch (dialog.mode) {
      case "new-university":
        setUniversities((list) => [
          ...list,
          {
            id: newId("universidad"),
            name: values.name,
            formName: values.formName,
            menuFirst: "",
            color: values.color,
            visible: true,
            items: [],
          },
        ]);
        break;
      case "edit-university":
        setUniversities((list) =>
          list.map((u) =>
            u.id === dialog.id
              ? {
                  ...u,
                  name: values.name,
                  formName: values.formName,
                  menuFirst: values.menuFirst,
                  color: values.color,
                }
              : u,
          ),
        );
        break;
      case "new-group": {
        const group: SiteCycleGroup = {
          type: "group",
          id: newId("grupo"),
          name: values.name,
          subtitle: values.subtitle,
          tag: values.tag,
          visible: true,
          cycles: [],
        };
        setUniversities((list) => placeInto(list, group, `u:${dialog.universityId}`));
        break;
      }
      case "edit-group":
        setUniversities((list) =>
          updateGroupIn(list, dialog.id, (g) => ({
            ...g,
            name: values.name,
            subtitle: values.subtitle,
            tag: values.tag,
          })),
        );
        break;
      case "new-cycle": {
        const cycle = blankCycle(values.name);
        setUniversities((list) =>
          placeInto(list, cycle, dialog.groupId ? `g:${dialog.groupId}` : `u:${dialog.universityId}`),
        );
        setDialog(null);
        openCycle(cycle.id);
        return;
      }
    }
    setDialog(null);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    if (deleting.kind === "university") {
      setUniversities((list) => list.filter((u) => u.id !== deleting.id));
    } else {
      setUniversities((list) => takeOut(list, deleting.id).rest);
    }
    if (view.kind === "cycle" && view.id === deleting.id) setView({ kind: "list" });
    setDeleting(null);
  };

  const askDelete = (item: SiteCycleItem) =>
    setDeleting({
      kind: item.type === "cycle" ? "cycle" : "group",
      id: item.id,
      name: item.name,
      inside: item.type === "group" ? item.cycles.length : 0,
    });

  const dialogs = (
    <>
      {dialog ? (
        <NodeDialog
          key={JSON.stringify(dialog)}
          state={dialog}
          content={content}
          onClose={() => setDialog(null)}
          onApply={applyDialog}
        />
      ) : null}
      {moving ? (
        <MoveDialog
          key={moving}
          id={moving}
          content={content}
          onClose={() => setMoving(null)}
          onMove={(destination) => {
            setUniversities((list) => {
              const { rest, node } = takeOut(list, moving);
              return node ? placeInto(rest, node, destination) : list;
            });
            setMoving(null);
          }}
        />
      ) : null}
      {deleting ? (
        <DeleteDialog state={deleting} onClose={() => setDeleting(null)} onConfirm={confirmDelete} />
      ) : null}
    </>
  );

  if (view.kind === "cycle") {
    const cycle = findCycle(us, view.id);
    return (
      <>
        <CycleDetail
          {...props}
          cycleId={view.id}
          onBack={() => backToList(view.id)}
          onMove={() => setMoving(view.id)}
          onDelete={() => cycle && askDelete(cycle)}
          onGoCommon={() => {
            setView({ kind: "list" });
            scrollToId("ciclos-premium");
          }}
        />
        {dialogs}
      </>
    );
  }

  const [P1, P2, P3, P4, P5, P6] = LIST_PARTS;
  const common = content.cycleCommon;

  const cycleRow = (cycle: SiteCycle, index: number, count: number, hiddenByParent: boolean) => (
    <li
      key={cycle.id}
      id={`nodo-${cycle.id}`}
      className={cn(
        "bg-card border-border flex scroll-mt-24 flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border p-3",
        !cycle.visible && "border-dashed",
      )}
    >
      <BookOpen className="text-muted-foreground size-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1 basis-48">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          <span className="truncate">{cycle.name || "Ciclo sin nombre"}</span>
          {cycle.tag ? (
            <span className="bg-brand/10 text-brand rounded-full px-2 py-0.5 text-[0.7rem] font-bold uppercase">
              {cycle.tag}
            </span>
          ) : null}
          <HiddenTag show={!cycle.visible && !hiddenByParent} />
        </p>
        <p className="text-muted-foreground text-xs">
          {[modalityLabel(cycle) || "Sin modalidad", cycle.startDate ? `Inicio: ${cycle.startDate}` : ""]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <Button type="button" variant="outline" onClick={() => openCycle(cycle.id)}>
        <Pencil aria-hidden /> Editar su página
      </Button>
      <NodeMenu
        name={cycle.name || "ciclo sin nombre"}
        visible={cycle.visible}
        onUp={index > 0 ? () => setUniversities((list) => moveWithin(list, cycle.id, -1)) : undefined}
        onDown={index < count - 1 ? () => setUniversities((list) => moveWithin(list, cycle.id, 1)) : undefined}
        onToggleVisible={() =>
          setUniversities((list) => updateCycleIn(list, cycle.id, (c) => ({ ...c, visible: !c.visible })))
        }
        onMove={() => setMoving(cycle.id)}
        moveLabel="Mover a otra universidad o grupo…"
        onDelete={() => askDelete(cycle)}
      />
    </li>
  );

  return (
    <div className="space-y-6">
      <PageIntro
        title="Ciclos"
        description="Las universidades y sus ciclos (el menú CICLOS y la página «Nuestros Ciclos»), y lo que comparten todas las páginas de ciclos."
        href={previewLink(previewBase, "/ciclos")}
        parts={LIST_PARTS}
        partsLabel="En esta pestaña"
      />

      <PartCard part={P1} number={1} where="Arriba de todo en la página Ciclos.">
        <TextField
          label="Título"
          hint="Ejemplo: Nuestros Ciclos"
          max={40}
          value={content.cyclesPage.title}
          onChange={(title) => update((d) => ({ ...d, cyclesPage: { ...d.cyclesPage, title } }))}
        />
        <TextAreaField
          label="Texto debajo del título"
          rows={2}
          max={200}
          value={content.cyclesPage.text}
          onChange={(text) => update((d) => ({ ...d, cyclesPage: { ...d.cyclesPage, text } }))}
        />
      </PartCard>

      <PartCard
        part={P2}
        number={2}
        where="En el menú CICLOS de arriba y en la página Ciclos, en este mismo orden."
      >
        <p className="text-muted-foreground text-sm">
          Universidad › ciclos. Un grupo junta varios ciclos bajo un nombre (por ejemplo «Escolar San Marcos»
          con «Escolar Sabatino» y «Escolar Interdiario»).
        </p>
        {us.length === 0 ? (
          <p className="bg-muted/40 rounded-xl p-4 text-sm">
            Todavía no hay universidades. Agrega la primera para empezar a poner ciclos.
          </p>
        ) : null}
        <ol className="space-y-4">
          {us.map((university, ui) => (
            <li
              key={university.id}
              id={`nodo-${university.id}`}
              className={cn(
                "border-border scroll-mt-24 overflow-hidden rounded-2xl border",
                !university.visible && "border-dashed",
              )}
            >
              <div
                className="bg-card flex flex-wrap items-center gap-x-3 gap-y-2 border-t-4 p-3 sm:p-4"
                style={{ borderTopColor: university.color }}
              >
                <GraduationCap className="size-6 shrink-0" style={{ color: university.color }} aria-hidden />
                <div className="min-w-0 flex-1 basis-40">
                  <h4 className="flex flex-wrap items-center gap-2 text-base font-bold">
                    {university.name || "Universidad sin nombre"}
                    <HiddenTag show={!university.visible} />
                  </h4>
                  <p className="text-muted-foreground text-xs">
                    {plural(
                      university.items.reduce((n, item) => n + cycleCount(item), 0),
                      "ciclo",
                      "ciclos",
                    )}
                  </p>
                  <MenuFirstNote university={university} />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialog({ mode: "edit-university", id: university.id })}
                >
                  <Pencil aria-hidden /> Nombre y color
                </Button>
                <NodeMenu
                  name={university.name || "universidad sin nombre"}
                  visible={university.visible}
                  onUp={ui > 0 ? () => setUniversities((list) => moveById(list, university.id, -1)) : undefined}
                  onDown={
                    ui < us.length - 1 ? () => setUniversities((list) => moveById(list, university.id, 1)) : undefined
                  }
                  onToggleVisible={() =>
                    setUniversities((list) =>
                      list.map((u) => (u.id === university.id ? { ...u, visible: !u.visible } : u)),
                    )
                  }
                  onDelete={() =>
                    setDeleting({
                      kind: "university",
                      id: university.id,
                      name: university.name,
                      inside: university.items.reduce((n, item) => n + cycleCount(item), 0),
                    })
                  }
                />
              </div>

              <div className="bg-muted/30 border-border space-y-3 border-t p-3 sm:p-4">
                {university.items.length === 0 ? (
                  <p className="text-muted-foreground text-sm">Todavía no tiene ciclos.</p>
                ) : (
                  <ol className="space-y-2">
                    {university.items.map((item, index) =>
                      item.type === "cycle" ? (
                        cycleRow(item, index, university.items.length, !university.visible)
                      ) : (
                        <li
                          key={item.id}
                          id={`nodo-${item.id}`}
                          className={cn(
                            "bg-card border-border scroll-mt-24 rounded-xl border",
                            !item.visible && "border-dashed",
                          )}
                        >
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
                            <FolderOpen className="text-muted-foreground size-5 shrink-0" aria-hidden />
                            <div className="min-w-0 flex-1 basis-48">
                              <p className="flex flex-wrap items-center gap-2 font-semibold">
                                {item.name || "Grupo sin nombre"}
                                <span className="text-muted-foreground text-xs font-normal">(grupo)</span>
                                {item.tag ? (
                                  <span className="bg-brand/10 text-brand rounded-full px-2 py-0.5 text-[0.7rem] font-bold uppercase">
                                    {item.tag}
                                  </span>
                                ) : null}
                                <HiddenTag show={!item.visible && university.visible} />
                              </p>
                              <p className="text-muted-foreground text-xs">
                                {[item.subtitle, plural(item.cycles.length, "ciclo", "ciclos")]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            </div>
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setDialog({ mode: "edit-group", id: item.id })}
                            >
                              <Pencil aria-hidden /> Nombre del grupo
                            </Button>
                            <NodeMenu
                              name={item.name || "grupo sin nombre"}
                              visible={item.visible}
                              onUp={
                                index > 0
                                  ? () => setUniversities((list) => moveWithin(list, item.id, -1))
                                  : undefined
                              }
                              onDown={
                                index < university.items.length - 1
                                  ? () => setUniversities((list) => moveWithin(list, item.id, 1))
                                  : undefined
                              }
                              onToggleVisible={() =>
                                setUniversities((list) =>
                                  updateGroupIn(list, item.id, (g) => ({ ...g, visible: !g.visible })),
                                )
                              }
                              onMove={us.length > 1 ? () => setMoving(item.id) : undefined}
                              moveLabel="Mover a otra universidad…"
                              onDelete={() => askDelete(item)}
                            />
                          </div>
                          <div className="border-border space-y-2 border-t p-3 pl-4 sm:pl-10">
                            {item.cycles.length === 0 ? (
                              <p className="text-muted-foreground text-sm">Todavía no tiene ciclos.</p>
                            ) : (
                              <ol className="space-y-2">
                                {item.cycles.map((cycle, ci) =>
                                  cycleRow(cycle, ci, item.cycles.length, !item.visible || !university.visible),
                                )}
                              </ol>
                            )}
                            <Button
                              type="button"
                              variant="ghost"
                              disabled={item.cycles.length >= MAX_GROUP_CYCLES}
                              onClick={() =>
                                setDialog({ mode: "new-cycle", universityId: university.id, groupId: item.id })
                              }
                            >
                              <Plus aria-hidden /> Agregar ciclo a {item.name || "este grupo"}
                            </Button>
                          </div>
                        </li>
                      ),
                    )}
                  </ol>
                )}
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="border-dashed"
                    disabled={university.items.length >= MAX_ITEMS}
                    onClick={() => setDialog({ mode: "new-cycle", universityId: university.id })}
                  >
                    <Plus aria-hidden /> Agregar ciclo a {university.name || "esta universidad"}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={university.items.length >= MAX_ITEMS}
                    onClick={() => setDialog({ mode: "new-group", universityId: university.id })}
                  >
                    <FolderPlus aria-hidden /> Agregar grupo de ciclos
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <AddButton
          max={MAX_UNIVERSITIES}
          disabled={us.length >= MAX_UNIVERSITIES}
          onClick={() => setDialog({ mode: "new-university" })}
        >
          Agregar universidad
        </AddButton>
      </PartCard>

      <div className="pt-2">
        <h3 className="font-heading text-lg font-bold">Textos comunes de las páginas de ciclos</h3>
        <p className="text-muted-foreground text-sm">
          Lo de abajo es igual en la página de cada ciclo. Cambiarlo aquí lo cambia en todos.
        </p>
      </div>

      <PartCard
        part={P3}
        number={3}
        where={`En la página de cada ciclo, al costado de los cuadritos de fechas (si el ciclo no tiene su propia foto).`}
      >
        <MediaField
          label="Foto o video del costado"
          hint="Vertical, medida ideal 800 × 1000."
          value={common.sideMediaUrl}
          onChange={(sideMediaUrl) => setCommon({ sideMediaUrl })}
          aspect="aspect-[4/5]"
          className="max-w-56"
        />
        <Grid>
          <TextField
            label="Texto pequeño del botón sobre la foto"
            hint="Ejemplo: Matrícula 2026"
            max={30}
            value={common.sideLabel}
            onChange={(sideLabel) => setCommon({ sideLabel })}
          />
          <TextField
            label="Texto grande del botón (lleva a Modalidades)"
            hint="Ejemplo: Horario de clase"
            max={30}
            value={common.sideTitle}
            onChange={(sideTitle) => setCommon({ sideTitle })}
          />
        </Grid>
      </PartCard>

      <PartCard part={P4} number={4} where="En la página de cada ciclo: la franja azul con íconos.">
        <Grid>
          <TextField
            label="Título"
            hint="Ejemplo: Beneficios"
            max={30}
            value={common.premiumTitle}
            onChange={(premiumTitle) => setCommon({ premiumTitle })}
          />
          <TextField
            label="Título en color"
            hint="Ejemplo: Premium"
            max={30}
            value={common.premiumHighlight}
            onChange={(premiumHighlight) => setCommon({ premiumHighlight })}
          />
        </Grid>
        <PremiumEditor
          items={common.premium}
          onChange={(premium) => setCommon({ premium })}
        />
      </PartCard>

      <PartCard
        part={P5}
        number={5}
        where="En la página de cada ciclo: las tarjetas «Presencial» y «Virtual» con sus horarios."
      >
        <TextField
          label="Título de la sección"
          hint="Ejemplo: Modalidades"
          max={30}
          value={common.modalitiesTitle}
          onChange={(modalitiesTitle) => setCommon({ modalitiesTitle })}
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <SubCard title="Tarjeta presencial (azul)">
            <TextField
              label="Título"
              hint="Ejemplo: Presencial"
              max={20}
              value={common.presencialTitle}
              onChange={(presencialTitle) => setCommon({ presencialTitle })}
            />
            <TextField
              label="Texto debajo del título"
              hint="Ejemplo: Experiencia completa en campus"
              max={60}
              value={common.presencialSubtitle}
              onChange={(presencialSubtitle) => setCommon({ presencialSubtitle })}
            />
            <TextField
              label="Título de los beneficios"
              hint="Ejemplo: Beneficios Exclusivos"
              max={40}
              value={common.presencialBenefitsTitle}
              onChange={(presencialBenefitsTitle) => setCommon({ presencialBenefitsTitle })}
            />
            <LinesField
              label="Beneficios"
              hint="Uno por línea. Se usan en los ciclos que no tienen los suyos."
              value={common.presencialBenefits}
              onChange={(presencialBenefits) => setCommon({ presencialBenefits })}
            />
          </SubCard>
          <SubCard title="Tarjeta virtual (morada)">
            <TextField
              label="Título"
              hint="Ejemplo: Virtual"
              max={20}
              value={common.virtualTitle}
              onChange={(virtualTitle) => setCommon({ virtualTitle })}
            />
            <TextField
              label="Texto debajo del título"
              hint="Ejemplo: Clases en vivo HD desde casa"
              max={60}
              value={common.virtualSubtitle}
              onChange={(virtualSubtitle) => setCommon({ virtualSubtitle })}
            />
            <TextField
              label="Título de los beneficios"
              hint="Ejemplo: Beneficios Digitales"
              max={40}
              value={common.virtualBenefitsTitle}
              onChange={(virtualBenefitsTitle) => setCommon({ virtualBenefitsTitle })}
            />
            <LinesField
              label="Beneficios"
              hint="Uno por línea. Se usan en los ciclos que no tienen los suyos."
              value={common.virtualBenefits}
              onChange={(virtualBenefits) => setCommon({ virtualBenefits })}
            />
          </SubCard>
        </div>
        <TextField
          label="Botón de cada tarjeta (abre WhatsApp para matricularse)"
          hint="Ejemplo: Matricúlate Ahora"
          max={30}
          value={common.enrollButton}
          onChange={(enrollButton) => setCommon({ enrollButton })}
        />
      </PartCard>

      <PartCard part={P6} number={6} where="Al final de la página de cada ciclo.">
        <TextField
          label="Pregunta"
          hint="Ejemplo: ¿Estás listo para alcanzar tu vacante?"
          max={80}
          value={common.ctaTitle}
          onChange={(ctaTitle) => setCommon({ ctaTitle })}
        />
        <TextField
          label="Texto del botón (abre WhatsApp para matricularse)"
          hint="Ejemplo: Solicitar Matrícula"
          max={30}
          value={common.ctaButton}
          onChange={(ctaButton) => setCommon({ ctaButton })}
        />
      </PartCard>

      {dialogs}
    </div>
  );
}

/** Tarjetas de beneficios premium (ícono, título y texto). */
function PremiumEditor({
  items,
  onChange,
}: {
  items: SiteIconCard[];
  onChange: (items: SiteIconCard[]) => void;
}) {
  const patch = (id: string, change: Partial<SiteIconCard>) =>
    onChange(items.map((item) => (item.id === id ? { ...item, ...change } : item)));
  return (
    <div className="space-y-3">
      <div className="grid gap-3 lg:grid-cols-2">
        {items.map((card, i) => (
          <SubCard
            key={card.id}
            title={`Beneficio ${i + 1}`}
            actions={
              <RowActions
                label={`beneficio ${i + 1}`}
                onUp={i > 0 ? () => onChange(moveById(items, card.id, -1)) : undefined}
                onDown={i < items.length - 1 ? () => onChange(moveById(items, card.id, 1)) : undefined}
                onRemove={() => onChange(items.filter((item) => item.id !== card.id))}
              />
            }
          >
            <IconPicker value={card.icon} onChange={(icon) => patch(card.id, { icon })} />
            <TextField
              label="Título"
              required
              max={60}
              value={card.title}
              onChange={(title) => patch(card.id, { title })}
            />
            <TextAreaField
              label="Texto"
              rows={2}
              max={300}
              value={card.text}
              onChange={(text) => patch(card.id, { text })}
            />
          </SubCard>
        ))}
      </div>
      <AddButton
        max={16}
        disabled={items.length >= 16}
        onClick={() => onChange([...items, { id: newId("premium"), icon: "star", title: "", text: "" }])}
      >
        Agregar beneficio
      </AddButton>
    </div>
  );
}
