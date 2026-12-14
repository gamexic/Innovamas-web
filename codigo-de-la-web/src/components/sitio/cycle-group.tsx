"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Grupo de ciclos que se abre y se cierra («Escolar San Marcos» › Sabatino e
 * Interdiario), con la misma animación de la web del zip. Se abre solo cuando
 * se llega desde el menú (#id del grupo).
 */
export function CycleGroup({
  id,
  className,
  buttonClassName,
  header,
  children,
}: {
  id: string;
  className?: string;
  buttonClassName?: string;
  /**
   * Contenido del botón. La flecha gira con `group-aria-expanded:rotate-180`
   * (el botón lleva `aria-expanded`).
   */
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const sync = () => {
      if (window.location.hash !== `#${id}`) return;
      setOpen(true);
      ref.current?.scrollIntoView({ block: "start" });
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [id]);

  return (
    <div ref={ref} id={id} className={className}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={`${id}-ciclos`}
        className={buttonClassName}
      >
        {header}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-ciclos`}
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
