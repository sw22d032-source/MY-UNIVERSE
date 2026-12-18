"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { content } from "@/content";

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------- Зүрхний бороо: зургаас ягаан зүрхнүүд хөөсөрч дээш хөвнө ---------- */

function HeartBurst() {
  const hearts = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: (Math.random() - 0.5) * 260,
        y: -(140 + Math.random() * 220),
        r: (Math.random() - 0.5) * 70,
        s: 14 + Math.random() * 18,
        d: Math.random() * 0.35,
        c: ["#ff7eb6", "#ff9ccc", "#ffc2dd", "#e83f87", "#d7b8ff"][i % 5],
      })),
    []
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2">
      {hearts.map((h, i) => (
        <motion.span
          key={i}
          className="absolute -translate-x-1/2 -translate-y-1/2 select-none"
          style={{ fontSize: h.s, color: h.c, textShadow: `0 0 12px ${h.c}` }}
          initial={{ x: 0, y: 0, scale: 0.2, opacity: 0, rotate: 0 }}
          animate={{
            x: [0, h.x * 0.4, h.x],
            y: [0, h.y * 0.45, h.y],
            scale: [0.2, 1.1, 0.8],
            opacity: [0, 1, 0],
            rotate: [0, h.r * 0.5, h.r],
          }}
          transition={{ duration: 2.2, delay: h.d, ease: "easeOut", times: [0, 0.35, 1] }}
        >
          ♥
        </motion.span>
      ))}
    </div>
  );
}

/* ---------- Дарах бүрт хөвж гарах үг ---------- */

function FloatingWord({ text, side }: { text: string; side: number }) {
  return (
    <motion.span
      className="pointer-events-none absolute top-[18%] whitespace-nowrap font-display text-xl italic text-[#ffd1ea] [text-shadow:0_0_14px_rgba(255,120,190,0.8)] sm:text-2xl"
      style={side < 0 ? { right: "92%" } : { left: "92%" }}
      initial={{ opacity: 0, y: 20, scale: 0.8, filter: "blur(6px)" }}
      animate={{ opacity: [0, 1, 1, 0], y: [20, 0, -20, -45], scale: [0.8, 1, 1, 0.95], filter: "blur(0px)" }}
      transition={{ duration: 2.4, times: [0, 0.18, 0.7, 1], ease }}
    >
      {text}
    </motion.span>
  );
}

/* ---------- Зургийн хэсэг ---------- */

