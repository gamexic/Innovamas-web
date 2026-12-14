import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { getPublishedSiteContent } from "@/lib/site/repository";
import { getSiteBase } from "@/lib/site/request";
import { isVideoUrl } from "@/lib/site/schema";
import {
  AULA_URL,
  PUBLIC_SITE_URL,
  cycleMenu,
  cycleOptions,
  resolveLink,
  telLink,
  whatsappLink,
} from "@/lib/site/view";
import { SiteHeader } from "@/components/sitio/site-header";
import { SiteFooter } from "@/components/sitio/site-footer";
import { FloatingContact } from "@/components/sitio/floating-contact";
import { LegacyHashRedirect } from "@/components/sitio/legacy-hash-redirect";

// Cursiva de verdad para los textos inclinados (título de Sedes, tarjetas
// Presencial y Virtual, testimonios, «¡Te esperamos!»), como en la captura de
// la web anterior. La Inter derecha ya la carga el aula (src/app/layout.tsx).
const interItalic = Inter({
  subsets: ["latin"],
  style: "italic",
  variable: "--font-web-inter-italic",
  display: "swap",
});

// El contenido cambia desde el aula: se arma en cada visita (con caché corta).
export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getPublishedSiteContent();
  const base = await getSiteBase();
  const title = content.seo.title || "Innovamas | Academia preuniversitaria";
  const shareImage = content.home.slides.find(
    (s) => s.visible && s.mediaUrl && !isVideoUrl(s.mediaUrl),
  );
  return {
    metadataBase: new URL(PUBLIC_SITE_URL),
    title: { default: title, template: "%s | Innovamas" },
    description: content.seo.description,
    applicationName: "Innovamas",
    openGraph: {
      siteName: "Innovamas",
      locale: "es_PE",
      type: "website",
      title,
      description: content.seo.description,
      images: shareImage ? [{ url: shareImage.mediaUrl, alt: shareImage.alt || title }] : [],
    },
    // La vista previa dentro del aula no debe aparecer en Google.
    robots: base ? { index: false, follow: false } : undefined,
  };
}

export default async function SitioLayout({ children }: { children: React.ReactNode }) {
  const [content, base] = await Promise.all([getPublishedSiteContent(), getSiteBase()]);
  const { contact, social, header, floating } = content;
  const telHref = telLink(contact.phone);
  const whatsappHref = whatsappLink(contact.whatsapp, contact.whatsappMessage);

  const organization = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Academia Innovamas",
    url: PUBLIC_SITE_URL,
    logo: header.logoUrl || undefined,
    telephone: contact.whatsapp ? `+${contact.whatsapp.replace(/\D/g, "")}` : undefined,
    email: contact.email || undefined,
    address: contact.address
      ? {
          "@type": "PostalAddress",
          streetAddress: contact.address,
          addressLocality: "Lima",
          addressCountry: "PE",
        }
      : undefined,
    sameAs: [social.facebook, social.instagram, social.tiktok].filter(Boolean),
  };

  return (
    <div
      className={`${interItalic.variable} web-root flex min-h-dvh flex-col bg-white font-web-sans text-black subpixel-antialiased`}
    >
      <a
        href="#contenido"
        className="sr-only z-[60] rounded-web-lg bg-white px-4 py-2 font-bold text-web-navy shadow-lg focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Saltar al contenido
      </a>
      {base ? (
        <div className="bg-amber-100 px-4 py-2 text-center text-sm font-semibold text-amber-900">
          Vista previa desde el aula. Así se ve innovamascorp.com con lo último que se publicó.
        </div>
      ) : null}
      <SiteHeader
        base={base}
        logoUrl={header.logoUrl}
        slogan={header.slogan}
        phone={contact.phone}
        telHref={telHref}
        whatsappHref={whatsappHref}
        facebook={social.facebook}
        instagram={social.instagram}
        tiktok={social.tiktok}
        enrollLabel={header.enrollLabel}
        enrollShortLabel={header.enrollShortLabel}
        enroll={resolveLink(header.enrollLink, base, content)}
        aulaUrl={AULA_URL}
        menu={cycleMenu(content, base)}
        desktopMenu={cycleMenu(content, base, { desktopMenu: true })}
      />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <SiteFooter
        base={base}
        footer={content.footer}
        contact={contact}
        social={social}
        cycleGroups={cycleOptions(content)}
        aulaUrl={AULA_URL}
      />
      <FloatingContact
        telHref={floating.showPhone ? telHref : ""}
        whatsappHref={floating.showWhatsapp ? whatsappHref : ""}
      />
      <LegacyHashRedirect base={base} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organization).replace(/</g, "\\u003c"),
        }}
      />
    </div>
  );
}
