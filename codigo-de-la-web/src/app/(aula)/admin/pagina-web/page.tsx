import { notFound } from "next/navigation";
import { requireSection } from "@/lib/auth/guards";
import { SITE_EDITOR_ENABLED } from "@/lib/site/feature";
import { PageHeader } from "@/components/aula/ui";
import { listSiteRevisions, readSiteContent } from "@/lib/site/repository";
import { SITE_BASE_PATH } from "@/lib/site/hosts";
import { SiteEditor } from "@/components/aula/site-editor/site-editor";

export const dynamic = "force-dynamic";

export default async function AdminPaginaWebPage() {
  await requireSection("ADMIN");
  if (!SITE_EDITOR_ENABLED) notFound();
  const [stored, revisions] = await Promise.all([
    readSiteContent(),
    listSiteRevisions(),
  ]);

  return (
    <>
      <PageHeader
        title="Página web"
        description="Cambia lo que se ve en innovamascorp.com: elige la página, cambia lo que necesites y pulsa «Guardar y publicar»."
      />
      <SiteEditor
        initialContent={stored.content}
        initialVersion={stored.version}
        initialRevisions={revisions.map((r) => ({
          ...r,
          createdAt: r.createdAt.toISOString(),
        }))}
        previewHref={SITE_BASE_PATH}
      />
    </>
  );
}
