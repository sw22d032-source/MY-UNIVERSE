"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";
import { content } from "@/content";
import { PageHeader, ease } from "./shared";

/** Сонгосон сэтгэл санаанд тохирсон орчны эффект */
function Ambience({ id }: { id: string }) {
  const items = useMemo(() => Array.from({ length: 26 }, (_, i) => ({ x: (i * 37) % 100, d: (i % 7) * 0.35, s: 0.8 + ((i * 13) % 10) / 10 })), []);
  if (id === "rain")
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {items.map((p, i) => (
          <motion.span
            key={i}
            className="absolute top-0 h-10 w-px bg-gradient-to-b from-transparent to-[#bcd4ff]/70"
            style={{ left: `${p.x}%` }}
            initial={{ y: "-10vh" }}
            animate={{ y: "110vh" }}
            transition={{ duration: 1.2 * p.s, repeat: Infinity, delay: p.d, ease: "linear" }}
          />
        ))}
      </div>
    );
  if (id === "sun")
    return (
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[140vmax] w-[140vmax] -translate-x-1/2 -translate-y-1/2"
        style={{ background: "repeating-conic-gradient(from 0deg, rgba(255,220,150,0.12) 0deg 6deg, transparent 6deg 18deg)", maskImage: "radial-gradient(circle, black 10%, transparent 55%)", WebkitMaskImage: "radial-gradient(circle, black 10%, transparent 55%)" }}
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      />
    );
  const glyph = id === "sleep" ? "z" : "♥";
  const color = id === "sleep" ? "#cdd8ff" : "#ff9ccc";
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.slice(0, 16).map((p, i) => (
        <motion.span
          key={i}
          className="absolute bottom-0 font-display italic"
          style={{ left: `${p.x}%`, color, fontSize: 16 + p.s * 14, textShadow: `0 0 12px ${color}` }}
          initial={{ y: "10vh", opacity: 0 }}
          animate={{ y: "-100vh", opacity: [0, 1, 1, 0], x: [0, 15, -10, 5] }}
          transition={{ duration: 7 * p.s, repeat: Infinity, delay: p.d * 2, ease: "linear" }}
        >
          {glyph}
        </motion.span>
      ))}
    </div>
  );
}

/** 🌧️ → 🌈 Өнөөдрийн сэтгэл санаа */
export function MoodPage() {
  const m = content.mood;
  const [sel, setSel] = useState<string | null>(null);
  const chosen = m.options.find((o) => o.id === sel);

  return (
    <>
      <AnimatePresence>
        {sel && (
          <motion.div key={sel} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1 }}>
            <Ambience id={sel} />
          </motion.div>
        )}
      </AnimatePresence>

      <PageHeader eyebrow={m.eyebrow} title={m.title} />

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-8 px-5 pt-28 sm:pt-20">
        <div className="pointer-events-auto grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {m.options.map((o, i) => (
            <motion.button
              key={o.id}
              onClick={() => setSel(o.id)}
              className={`glass-card flex w-36 flex-col items-center gap-1 rounded-2xl px-4 py-4 transition sm:w-32 ${
                sel === o.id ? "ring-2 ring-rose/70 shadow-[0_0_40px_rgba(255,126,182,0.45)]" : ""
              }`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, scale: sel === o.id ? 1.06 : 1 }}
              transition={{ duration: 0.7, delay: sel ? 0 : 1 + i * 0.12, ease }}
              whileTap={{ scale: 0.95 }}
            >
              <span className="text-4xl">{o.emoji}</span>
              <span className="font-sans text-[11px] tracking-[0.2em] text-starlight/85">{o.label}</span>
            </motion.button>
          ))}
        </div>

        <div className="min-h-[96px] max-w-md text-center">
          <AnimatePresence mode="wait">
            {chosen && (
              <motion.p
                key={chosen.id}
                className="font-display text-xl italic leading-relaxed text-starlight [text-shadow:0_0_14px_rgba(5,3,15,0.9)] sm:text-2xl"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.7, ease }}
              >
                {chosen.message}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </>
  );
}
