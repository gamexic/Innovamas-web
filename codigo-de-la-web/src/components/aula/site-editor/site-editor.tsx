"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  History,
  Home,
  LayoutTemplate,
  Loader2,
  MapPin,
  MessageCircle,
  PlayCircle,
  RotateCcw,
  Users,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { cn } from "@/lib/utils";
import { parseSiteContent, type SiteContent } from "@/lib/site/schema";
import { loadSiteRevisionAction, saveSiteContentAction } from "@/actions/site.actions";
import {
  AboutSection,
  CampusesSection,
  ContactSection,
  GlobalSection,
  HomeSection,
  ResourcesSection,
} from "./sections";
import { CyclesSection } from "./cycles-editor";
import { PartCard } from "./fields";
import type { CyclesView, TabKey, Update } from "./types";

export interface EditorRevision {
  id: string;
  version: number;
  summary: string | null;
  createdAt: string;
  createdByName: string | null;
  /** false: versión de la web anterior, que ya no se puede abrir. */
  openable: boolean;
}

const TABS: { key: TabKey; label: string; icon: LucideIcon; hint: string }[] = [
  { key: "home", label: "Inicio", icon: Home, hint: "Fotos grandes, avisos, números e historias" },
  { key: "cycles", label: "Ciclos", icon: BookOpen, hint: "Universidades, ciclos y sus páginas" },
  { key: "about", label: "Nosotros", icon: Users, hint: "Historia, misión, visión y beneficios" },
  { key: "campuses", label: "Sedes", icon: MapPin, hint: "Fotos, direcciones y mapas" },
  { key: "resources", label: "Recursos", icon: PlayCircle, hint: "Clases gratis en video" },
  { key: "contact", label: "Contacto", icon: MessageCircle, hint: "Sede central y formulario" },
  { key: "global", label: "Todas las páginas", icon: LayoutTemplate, hint: "Logo, menú, pie, WhatsApp y redes" },
  { key: "history", label: "Historial", icon: History, hint: "Volver a una versión anterior" },
];

/** A qué pestaña pertenece cada parte del documento. */
const KEY_TAB: Record<keyof SiteContent, TabKey | null> = {
  schemaVersion: null,
  contact: "global",
  social: "global",
  header: "global",
  floating: "global",
  footer: "global",
  seo: "global",
  home: "home",
  cyclesPage: "cycles",
  universities: "cycles",
  cycleCommon: "cycles",
  about: "about",
  campusesPage: "campuses",
  campuses: "campuses",
  resources: "resources",
  contactPage: "contact",
};

const CONTENT_KEYS = Object.keys(KEY_TAB) as Array<keyof SiteContent>;

const dateFormat = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Lima",
});

function formatDate(iso: string) {
  try {
    return dateFormat.format(new Date(iso));
  } catch {
    return iso;
  }
}

function toEditorRevisions(
  list: {
    id: string;
    version: number;
    summary: string | null;
    createdAt: Date | string;
    createdByName: string | null;
    openable: boolean;
  }[],
): EditorRevision[] {
  return list.map((r) => ({
    ...r,
    createdAt: typeof r.createdAt === "string" ? r.createdAt : r.createdAt.toISOString(),
  }));
}

/** Una cadena por parte del documento, para ver qué pestañas cambiaron. */
function snapshot(content: SiteContent): Record<string, string> {
  return Object.fromEntries(CONTENT_KEYS.map((key) => [key, JSON.stringify(content[key])]));
}

function tabLabel(key: TabKey) {
  return TABS.find((t) => t.key === key)?.label ?? "";
}

