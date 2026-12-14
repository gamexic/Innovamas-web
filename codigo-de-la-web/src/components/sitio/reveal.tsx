"use client";

import { motion } from "framer-motion";

const FROM = {
  up: { opacity: 0, y: 20 },
  down: { opacity: 0, y: -20 },
  left: { opacity: 0, x: -20 },
  right: { opacity: 0, x: 20 },
  zoom: { opacity: 0, scale: 0.8 },
} as const;

const TO = {
  up: { opacity: 1, y: 0 },
  down: { opacity: 1, y: 0 },
  left: { opacity: 1, x: 0 },
  right: { opacity: 1, x: 0 },
  zoom: { opacity: 1, scale: 1 },
} as const;

/**
 * Aparición suave igual a la de la web del zip (motion: 0,7 s; sube 20 px,
 * entra de un costado o crece desde 80 %). Por defecto se anima al llegar a la
 * pantalla, una sola vez; con `onMount` se anima apenas abre la página.
 */
export function Reveal({
  children,
  className,
  delay = 0,
  from = "up",
  onMount = false,
}: {
  children: React.ReactNode;
  className?: string;
  /** Segundos de espera antes de aparecer (para tarjetas en fila). */
  delay?: number;
  from?: keyof typeof FROM;
  onMount?: boolean;
}) {
  const transition = delay ? { duration: 0.7, delay } : { duration: 0.7 };
  if (onMount) {
    return (
      <motion.div className={className} initial={FROM[from]} animate={TO[from]} transition={transition}>
        {children}
      </motion.div>
    );
  }
  return (
    <motion.div
      className={className}
      initial={FROM[from]}
      whileInView={TO[from]}
      transition={transition}
      viewport={{ once: true }}
    >
      {children}
    </motion.div>
  );
}
