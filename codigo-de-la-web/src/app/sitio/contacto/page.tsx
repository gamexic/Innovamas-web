import type { Metadata } from "next";
import { Building2, MapPin, Phone } from "lucide-react";
import { getPublishedSiteContent } from "@/lib/site/repository";
import {
  cycleFormLabel,
  cycleOptions,
  findCycle,
  mapsEmbedUrl,
  splitAddress,
  telLink,
} from "@/lib/site/view";
import { PageHero } from "@/components/sitio/page-hero";
import { ContactForm } from "@/components/sitio/contact-form";
import { ZipClock } from "@/components/sitio/zip-icons";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedSiteContent();
  return {
    title: content.contactPage.title || "Contáctanos",
    description: content.contactPage.text || undefined,
    alternates: { canonical: "/contacto" },
  };
}

/** En el zip estas tarjetas ya aparecen quietas: solo llevan estas clases. */
const STILL = "transition-all ease-out opacity-100 translate-y-0 translate-x-0";

export default async function SitioContacto({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const content = await getPublishedSiteContent();
  // Los botones de matrícula traen el ciclo (?ciclo=semianual-san-marcos) para
  // que «Ciclo de Interés» ya venga elegido.
  const { ciclo } = await searchParams;
  const slug = (Array.isArray(ciclo) ? ciclo[0] : ciclo)?.trim();
  const chosen = slug ? findCycle(content, slug) : undefined;
  const defaultCycle = chosen ? cycleFormLabel(chosen.cycle.name, chosen.university.name) : undefined;
  const { contact, contactPage: page } = content;
  const [street, district] = splitAddress(contact.address);
  const tel = telLink(contact.phone);

  return (
    <div className="min-h-screen bg-slate-50 pb-20 text-slate-800">
      <PageHero title={page.title || "Contáctanos"} text={page.text} />

      <div className="container mx-auto px-4 py-12">
        <div className="relative z-20 mx-auto -mt-8 flex max-w-6xl flex-col gap-8 lg:flex-row">
          {/* Datos de la sede y mapa */}
          <div className="w-full space-y-8 lg:w-2/5">
            <div className={STILL} style={{ transitionDuration: "700ms", transitionDelay: "0ms" }}>
              <div className="overflow-hidden rounded-[2rem] border border-gray-100 bg-white shadow-xl">
                <div className="relative overflow-hidden bg-web-navy p-8">
                  <div aria-hidden className="absolute top-0 right-0 -mt-10 -mr-10 h-32 w-32 rounded-full bg-web-cyan/20 blur-3xl"></div>
                  <div className="relative z-10">
                    <h2 className="flex items-center gap-2 font-web-display text-xl font-black tracking-widest text-white uppercase">
                      <Building2 size={20} className="text-web-cyan" aria-hidden /> {page.cardTitle || "Sede Central"}
                    </h2>
                    {page.cardSubtitle ? (
                      <p className="mt-1 text-sm font-medium text-blue-200">{page.cardSubtitle}</p>
                    ) : null}
                  </div>
                </div>
                <div className="space-y-8 p-8">
                  {contact.address ? (
                    <div className="group flex items-start gap-5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-web-2xl bg-gradient-to-br from-web-blue to-web-cyan text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <MapPin size={24} aria-hidden />
                      </div>
                      <div>
                        <span className="mb-1 block text-xs font-bold tracking-wider text-slate-400 uppercase">Visítanos</span>
                        <p className="text-lg leading-tight font-bold text-slate-800">{street}</p>
                        {district ? <p className="font-medium text-slate-600">{district}</p> : null}
                      </div>
                    </div>
                  ) : null}
                  {contact.phone ? (
                    <div className="group flex items-start gap-5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-web-2xl bg-gradient-to-br from-web-magenta to-pink-600 text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <Phone size={24} aria-hidden />
                      </div>
                      <div>
                        <span className="mb-1 block text-xs font-bold tracking-wider text-slate-400 uppercase">Llámanos</span>
                        <p className="text-lg leading-tight font-bold text-slate-800">
                          {tel ? <a href={tel}>+51 {contact.phone.replace(/^\+?51\s*/, "")}</a> : contact.phone}
                        </p>
                        {page.phoneNote ? <p className="text-sm text-slate-600">{page.phoneNote}</p> : null}
                      </div>
                    </div>
                  ) : null}
                  {contact.hoursDays || contact.hoursTime ? (
                    <div className="group flex items-start gap-5">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-web-2xl bg-gradient-to-br from-web-yellow to-orange-500 text-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                        <ZipClock size={24} aria-hidden />
                      </div>
                      <div>
                        <span className="mb-1 block text-xs font-bold tracking-wider text-slate-400 uppercase">
                          Horario de Atención
                        </span>
                        <p className="text-lg leading-tight font-bold text-slate-800">{contact.hoursDays}</p>
                        <p className="font-medium text-slate-600">{contact.hoursTime}</p>
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            {contact.address ? (
              <div className={STILL} style={{ transitionDuration: "700ms", transitionDelay: "200ms" }}>
                <div className="rounded-[2rem] border border-gray-100 bg-white p-3 shadow-lg">
                  <div className="relative h-64 w-full overflow-hidden rounded-[1.5rem] border border-gray-200 bg-slate-200">
                    <iframe
                      width="100%"
                      height="100%"
                      src={mapsEmbedUrl(contact.address)}
                      title="Mapa Sede"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-full w-full border-0 opacity-90 transition-opacity duration-500 hover:opacity-100"
                    ></iframe>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* Formulario */}
          <div className="w-full lg:w-3/5">
            <div className={STILL} style={{ transitionDuration: "700ms", transitionDelay: "100ms" }}>
              {contact.whatsapp ? (
                <ContactForm
                  variant="page"
                  whatsapp={contact.whatsapp}
                  cycleGroups={cycleOptions(content)}
                  buttonLabel={page.formButton}
                  title={page.formTitle || "Envíanos un mensaje"}
                  defaultCycle={defaultCycle}
                />
              ) : (
                <div className="relative overflow-hidden rounded-[2.5rem] border border-gray-100 bg-white p-8 shadow-xl md:p-12">
                  <div aria-hidden className="absolute top-0 left-0 h-2 w-full bg-gradient-to-r from-web-blue to-web-cyan"></div>
                  <h2 className="mb-8 font-web-display text-3xl font-black text-slate-800">
                    {page.formTitle || "Envíanos un mensaje"}
                  </h2>
                  <p className="text-lg text-slate-600">
                    Llámanos{contact.phone ? ` al ${contact.phone}` : ""} y te ayudamos con tu matrícula.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
