import Link from "next/link";
import { getSiteBase } from "@/lib/site/request";

export default async function SitioNotFound() {
  const base = await getSiteBase();
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="font-web-display text-7xl font-black text-web-blue">404</p>
      <h1 className="font-web-display mt-4 text-3xl font-black text-slate-900">
        No encontramos esta página
      </h1>
      <p className="mt-3 text-lg text-slate-600">
        Puede que el ciclo ya no esté disponible o que el enlace tenga un error.
      </p>
      <Link
        href={base || "/"}
        className="mt-8 rounded-full bg-web-navy px-8 py-3 font-black text-white uppercase"
      >
        Ir al inicio
      </Link>
    </div>
  );
}
