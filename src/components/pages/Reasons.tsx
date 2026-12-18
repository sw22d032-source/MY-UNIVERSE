"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { content } from "@/content";
import { MiniHearts, PageHeader, ease } from "./shared";

type Shooter = { id: number; top: number; dur: number; dir: 1 | -1 };

/** 💫 Харвах од бариад чамд хайртай шалтгааныг нээх */
export function Reasons() {
  const r = content.reasons;
  const total = r.list.length;
  const [shooters, setShooters] = useState<Shooter[]>([]);
  const [caught, setCaught] = useState(0);
  const [card, setCard] = useState<{ n: number; key: number } | null>(null);
  const idRef = useRef(0);
  const done = caught >= total;

  // Тодорхой хугацаанд шинэ харвах од гарна
  useEffect(() => {
    if (done) return;
    const spawn = () => {
      const id = ++idRef.current;
      setShooters((s) => [
        ...s.slice(-5),
        { id, top: 22 + Math.random() * 45, dur: 3.2 + Math.random() * 1.6, dir: Math.random() < 0.5 ? 1 : -1 },
      ]);
    };
    const first = setTimeout(spawn, 900);
    const iv = setInterval(spawn, 1500);
    return () => {
      clearTimeout(first);
      clearInterval(iv);
    };
  }, [done]);

  const catchIt = (id: number) => {
    setShooters((s) => s.filter((x) => x.id !== id));
    if (done) return;
    const n = caught;
    setCaught(n + 1);
    setCard({ n, key: Date.now() });
  };

  return (
    <>
      <PageHeader eyebrow={r.eyebrow} title={r.title} hint={r.hint} />

      {/* Явцын pill */}
      <div className="absolute inset-x-0 top-[180px] flex justify-center md:top-[205px]">
        <motion.span
          key={caught}
          initial={{ scale: 1.25 }}
          animate={{ scale: 1 }}
          className={`rounded-full border px-3.5 py-1 font-sans text-[11px] tracking-[0.2em] backdrop-blur-md ${
            done ? "border-rose/60 bg-rose/15 text-[#ffd1ea]" : "border-[#f6d38f]/35 bg-[#f6d38f]/10 text-[#f6d38f]"
          }`}
        >
          ✦ {caught} / {total}
        </motion.span>
      </div>

      {/* Харвах одод */}
      <div className="absolute inset-0 overflow-hidden">
        {shooters.map((s) => (
          <motion.button
            key={s.id}
            aria-label="Харвах од"
            className="pointer-events-auto absolute flex h-16 w-16 items-center justify-center"
            style={{ top: `${s.top}%`, left: s.dir === 1 ? "-10%" : "100%" }}
            initial={{ x: 0, y: 0 }}
            animate={{ x: s.dir === 1 ? "120vw" : "-120vw", y: "22vh" }}
            transition={{ duration: s.dur, ease: "linear" }}
            onAnimationComplete={() => setShooters((arr) => arr.filter((x) => x.id !== s.id))}
            onClick={() => catchIt(s.id)}
          >
            <span
              className="absolute h-[2px] w-24 rounded-full"
              style={{
                right: s.dir === 1 ? "50%" : undefined,
                left: s.dir === -1 ? "50%" : undefined,
                background:
                  s.dir === 1
                    ? "linear-gradient(90deg, transparent, rgba(255,210,235,0.9))"
                    : "linear-gradient(270deg, transparent, rgba(255,210,235,0.9))",
                transform: `rotate(${s.dir === 1 ? 10 : -10}deg)`,
              }}
            />
            <span className="h-3 w-3 rounded-full bg-white shadow-[0_0_14px_6px_rgba(255,190,230,0.85)]" />
          </motion.button>
        ))}
      </div>

      {/* Барьсан шалтгаан */}
      <AnimatePresence mode="wait">
        {card && (
          <motion.div
            key={card.key}
            className="pointer-events-auto absolute left-1/2 top-[42%] z-10 -ml-[43vw] w-[86vw] sm:-ml-48 sm:w-96"
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.6, ease }}
            onClick={() => setCard(null)}
          >
            <div className="glass-card relative rounded-3xl px-7 py-7 text-center">
              <MiniHearts count={10} spread={160} />
              <p className="font-sans text-[10px] tracking-[0.35em] text-[#f6d38f]">ШАЛТГААН #{card.n + 1}</p>
              <p className="mt-3 font-hand text-[26px] leading-snug text-[#fbeaf5]">{r.list[card.n]}</p>
              <p className="mt-4 font-sans text-[9px] tracking-[0.3em] text-starlight/50">ДАРЖ ХААГААРАЙ</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {done && !card && (
          <motion.p
            className="absolute inset-x-0 top-[44%] px-8 text-center font-display text-2xl italic text-[#ffd1ea] [text-shadow:0_0_16px_rgba(255,120,190,0.7)] sm:text-3xl"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease }}
          >
            {r.done}
          </motion.p>
        )}
      </AnimatePresence>
    </>
  );
}
