import type { Metadata } from "next";
import { ExternalLink, Globe, MapPin, Phone } from "lucide-react";
import { getPublishedSiteContent } from "@/lib/site/repository";
import { mapsEmbedUrl, mapsLink, telLink } from "@/lib/site/view";
import { SiteMedia } from "@/components/sitio/site-media";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedSiteContent();
  return {
    title: content.campusesPage.title || "Nuestras Sedes",
    description: content.campusesPage.text || undefined,
    alternates: { canonical: "/sedes" },
  };
}

export default async function SitioSedes() {
  const { campusesPage, campuses } = await getPublishedSiteContent();
  const visible = campuses.filter((c) => c.visible);

  return (
    <div className="bg-gray-50">
      <section className="bg-gradient-to-r from-blue-500 to-teal-400 px-4 pt-20 pb-32 text-center text-white">
        <div className="container mx-auto max-w-4xl">
          <h1 className="mb-6 text-5xl font-extrabold tracking-tight italic drop-shadow-md md:text-7xl">
            {campusesPage.title || "Nuestras Sedes"}
          </h1>
          {campusesPage.text ? (
            <p className="mx-auto mb-8 max-w-2xl text-lg font-medium opacity-90 md:text-xl">{campusesPage.text}</p>
          ) : null}
          {campusesPage.chipPresencial || campusesPage.chipVirtual ? (
            <div className="flex flex-col items-center justify-center gap-4 text-sm font-semibold md:flex-row md:gap-6 md:text-base">
              {campusesPage.chipPresencial ? (
                <div className="flex items-center gap-2">
                  <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-red-400" />
                  {campusesPage.chipPresencial}
                </div>
              ) : null}
              {campusesPage.chipPresencial && campusesPage.chipVirtual ? (
                <div aria-hidden className="hidden h-6 w-px bg-white/50 md:block" />
              ) : null}
              {campusesPage.chipVirtual ? (
                <div className="flex items-center gap-2">
                  <span aria-hidden className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                  {campusesPage.chipVirtual}
                </div>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>

      <section className="relative z-10 container mx-auto -mt-16 mb-20 space-y-8 px-4">
        {visible.length === 0 ? (
          <p className="rounded-web-3xl bg-white p-8 text-center text-lg font-semibold text-slate-600 shadow-xl">
            Pronto publicaremos nuestras sedes.
          </p>
        ) : null}
        {visible.map((campus) => {
          const query = campus.mapQuery || campus.address;
          const tel = telLink(campus.phone);
          return (
            <article
              key={campus.id}
              className="flex flex-col overflow-hidden rounded-web-3xl border border-gray-100 bg-white shadow-xl lg:flex-row"
            >
              <div className="relative h-64 lg:h-auto lg:w-1/3">
                {campus.mediaUrl ? (
                  <SiteMedia src={campus.mediaUrl} alt={`Sede ${campus.name}`} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-blue-100 to-teal-100" />
                )}
                {campus.badge ? (
                  <div className="absolute top-4 left-4 rounded-full bg-teal-400 px-3 py-1 text-xs font-bold tracking-wide text-white uppercase">
                    {campus.badge}
                  </div>
                ) : null}
              </div>

              <div className="flex flex-col justify-center p-8 md:p-12 lg:w-1/3">
                <h2 className="mb-8 text-3xl font-black text-slate-800 md:text-4xl">{campus.name}</h2>
                <div className="space-y-6">
                  <div className="flex items-start gap-4 text-slate-600">
                    <MapPin className="mt-0.5 h-6 w-6 shrink-0 text-red-500" aria-hidden />
                    <span className="text-lg">{campus.address}</span>
                  </div>
                  {campus.phone ? (
                    <div className="flex items-center gap-4 font-bold text-slate-800">
                      <Phone className="h-6 w-6 shrink-0 text-teal-500" aria-hidden />
                      {tel ? (
                        <a href={tel} className="text-lg">
                          {campus.phone}
                        </a>
                      ) : (
                        <span className="text-lg">{campus.phone}</span>
                      )}
                    </div>
                  ) : null}
                  {campus.web ? (
                    <div className="flex items-center gap-4 text-slate-500">
                      <Globe className="h-6 w-6 shrink-0" aria-hidden />
                      <span className="text-lg break-all">{campus.web}</span>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="relative h-64 bg-gray-200 lg:h-auto lg:w-1/3">
                <iframe
                  src={mapsEmbedUrl(query)}
                  title={`Mapa de la sede ${campus.name}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 h-full w-full border-0"
                />
                <a
                  href={mapsLink(query)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute right-6 bottom-6 z-10 flex items-center gap-2 rounded-web-lg bg-blue-600 px-4 py-2 font-bold text-white shadow-lg transition-colors hover:bg-blue-700"
                >
                  <ExternalLink size={18} aria-hidden />
                  Ver en Maps
                </a>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
