"use client";

import { AnimatePresence, animate, motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { content } from "@/content";
import { MiniHearts, PageHeader, ease } from "./shared";

function Orb({ color, label, size = 70 }: { color: string; label: string; size?: number }) {
  return (
    <div className="relative flex flex-col items-center">
      <motion.div
        className="rounded-full"
        style={{
          width: size,
          height: size,
          background: `radial-gradient(circle, #fff 0%, ${color} 28%, ${color}55 55%, transparent 72%)`,
          filter: `drop-shadow(0 0 18px ${color})`,
        }}
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <span className="mt-1 font-display text-lg italic text-starlight/90">{label}</span>
    </div>
  );
}

/** 🌌 Хоёр од: түүний одыг чирж миний од руу ойртуулахад нийлнэ */
export function TwoStars() {
  const t = content.twoStars;
  const area = useRef<HTMLDivElement>(null);
  const [merged, setMerged] = useState(false);
  const [gap, setGap] = useState(260);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  // Хоёр одны хоорондох тасархай шугам
  const lineW = useTransform(x, (v) => Math.max(0, gap + v - 70));

  useEffect(() => {
    const update = () => setGap(Math.min(320, window.innerWidth * 0.55));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const date = content.together.since.replaceAll("-", ".");

  const merge = () => {
    if (merged) return;
    setMerged(true);
    animate(x, -gap / 2, { duration: 0.9, ease });
    animate(y, 0, { duration: 0.9, ease });
  };

  const onDragEnd = () => {
    const d = Math.hypot(gap + x.get(), y.get());
    if (d < 90) merge();
  };

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} hint={merged ? undefined : t.hint} />

      <div ref={area} className="absolute inset-0 flex items-center justify-center">
        <div className="relative flex items-center" style={{ width: gap + 70, height: 120 }}>
          {/* тасархай холбоос */}
          {!merged && (
            <motion.div
              className="absolute left-[35px] top-[35px] h-0 border-t border-dashed border-white/30"
              style={{ width: lineW }}
            />
          )}

          {/* Миний од (байрандаа) */}
          <motion.div
            className="absolute left-0 top-0"
            animate={merged ? { x: gap / 2, opacity: 0, scale: 0.6 } : { x: 0, opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease }}
          >
            <Orb color="#a98bff" label={t.me} />
          </motion.div>

          {/* Түүний од (чирэгддэг) */}
          <motion.div
            className="pointer-events-auto absolute top-0 cursor-grab touch-none active:cursor-grabbing"
            style={{ left: gap, x, y }}
            drag
            dragListener={!merged}
            dragMomentum={false}
            dragConstraints={{ left: -gap - 40, right: 80, top: -220, bottom: 220 }}
            dragElastic={0.1}
            onDragEnd={onDragEnd}
            onTap={() => !merged && merge()}
            whileDrag={{ scale: 1.12 }}
            animate={merged ? { opacity: 0, scale: 0.6 } : { opacity: 1 }}
            transition={{ duration: 0.9, ease }}
          >
            <Orb color="#ff7eb6" label={t.you} />
          </motion.div>

          {/* Нийлсэн нэг тод од */}
          <AnimatePresence>
            {merged && (
              <motion.div
                className="absolute left-1/2 top-[35px] -translate-x-1/2 -translate-y-1/2"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.6, 1], opacity: 1 }}
                transition={{ duration: 1.2, delay: 0.75, ease }}
              >
                <div
                  className="h-28 w-28 rounded-full"
                  style={{
                    background: "radial-gradient(circle, #fff 0%, #ffd1ea 22%, #ff7eb6 42%, rgba(169,139,255,0.35) 62%, transparent 75%)",
                    filter: "drop-shadow(0 0 40px #ff9ccc)",
                  }}
                />
                <MiniHearts count={18} spread={200} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {merged && (
          <motion.div
            className="absolute inset-x-0 bottom-[17vh] flex flex-col items-center gap-2 px-6 text-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 1.6, ease }}
          >
            <p className="font-display text-2xl italic text-starlight text-glow sm:text-3xl">{t.merged}</p>
            <p className="font-sans text-xs tracking-[0.4em] text-[#f6d38f]">✦ {date} ✦</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
