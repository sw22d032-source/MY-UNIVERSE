"use client";

import { AnimatePresence, animate, motion, useMotionValue } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { content } from "@/content";
import { PageHeader, ease } from "./shared";

// Бүтэн зүрх: бүх цэг нь viewBox (0 0 100 90)-д багтана — орой нь тайрагдахгүй
const HEART_PATH =
  "M50 87 C 21 66, 3 48, 3 29 C 3 14, 14 4, 27.5 4 C 37.5 4, 45 9.5, 50 18 C 55 9.5, 62.5 4, 72.5 4 C 86 4, 97 14, 97 29 C 97 48, 79 66, 50 87 Z";
const MASK = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 90' preserveAspectRatio='none'><path d='${HEART_PATH}' fill='black'/></svg>`
)}")`;

// Гэрэл сүүдэртэй ягаан зүрх: зүүн тал #FFB3D9 → баруун тал #FF4F9A
const HEART_FILL =
  "radial-gradient(ellipse at 30% 24%, rgba(255,255,255,0.75) 0%, rgba(255,255,255,0) 32%), radial-gradient(ellipse at 60% 95%, rgba(120,10,70,0.35) 0%, rgba(120,10,70,0) 55%), linear-gradient(100deg, #FFB3D9 0%, #FF85C8 50%, #FF4F9A 100%)";

const maskStyle = {
  background: HEART_FILL,
  WebkitMaskImage: MASK,
  maskImage: MASK,
  WebkitMaskSize: "100% 100%",
  maskSize: "100% 100%",
} as const;

// 3 багана × 2 мөр: clip-path inset (top right bottom left %)
const PIECES = [0, 1, 2, 3, 4, 5].map((i) => {
  const col = i % 3;
  const row = Math.floor(i / 3);
  const top = row === 0 ? 0 : 48;
  const bottom = row === 0 ? 52 : 0;
  const left = [0, 33.33, 66.66][col];
  const right = [66.67, 33.34, 0][col];
  return { clip: `inset(${top}% ${right}% ${bottom}% ${left}%)`, cx: left + (100 - left - right) / 2, cy: top + (100 - top - bottom) / 2 };
});

function Sparks({ x, y, count = 8, dist = 40, color = "#FFE3A3" }: { x: string; y: string; count?: number; dist?: number; color?: string }) {
  return (
    <span className="pointer-events-none absolute z-20" style={{ left: x, top: y }}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute -ml-1.5 -mt-2 text-[12px]"
            style={{ color, textShadow: `0 0 8px ${color}` }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
            animate={{ x: Math.cos(a) * dist, y: Math.sin(a) * dist, opacity: 0, scale: 1.1 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            ✦
          </motion.span>
        );
      })}
    </span>
  );
}

function Piece({
  index,
  clip,
  start,
  size,
  locked,
  near,
  hidden,
  onNear,
  onLock,
}: {
  index: number;
  clip: string;
  start: { x: number; y: number };
  size: number;
  locked: boolean;
  near: boolean;
  hidden: boolean;
  onNear: (i: number, n: boolean) => void;
  onLock: (i: number) => void;
}) {
  const x = useMotionValue(start.x);
  const y = useMotionValue(start.y);

  useEffect(() => {
    if (!locked) {
      x.set(start.x);
      y.set(start.y);
    }
  }, [start.x, start.y, locked, x, y]);

  const place = () => {
    animate(x, 0, { duration: 0.45, ease });
    animate(y, 0, { duration: 0.45, ease });
    onNear(index, false);
    onLock(index);
  };

  const dist = () => Math.hypot(x.get(), y.get());

  return (
    <motion.div
      className={`absolute inset-0 ${locked ? "" : "pointer-events-auto cursor-grab touch-none active:cursor-grabbing"}`}
      style={{ x, y, clipPath: clip, WebkitClipPath: clip, zIndex: locked ? 1 : 5 }}
      // drag-ийг унтраавал хуудас гарах animation гацдаг тул dragListener-ээр хаана
      drag
      dragListener={!locked}
      dragMomentum={false}
      dragElastic={0}
      onDrag={() => onNear(index, dist() < size * 0.35)}
      onDragEnd={() => {
        // Соронз мэт татагдана
        if (dist() < size * 0.2) place();
        else onNear(index, false);
      }}
      // Утсан дээр дарахад автоматаар байранд нь орно
      onTap={() => !locked && place()}
      whileDrag={{ scale: 1.06 }}
      animate={{ opacity: hidden ? 0 : 1 }}
      transition={{ opacity: { duration: 0.6 } }}
    >
      <div
        className="absolute inset-0 transition-[filter] duration-300"
        style={{
          ...maskStyle,
          filter: near
            ? "drop-shadow(0 0 10px #FF85C8) drop-shadow(0 0 4px #ffffff) brightness(1.1)"
            : locked
              ? "drop-shadow(0 0 6px rgba(255,133,200,0.7))"
              : "drop-shadow(0 0 8px rgba(255,133,200,0.55)) brightness(0.95)",
        }}
      />
    </motion.div>
  );
}