export function Photo({
  onTap,
  onZoomChange,
}: {
  onTap: () => void;
  onZoomChange: (zoomed: boolean) => void;
}) {
  const p = content.photoSection;
  const [glow, setGlow] = useState(false);
  const [missing, setMissing] = useState(false);
  const [taps, setTaps] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [bursts, setBursts] = useState<number[]>([]);
  const [words, setWords] = useState<{ id: number; text: string; side: number }[]>([]);
  const clickTimer = useRef<number | null>(null);

  useEffect(() => onZoomChange(zoomed), [zoomed, onZoomChange]);
  useEffect(() => () => {
    if (clickTimer.current) clearTimeout(clickTimer.current);
  }, []);

  const singleTap = () => {
    const id = Date.now();
    setGlow(true);
    setTimeout(() => setGlow(false), 1600);
    setBursts((b) => [...b.slice(-3), id]);
    setTimeout(() => setBursts((b) => b.filter((x) => x !== id)), 2800);
    onTap();

    if (flipped) {
      // Ар талыг харж байхад дарвал урд тал руу буцна
      setFlipped(false);
      return;
    }
    const n = taps + 1;
    setTaps(n);
    if (n % 3 === 0) {
      setFlipped(true);
      return;
    }
    const text = p.compliments[(n - 1) % p.compliments.length];
    const word = { id, text, side: n % 2 === 0 ? -1 : 1 };
    setWords((w) => [...w.slice(-2), word]);
    setTimeout(() => setWords((w) => w.filter((x) => x.id !== id)), 2600);
  };

  // Нэг дарах ба хоёр товших үйлдлийг ялгана
  const handleClick = () => {
    if (clickTimer.current) {
      clearTimeout(clickTimer.current);
      clickTimer.current = null;
      if (!flipped) setZoomed(true);
      return;
    }
    clickTimer.current = window.setTimeout(() => {
      clickTimer.current = null;
      singleTap();
    }, 250);
  };

  const photoImg = (className: string) =>
    missing ? (
      <div className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2a1650] to-[#0b0820] p-6 text-starlight/80 ${className}`}>
        <span className="text-4xl">🌙</span>
        <span className="font-sans text-[10px] leading-relaxed tracking-wider">
          public/her.jpg
          <br />
          файлд зургаа хийнэ үү
        </span>
      </div>
    ) : (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={content.photo} alt="My universe" onError={() => setMissing(true)} className={`object-cover ${className}`} draggable={false} />
    );

  return (
    <>
      <motion.div
        className="flex max-w-xl flex-col items-center gap-8 px-6 text-center"
        animate={{ opacity: zoomed ? 0 : 1 }}
        transition={{ duration: 0.5 }}
      >
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.2, delay: 0.3, ease }}>
          <p className="font-sans text-[10px] uppercase tracking-[0.5em] text-moon/70 md:text-xs">{p.eyebrow}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.8, delay: 0.4, ease }}
          className="relative h-52 w-52 md:h-64 md:w-64"
        >
          {/* Гэрэлтэх хүрээ */}
          <motion.div
            className="absolute -inset-10 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(255,150,210,0.55) 0%, rgba(160,130,255,0.35) 40%, transparent 70%)" }}
            animate={{ opacity: glow ? 1 : 0.55, scale: glow ? 1.25 : 1 }}
            transition={{ duration: 0.9, ease }}
          />
          <div className="absolute -inset-[6px] animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,#ff9ccc,#a89bff,#7ad7ff,#ff9ccc)] opacity-80 blur-[2px]" />

          {/* Polaroid шиг эргэх карт */}
          <motion.button
            onClick={handleClick}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            aria-label="Зураг"
            className="pointer-events-auto relative h-full w-full [perspective:1000px] [touch-action:manipulation]"
          >
            <motion.div
              className="relative h-full w-full [transform-style:preserve-3d]"
              animate={{ rotateY: flipped ? 180 : 0 }}
              transition={{ duration: 1.1, ease }}
            >
              {/* Урд тал */}
              {!zoomed && (
                <motion.div
                  layoutId="her-photo"
                  className="absolute inset-0 overflow-hidden rounded-full border-4 border-night bg-night shadow-[0_0_80px_rgba(190,160,255,0.6)] [backface-visibility:hidden]"
                  style={{ borderRadius: 9999 }}
                >
                  {photoImg("h-full w-full")}
                  <motion.div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/50 to-transparent"
                    initial={{ x: "-120%" }}
                    animate={{ x: glow ? "120%" : "-120%" }}
                    transition={{ duration: glow ? 1.2 : 0, ease }}
                  />
                </motion.div>
              )}
              {/* Ар тал — гараар бичсэн тэмдэглэл */}
              <div className="paper absolute inset-0 flex flex-col items-center justify-center rounded-full border-4 border-night px-8 text-center shadow-[0_0_80px_rgba(255,150,210,0.55)] [backface-visibility:hidden] [transform:rotateY(180deg)]">
                <span className="font-sans text-[10px] tracking-[0.35em] text-[#b0607f]">{p.backNote.date}</span>
                <span className="my-2 h-px w-10 bg-[#e8a9c4]" />
                <span className="font-hand text-[22px] leading-snug text-[#5a2f45] md:text-[26px]">{p.backNote.text}</span>
                <span className="mt-3 font-sans text-[8px] uppercase tracking-[0.25em] text-[#b0607f]/70">{p.backNote.hint}</span>
              </div>
            </motion.div>
          </motion.button>

          {/* Зүрхнүүд болон үгс зургийн урд гарна */}
          <div className="pointer-events-none absolute inset-0 z-10">
            {bursts.map((id) => (
              <HeartBurst key={id} />
            ))}
            <AnimatePresence>
              {words.map((w) => (
                <FloatingWord key={w.id} text={w.text} side={w.side} />
              ))}
            </AnimatePresence>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 1.3, ease }}
          className="font-display text-xl italic leading-relaxed text-starlight/90 md:text-2xl"
        >
          “{p.quote}”
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: taps > 0 ? 0.45 : 0.75 }}
          transition={{ duration: 1, delay: taps > 0 ? 0 : 1.7 }}
          className="font-sans text-[10px] tracking-[0.25em] text-moon"
        >
          {p.tapHint}
        </motion.p>
      </motion.div>

      {/* Lightbox: зураг томорч, ард нь сансар бүдгэрнэ */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            key="lightbox"
            className="pointer-events-auto fixed inset-0 z-30 flex flex-col items-center justify-center gap-5 px-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.5, delay: 0.1 } }}
            onClick={() => setZoomed(false)}
          >
            <motion.div
              className="absolute inset-0"
              style={{ background: "radial-gradient(ellipse at center, rgba(27,16,53,0.55), rgba(10,5,25,0.92))" }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.div
              layoutId="her-photo"
              className="relative overflow-hidden border-4 border-white/10 shadow-[0_0_120px_rgba(190,140,255,0.5)]"
              style={{ borderRadius: 28 }}
              transition={{ duration: 0.9, ease }}
            >
              {photoImg("block max-h-[72vh] max-w-[88vw] sm:max-w-[70vw]")}
            </motion.div>
            <motion.p
              className="relative font-sans text-[10px] tracking-[0.35em] text-[#D8C5E8]"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 0.8, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 0.6 }}
            >
              ✦ {p.eyebrow.toUpperCase()} · {p.lightboxHint}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
