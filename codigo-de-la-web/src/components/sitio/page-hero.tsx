/**
 * Franja de color con el título de Nosotros, Ciclos, Recursos y Contacto,
 * igual a la de la web del zip (degradado, textura de rombos y dos brillos).
 */
export function PageHero({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-web-gradient py-20 text-center">
      <div
        aria-hidden
        className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/diagmonds-light.png')] opacity-10"
      ></div>
      <div aria-hidden className="absolute top-0 left-1/4 h-64 w-64 rounded-full bg-white opacity-10 blur-3xl"></div>
      <div aria-hidden className="absolute right-1/4 bottom-0 h-64 w-64 rounded-full bg-web-blue opacity-10 blur-3xl"></div>
      <div className="relative z-10 container mx-auto px-4">
        <h1 className="mb-4 font-web-display text-5xl font-black tracking-tighter text-white italic drop-shadow-md md:text-7xl">
          {title}
        </h1>
        {text ? <p className="mx-auto max-w-2xl text-xl leading-relaxed font-medium text-blue-100">{text}</p> : null}
        {children}
      </div>
    </section>
  );
}