/** 🧩 Зүрхний пазл: бүх хэсэг нийлэхэд заггүй нэг гэрэлтсэн зүрх болж хувирна */
export function HeartPuzzle({ onDockHot }: { onDockHot?: (h: boolean) => void }) {
  const p = content.puzzle;
  const [size, setSize] = useState(260);
  const [vw, setVw] = useState(1280);
  const [locked, setLocked] = useState<boolean[]>(Array(6).fill(false));
  const [near, setNear] = useState<number | null>(null);
  const [sparkle, setSparkle] = useState<{ i: number; k: number } | null>(null);
  const [whole, setWhole] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [photoOk, setPhotoOk] = useState(true);
  const done = locked.every(Boolean);

  useEffect(() => {
    const update = () => {
      setSize(Math.min(window.innerWidth * 0.62, window.innerHeight * 0.34, 320));
      setVw(window.innerWidth);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Бүгд нийлсний дараа зааг арилж нэг бүхэл зүрх болно
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setWhole(true), 450);
    // Зүрхний цохилт, гэрлийн animation дууссаны дараа түүний зураг зүрхэн дотроос тодорно
    const t2 = setTimeout(() => setReveal(true), 2700);
    onDockHot?.(true);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [done, onDockHot]);

  // Хэсгүүдийг дэлгэцнээс гаргалгүй, гарчигт ойртуулалгүй тараана
  const starts = useMemo(() => {
    const angles = [205, 250, 335, 155, 110, 25].map((a) => (a * Math.PI) / 180);
    return PIECES.map((pc, i) => {
      const r = size * (0.66 + (i % 2) * 0.08);
      const rx = Math.min(r, vw / 2 - size * 0.24);
      const tx = Math.cos(angles[i]) * rx;
      const ty = Math.max(-size * 0.5, Math.min(size * 0.72, Math.sin(angles[i]) * r * (vw < 640 ? 1.1 : 0.8)));
      return { x: tx - ((pc.cx - 50) / 100) * size, y: ty - ((pc.cy - 50) / 100) * size * 0.9 };
    });
  }, [size, vw]);

  const lock = (i: number) => {
    setLocked((l) => l.map((v, n) => (n === i ? true : v)));
    setSparkle({ i, k: Date.now() });
  };

  return (
    <>
      <PageHeader eyebrow={p.eyebrow} title={p.title} hint={done ? undefined : p.hint} />

      {/* Бүтэн болоход background түр ягаан туяагаар гэрэлтэнэ */}
      <AnimatePresence>
        {whole && (
          <motion.div
            className="pointer-events-none absolute inset-0"
            style={{ background: "radial-gradient(circle at 50% 48%, rgba(255,133,200,0.45), rgba(36,16,56,0) 60%)" }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0.35] }}
            transition={{ duration: 2.2, times: [0, 0.3, 1] }}
          />
        )}
      </AnimatePresence>

      <div
        className="absolute inset-x-0 flex flex-col items-center justify-center"
        style={{ top: "clamp(150px, 22vh, 190px)", bottom: "max(15vh, 116px)", gap: "clamp(14px, 3vh, 26px)" }}
      >
        <motion.div
          className="relative shrink-0"
          style={{ width: size, height: size * 0.9 }}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={whole ? { opacity: 1, scale: [1, 1.14, 1.04, 1.16, 1.12] } : { opacity: 1, scale: 1 }}
          transition={whole ? { duration: 1.5, times: [0, 0.2, 0.4, 0.6, 1], ease: "easeInOut" } : { duration: 1, delay: 0.4 }}
        >
          {/* Байршлын тасархай хүрээ */}
          <motion.svg
            viewBox="0 0 100 90"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            animate={{ opacity: whole ? 0 : 1 }}
          >
            <path d={HEART_PATH} fill="rgba(255,255,255,0.04)" stroke="rgba(255,210,235,0.5)" strokeWidth="0.6" strokeDasharray="2 2" />
          </motion.svg>

          {PIECES.map((pc, i) => (
            <Piece
              key={i}
              index={i}
              clip={pc.clip}
              start={starts[i]}
              size={size}
              locked={locked[i]}
              near={near === i}
              hidden={whole}
              onNear={(n, on) => setNear((cur) => (on ? n : cur === n ? null : cur))}
              onLock={lock}
            />
          ))}

          {sparkle && <Sparks key={sparkle.k} x={`${PIECES[sparkle.i].cx}%`} y={`${PIECES[sparkle.i].cy}%`} />}

          {/* Заггүй нэг бүхэл гэрэлтсэн зүрх */}
          <AnimatePresence>
            {whole && (
              <>
                <motion.div
                  className="absolute inset-0 z-10"
                  style={{ filter: "drop-shadow(0 0 18px rgba(255,133,200,0.9)) drop-shadow(0 0 40px rgba(255,79,154,0.5))" }}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                >
                  <motion.div
                    className="absolute inset-0"
                    style={maskStyle}
                    animate={{ scale: [1, 1.03, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity, delay: 1.6, ease: "easeInOut" }}
                  />
                </motion.div>
                {/* Голоос тархах ягаан гэрэл */}
                <motion.div
                  className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-full w-full rounded-full"
                  style={{ x: "-50%", y: "-50%", background: "radial-gradient(circle, rgba(255,133,200,0.8), transparent 65%)" }}
                  initial={{ scale: 0.2, opacity: 0.9 }}
                  animate={{ scale: 2.8, opacity: 0 }}
                  transition={{ duration: 1.6, ease: "easeOut" }}
                />
                <Sparks x="50%" y="46%" count={18} dist={size * 0.75} />
              </>
            )}
          </AnimatePresence>

          {/* Зүрхний хэлбэртэй зураг: ягаан гэрлээс аажмаар тодорч гарна */}
          <AnimatePresence>
            {reveal && photoOk && (
              <motion.div
                className="absolute inset-0 z-[15]"
                initial={{ opacity: 0, scale: 0.92, filter: "blur(14px) brightness(1.6)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px) brightness(1)" }}
                transition={{ duration: 2, ease }}
              >
                <div className="absolute inset-0" style={{ WebkitMaskImage: MASK, maskImage: MASK, WebkitMaskSize: "100% 100%", maskSize: "100% 100%" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={content.photo}
                    alt=""
                    onError={() => setPhotoOk(false)}
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                  {/* Ирмэгээр нь ягаан туяа, дээрээс нь зөөлөн гялбаа */}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(255,79,154,0.55) 100%), linear-gradient(160deg, rgba(255,255,255,0.18), transparent 40%)",
                    }}
                  />
                </div>
                {/* Зүрхний хүрээний гэрэл */}
                <svg viewBox="0 0 100 90" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
                  <path d={HEART_PATH} fill="none" stroke="rgba(255,214,236,0.9)" strokeWidth="0.9" style={{ filter: "drop-shadow(0 0 3px #FF85C8)" }} />
                </svg>
              </motion.div>
            )}
          </AnimatePresence>
          {reveal && photoOk && <Sparks key="photo" x="50%" y="46%" count={14} dist={size * 0.62} color="#ffffff" />}
        </motion.div>

        <AnimatePresence>
          {whole && (
            <motion.div
              className="glass-card max-w-sm rounded-2xl px-6 py-3.5 text-center"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.3, ease }}
            >
              <p className="font-display italic text-[#ffe0f0] [text-shadow:0_0_14px_rgba(255,120,190,0.6)]" style={{ fontSize: "clamp(19px, 5vw, 26px)" }}>
                {p.done}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
