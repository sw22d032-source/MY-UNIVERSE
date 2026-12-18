"use client";

import { motion } from "framer-motion";
import { RevealText } from "../Sections";

export const ease = [0.22, 1, 0.36, 1] as const;

/** Шинэ хуудаснуудын дундын гарчиг */
export function PageHeader({ eyebrow, title, hint, hidden = false }: { eyebrow: string; title?: string; hint?: string; hidden?: boolean }) {
  return (
    <motion.div
      className="absolute inset-x-0 top-9 z-10 flex flex-col items-center gap-2 px-6 text-center md:top-11"
      animate={{ opacity: hidden ? 0 : 1, y: hidden ? -16 : 0 }}
      transition={{ duration: 0.7, ease }}
    >
      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.3, ease }}
        className="font-sans text-[10px] uppercase tracking-[0.5em] text-moon/70 md:text-xs"
      >
        {eyebrow}
      </motion.p>
      {title && (
        <RevealText as="h2" text={title} delay={0.6} className="font-display text-3xl italic text-starlight text-glow md:text-5xl" />
      )}
      {hint && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.9 }}
          transition={{ duration: 1, delay: 1.4 }}
          className="max-w-sm font-sans text-[12px] leading-relaxed text-starlight/85 [text-shadow:0_1px_8px_rgba(5,3,15,0.9)] md:text-[13px]"
        >
          {hint}
        </motion.p>
      )}
    </motion.div>
  );
}

/** Жижиг зүрхний бороо (дарахад) */
export function MiniHearts({ count = 14, spread = 240 }: { count?: number; spread?: number }) {
  const items = Array.from({ length: count }, (_, i) => ({
    x: (Math.sin(i * 12.9898) * 0.5) * spread * 2,
    y: -(120 + ((i * 37) % 160)),
    s: 14 + ((i * 7) % 16),
    d: (i % 5) * 0.06,
    c: ["#ff7eb6", "#ff9ccc", "#ffc2dd", "#e83f87", "#d7b8ff"][i % 5],
  }));
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2">
      {items.map((h, i) => (
        <motion.span
          key={i}
          className="absolute select-none"
          style={{ fontSize: h.s, color: h.c, textShadow: `0 0 12px ${h.c}`, marginLeft: -h.s / 2, marginTop: -h.s / 2 }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.3 }}
          animate={{ x: h.x, y: h.y, opacity: [0, 1, 0], scale: [0.3, 1.1, 0.8] }}
          transition={{ duration: 2.2, delay: h.d, ease: "easeOut" }}
        >
          ♥
        </motion.span>
      ))}
    </div>
  );
}