function joinLabels(labels: string[]) {
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} y ${labels[labels.length - 1]}`;
}

/** Del lugar del problema («universities.0.items.2.cycles.1.name») al ciclo que hay que abrir. */
function cycleIdFromPath(content: SiteContent, path: string): string | null {
  const parts = path.split(".");
  if (parts[0] !== "universities" || parts[2] !== "items") return null;
  const item = content.universities[Number(parts[1])]?.items[Number(parts[3])];
  if (!item) return null;
  if (item.type === "cycle") return parts.length > 5 ? item.id : null;
  if (parts[4] === "cycles") return item.cycles[Number(parts[5])]?.id ?? null;
  return null;
}

export function SiteEditor({
  initialContent,
  initialVersion,
  initialRevisions,
  previewHref,
}: {
  initialContent: SiteContent;
  initialVersion: number;
  initialRevisions: EditorRevision[];
  previewHref: string;
}) {
  const router = useRouter();
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [baseline, setBaseline] = useState(() => JSON.stringify(initialContent));
  const [version, setVersion] = useState(initialVersion);
  const [revisions, setRevisions] = useState(initialRevisions);
  const [tab, setTab] = useState<TabKey>("home");
  const [cyclesView, setCyclesView] = useState<CyclesView>({ kind: "list" });
  const [error, setError] = useState<string | null>(null);
  const [loadedFrom, setLoadedFrom] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const [loadingRevision, setLoadingRevision] = useState<string | null>(null);
  /** Cambia al descartar o cargar otra versión: vuelve a montar los campos. */
  const [resetKey, setResetKey] = useState(0);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const serialized = useMemo(() => JSON.stringify(content), [content]);
  const dirty = serialized !== baseline;
  const baselineParts = useMemo(() => snapshot(JSON.parse(baseline) as SiteContent), [baseline]);
  const changedTabs = useMemo(() => {
    if (!dirty) return [] as TabKey[];
    const now = snapshot(content);
    const tabs = new Set<TabKey>();
    for (const key of CONTENT_KEYS) {
      const owner = KEY_TAB[key];
      if (owner && now[key] !== baselineParts[key]) tabs.add(owner);
    }
    return TABS.map((t) => t.key).filter((key) => tabs.has(key));
  }, [content, baselineParts, dirty]);

  const update: Update = useCallback((fn) => {
    setContent((current) => fn(current));
    setError(null);
  }, []);

  // Aviso si se intenta salir con cambios sin publicar.
  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    // Los enlaces del menú del aula cambian de página sin recargar, así que
    // el aviso del navegador no salta: se pregunta aquí, en la misma página.
    const onLinkClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.target === "_blank" || link.hasAttribute("download")) return;
      if (link.origin !== window.location.origin) return;
      if (link.pathname === window.location.pathname) return;
      event.preventDefault();
      event.stopPropagation();
      setLeaveTo(link.pathname + link.search + link.hash);
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onLinkClick, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onLinkClick, true);
    };
  }, [dirty]);

  const goTo = useCallback((key: TabKey, partId?: string) => {
    setTab(key);
    if (key === "cycles") setCyclesView({ kind: "list" });
    requestAnimationFrame(() => {
      const target = (partId && document.getElementById(partId)) || topRef.current;
      target?.scrollIntoView({ block: "start" });
    });
  }, []);

  const publish = () => {
    setError(null);
    // Primero se revisa aquí mismo, para llevarte directo a lo que falta.
    const check = parseSiteContent(content);
    if (!check.ok) {
      setError(check.error);
      const first = (check.path ?? "").split(".")[0] as keyof SiteContent;
      const target = (first && KEY_TAB[first]) || "cycles";
      const cycleId = check.path ? cycleIdFromPath(content, check.path) : null;
      setTab(target);
      setCyclesView(cycleId ? { kind: "cycle", id: cycleId } : { kind: "list" });
      requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start" }));
      toast.error("Falta corregir algo antes de publicar", { description: check.error });
      return;
    }
    startSaving(async () => {
      const summary = loadedFrom
        ? `Se volvió a la versión del ${loadedFrom}`
        : `Cambios en ${joinLabels(changedTabs.map(tabLabel)) || "la página web"}`;
      const result = await saveSiteContentAction({
        content: serialized,
        baseVersion: version,
        summary,
      });
      if (!result.ok) {
        setError(result.error);
        toast.error(result.conflict ? "Alguien más guardó antes" : "No se publicó", {
          description: result.error,
        });
        return;
      }
      setVersion(result.version);
      setContent(JSON.parse(result.content) as SiteContent);
      setBaseline(result.content);
      setRevisions(toEditorRevisions(result.revisions));
      setLoadedFrom(null);
      toast.success("¡Listo! La página web ya muestra los cambios.");
    });
  };

  const discard = () => {
    setContent(JSON.parse(baseline) as SiteContent);
    setError(null);
    setLoadedFrom(null);
    setResetKey((k) => k + 1);
    toast("Se descartaron los cambios sin publicar.");
  };

  const loadRevision = async (revision: EditorRevision) => {
    setLoadingRevision(revision.id);
    const result = await loadSiteRevisionAction(revision.id);
    setLoadingRevision(null);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    setContent(JSON.parse(result.content) as SiteContent);
    setLoadedFrom(formatDate(revision.createdAt));
    setError(null);
    setResetKey((k) => k + 1);
    toast.success("Versión cargada en el editor", {
      description: "Revísala y pulsa «Guardar y publicar» para que vuelva a la web.",
    });
    goTo("home");
  };

  const sectionProps = { content, update, previewBase: previewHref, goTo };

  return (
    <div id="pagina-web-editor" ref={topRef} className="scroll-mt-20 pb-32">
      {loadedFrom ? (
        <div className="mb-5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950" role="status">
          Estás viendo la versión del <span className="font-semibold">{loadedFrom}</span>. Todavía no
          está en la web: pulsa «Guardar y publicar» para volver a ella, o «Descartar cambios» para
          seguir con la actual.
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
        {/* Páginas: fila deslizable en celular, columna fija en computadora */}
        <nav aria-label="Páginas de la web" className="min-w-0 lg:sticky lg:top-20 lg:self-start">
          <p className="text-muted-foreground mb-2 hidden text-xs font-semibold lg:block">
            Elige qué página quieres cambiar
          </p>
          <ul className="web-no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
            {TABS.map((t) => {
              const Icon = t.icon;
              const current = t.key === tab;
              const changed = changedTabs.includes(t.key);
              return (
                <li key={t.key} className={cn("shrink-0", t.key === "global" && "lg:mt-3", t.key === "history" && "lg:mt-3")}>
                  <button
                    type="button"
                    onClick={() => goTo(t.key)}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 w-full items-center gap-2.5 rounded-full border px-3.5 text-left text-sm font-medium whitespace-nowrap transition-colors lg:rounded-lg lg:border-transparent lg:py-2 lg:whitespace-normal",
                      current
                        ? "border-brand bg-brand text-white lg:bg-brand/10 lg:text-brand lg:border-transparent"
                        : "border-border bg-background hover:bg-muted",
                    )}
                  >
                    <Icon className="size-4 shrink-0" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block">{t.label}</span>
                      <span
                        className={cn(
                          "hidden text-xs font-normal lg:block",
                          current ? "text-brand/80" : "text-muted-foreground",
                        )}
                      >
                        {t.hint}
                      </span>
                    </span>
                    {changed ? (
                      <span className="size-2.5 shrink-0 rounded-full bg-amber-500" aria-label="Con cambios sin publicar" />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        <div key={resetKey} className="min-w-0">
          {tab === "home" ? <HomeSection {...sectionProps} /> : null}
          {tab === "cycles" ? (
            <CyclesSection {...sectionProps} view={cyclesView} setView={setCyclesView} />
          ) : null}
          {tab === "about" ? <AboutSection {...sectionProps} /> : null}
          {tab === "campuses" ? <CampusesSection {...sectionProps} /> : null}
          {tab === "resources" ? <ResourcesSection {...sectionProps} /> : null}
          {tab === "contact" ? <ContactSection {...sectionProps} /> : null}
          {tab === "global" ? <GlobalSection {...sectionProps} /> : null}
          {tab === "history" ? (
            <div className="space-y-6">
              <div>
                <h2 className="font-heading text-xl font-bold">Historial</h2>
                <p className="text-muted-foreground text-sm">
                  Cada vez que alguien pulsa «Guardar y publicar» se guarda una copia. Se conservan las
                  últimas 30.
                </p>
              </div>
              <PartCard part={{ id: "historial-versiones", title: "Versiones publicadas" }}>
                {revisions.length === 0 ? (
                  <p className="text-muted-foreground text-sm">
                    Todavía no se ha publicado ningún cambio. La web muestra el contenido original.
                  </p>
                ) : (
                  <ol className="divide-border divide-y">
                    {revisions.map((r, index) => (
                      <li key={r.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <p className="font-medium">
                            {formatDate(r.createdAt)}
                            {index === 0 && r.openable ? (
                              <span className="ml-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                                En la web ahora
                              </span>
                            ) : null}
                          </p>
                          <p className="text-muted-foreground text-sm">
                            {r.summary ?? "Cambios en la página web"}
                            {r.createdByName ? ` · ${r.createdByName}` : ""}
                          </p>
                        </div>
                        {!r.openable ? (
                          <p className="text-muted-foreground text-sm sm:max-w-56 sm:text-right">
                            Es de la web anterior: ya no se puede abrir.
                          </p>
                        ) : index > 0 ? (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => loadRevision(r)}
                            disabled={loadingRevision !== null}
                          >
                            {loadingRevision === r.id ? (
                              <Loader2 className="animate-spin" aria-hidden />
                            ) : (
                              <RotateCcw aria-hidden />
                            )}
                            Volver a esta versión
                          </Button>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                )}
              </PartCard>
            </div>
          ) : null}
        </div>
      </div>

      {/* Barra para publicar: aparece solo cuando hay cambios */}
      <div
        className={cn(
          "bg-background/95 fixed inset-x-0 bottom-0 z-40 border-t px-4 py-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur transition-transform duration-200 motion-reduce:transition-none",
          dirty || error ? "visible translate-y-0" : "pointer-events-none invisible translate-y-full",
        )}
        aria-hidden={!(dirty || error)}
        inert={!(dirty || error)}
      >
        <div className="mx-auto flex max-w-5xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p
            className={cn("text-sm", error ? "text-destructive font-medium" : "text-muted-foreground")}
            role={error ? "alert" : "status"}
          >
            {error ??
              `Tienes cambios sin publicar${
                changedTabs.length ? ` en ${joinLabels(changedTabs.map(tabLabel))}` : ""
              }. La web todavía muestra lo anterior.`}
          </p>
          <div className="flex gap-2">
            <ConfirmDialog
              trigger={
                <Button type="button" variant="outline" className="min-h-11 flex-1 sm:flex-none" disabled={saving || !dirty}>
                  Descartar cambios
                </Button>
              }
              title="¿Descartar los cambios sin publicar?"
              description="El editor vuelve a lo que hoy se ve en la web. Lo que cambiaste y no publicaste se pierde."
              confirmText="Descartar cambios"
              cancelText="Seguir editando"
              destructive
              onConfirm={discard}
            />
            <Button
              type="button"
              onClick={publish}
              disabled={saving || !dirty}
              className="min-h-11 flex-1 px-5 sm:flex-none"
            >
              {saving ? <Loader2 className="animate-spin" aria-hidden /> : null}
              {saving ? "Publicando…" : "Guardar y publicar"}
            </Button>
          </div>
        </div>
      </div>

      <AlertDialog open={leaveTo !== null} onOpenChange={(open) => (open ? null : setLeaveTo(null))}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Tienes cambios sin publicar</AlertDialogTitle>
            <AlertDialogDescription>
              Si sales ahora, se pierden. Para guardarlos, quédate y pulsa «Guardar y publicar».
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Seguir editando</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                const target = leaveTo;
                setLeaveTo(null);
                if (target) {
                  // Sin cambios pendientes el aviso del navegador no se cruza.
                  setBaseline(serialized);
                  router.push(target);
                }
              }}
            >
              Salir sin publicar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
