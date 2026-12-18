"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { content } from "@/content";
import { ease } from "./shared";

/** Карт дээр дарахад тархах жижиг одод */
function Sparkle() {
  const pts = Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return { x: Math.cos(a) * 34, y: Math.sin(a) * 22, d: (i % 3) * 0.04 };
  });
  return (
    <span className="pointer-events-none absolute left-1/2 top-1/2">
      {pts.map((p, i) => (
        <motion.span
          key={i}
          className="absolute -ml-1 -mt-1.5 text-[10px] text-[#ffe1a8] [text-shadow:0_0_8px_#ffd27a]"
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.8, delay: p.d, ease: "easeOut" }}
        >
          ✦
        </motion.span>
      ))}
    </span>
  );
}

/** ✍️ Нэр одоор бичигдэж (3D), доор нь үсэг бүрийн утга гарна */
export function NamePage() {
  const n = content.nameStars;
  const START = 3.4; // 3D үсгүүд бичигдэж дууссаны дараа
  const [active, setActive] = useState<number | null>(null);
  const [burst, setBurst] = useState<{ i: number; k: number } | null>(null);

  const pick = (i: number) => {
    setActive(i);
    setBurst({ i, k: Date.now() });
  };

  return (
    <>
      <motion.p
        className="absolute inset-x-0 top-10 text-center font-sans text-[10px] uppercase tracking-[0.5em] text-moon/70 md:top-12 md:text-xs"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, delay: 0.4 }}
      >
        {n.eyebrow}
      </motion.p>

      {/* Байрлалыг inline style-аар тогтооно (dev серверийн CSS хоцорсон ч давхцахгүй) */}
      <div
        className="absolute inset-x-0 flex flex-col items-center"
        style={{ bottom: "max(14vh, 112px)", top: "auto", gap: "clamp(12px, 2.2vh, 20px)", padding: "0 clamp(14px, 5vw, 24px)" }}
      >
        <div
          className="grid w-full grid-cols-2 sm:grid-cols-5"
          style={{ maxWidth: "min(92vw, 760px)", gap: "clamp(8px, 1.6vw, 14px)" }}
        >
          {n.acrostic.map((a, i) => (
            <motion.button
              key={i}
              onClick={() => pick(i)}
              className={`name-card pointer-events-auto relative flex items-center gap-2 rounded-2xl px-3 text-left sm:flex-col sm:gap-0.5 sm:text-center ${
                active === i ? "name-card-on" : ""
              }`}
              style={{ paddingTop: "clamp(6px, 1.1vh, 10px)", paddingBottom: "clamp(6px, 1.1vh, 10px)" }}
              initial={{ opacity: 0, y: 14, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, delay: START + i * 0.18, ease }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.94 }}
            >
              <span className="font-display italic leading-none text-[#ffe1a8] [text-shadow:0_0_12px_rgba(255,210,140,0.6)]" style={{ fontSize: "clamp(20px, 5.5vw, 28px)" }}>
                {a.l}
              </span>
              <span className="font-sans leading-tight text-starlight/90" style={{ fontSize: "clamp(10.5px, 2.9vw, 12px)" }}>{a.w}</span>
              <AnimatePresence>{burst?.i === i && <Sparkle key={burst.k} />}</AnimatePresence>
            </motion.button>
          ))}
        </div>
        <motion.p
          className="text-center font-display italic text-[#ffd1ea] [text-shadow:0_0_14px_rgba(255,120,190,0.6)]"
          style={{ fontSize: "clamp(16px, 4.4vw, 20px)" }}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: START + n.acrostic.length * 0.18 + 0.3, ease }}
        >
          {n.footer}
        </motion.p>
      </div>
    </>
  );
}
