import { Phone } from "lucide-react";
import { ZipWhatsApp } from "./zip-icons";

/**
 * Botones redondos de abajo a la derecha: llamar y WhatsApp, iguales a los de
 * la web del zip. Cada uno se puede ocultar desde «Página web › Todas las
 * páginas › Botones flotantes».
 */
export function FloatingContact({
  telHref,
  whatsappHref,
}: {
  telHref: string;
  whatsappHref: string;
}) {
  if (!telHref && !whatsappHref) return null;
  return (
    <div className="fixed right-8 bottom-8 z-40 flex flex-col items-center gap-6">
      {telHref ? (
        <a
          href={telHref}
          className="web-pulse flex h-20 w-20 items-center justify-center rounded-full border border-gray-100 bg-white shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-all duration-300 hover:shadow-xl"
          aria-label="Llamar"
        >
          <Phone size={36} className="fill-black text-black" aria-hidden />
        </a>
      ) : null}
      {whatsappHref ? (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="web-pulse flex h-20 w-20 items-center justify-center rounded-full bg-[#25D366] shadow-[0_4px_12px_rgba(0,0,0,0.15)] transition-all duration-300 hover:shadow-xl"
          aria-label="WhatsApp"
          style={{ animationDelay: "1s" }}
        >
          <ZipWhatsApp />
        </a>
      ) : null}
    </div>
  );
}
