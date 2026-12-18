"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { content } from "@/content";

const ease = [0.22, 1, 0.36, 1] as const;

// Өнгөний палитр
const C = {
  envelope: "#F7DCE8",
  seal: "#E83F87",
  text: "#FFF5FC",
  secondary: "#D8C5E8",
  glow: "#A76BE8",
  night: "27,16,53", // #1B1035
};

/**
 * idle      — дугтуй хөвж, лац зөөлөн гэрэлтэнэ
 * breaking  — лац дээр дарахад гэрлийн бөөмс тархаж, лац алга болно
 * opening   — дээд таг аажмаар нээгдэнэ
 * rising    — захиа дугтуйнаас дээш гарна
 * reading   — захиа том болж, текст аажмаар тодорно
 * closing   — захиа дугтуй руугаа буцаж ороод таг хаагдана
 */
type Phase = "idle" | "breaking" | "opening" | "rising" | "reading" | "closing";

/* ---------- Лац дээр дарахад тархах гэрлийн бөөмс ---------- */

function Sparks() {
  const sparks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2 + Math.random() * 0.3;
        const r = 50 + Math.random() * 70;
        return {
          x: Math.cos(a) * r,
          y: Math.sin(a) * r,
          s: 3 + Math.random() * 5,
          c: ["#fff5fc", "#ffc2dd", "#E83F87", "#d7b8ff"][i % 4],
          d: Math.random() * 0.15,
        };
      }),
    []
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2">
      {sparks.map((p, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full"
          style={{
            width: p.s,
            height: p.s,
            marginLeft: -p.s / 2,
            marginTop: -p.s / 2,
            background: p.c,
            boxShadow: `0 0 ${p.s * 3}px ${p.c}`,
          }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: p.x, y: p.y, opacity: 0, scale: 0.3 }}
          transition={{ duration: 1.1, delay: p.d, ease: "easeOut" }}
        />
      ))}
      <motion.span
        className="absolute -ml-10 -mt-10 h-20 w-20 rounded-full border-2"
        style={{ borderColor: "rgba(255,190,220,0.8)" }}
        initial={{ scale: 0.4, opacity: 1 }}
        animate={{ scale: 2.6, opacity: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
    </div>
  );
}

/* ---------- Зүрхэн лац (subtle 3D) ---------- */

function Seal({ phase, onClick }: { phase: Phase; onClick: () => void }) {
  const gone = phase !== "idle" && phase !== "breaking";
  return (
    <div className="absolute left-1/2 top-[58%] z-40 -translate-x-1/2 -translate-y-1/2">
      {phase === "breaking" && <Sparks />}
      <motion.button
        aria-label="Захиаг нээх"
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
        className="seal relative flex h-14 w-14 items-center justify-center rounded-full sm:h-16 sm:w-16"
        initial={false}
        animate={
          phase === "breaking"
            ? { scale: [1, 1.22, 0], opacity: [1, 1, 0] }
            : gone
              ? { scale: 0, opacity: 0 }
              : { scale: 1, opacity: 1 }
        }
        transition={
          phase === "breaking"
            ? { duration: 0.6, times: [0, 0.45, 1], ease }
            : { duration: 0.6, delay: phase === "idle" ? 0.9 : 0, ease }
        }
        whileHover={phase === "idle" ? { scale: 1.08 } : undefined}
        whileTap={phase === "idle" ? { scale: 0.94 } : undefined}
      >
        <span className="seal-ring absolute inset-[5px] rounded-full" />
        <span className="relative text-xl leading-none sm:text-2xl" style={{ color: "#ffe1ee", textShadow: "0 1px 0 rgba(255,255,255,0.45), 0 -1px 1px rgba(120,10,50,0.6)" }}>
          ❤
        </span>
      </motion.button>
    </div>
  );
}

/* ---------- Дугтуй ---------- */

function Envelope({ phase, onOpen }: { phase: Phase; onOpen: () => void }) {
  const flapOpen = phase === "opening" || phase === "rising" || phase === "closing";
  const paperUp = phase === "rising" || phase === "closing";

  return (
    <motion.div
      className="relative"
      animate={phase === "idle" ? { y: [0, -7, 0] } : { y: 0 }}
      transition={phase === "idle" ? { duration: 5, repeat: Infinity, ease: "easeInOut" } : { duration: 0.6 }}
    >
      <motion.div
        role="button"
        tabIndex={0}
        aria-label="Захиаг нээх"
        onClick={() => phase === "idle" && onOpen()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && phase === "idle" && onOpen()}
        className={`envelope pointer-events-auto relative aspect-[3/2] w-[82vw] max-w-[380px] [perspective:1100px] ${phase === "idle" ? "cursor-pointer" : ""}`}
        initial={false}
        animate={{ y: phase === "rising" ? 46 : 0 }}
        transition={{ duration: 0.9, ease }}
      >
        {/* Ард тал (дотор) */}
        <div className="absolute inset-0 rounded-[14px] bg-gradient-to-b from-[#ECC3D6] to-[#E4B6CB] shadow-[inset_0_12px_26px_rgba(120,40,90,0.28)]" />

        {/* Дотор байгаа захиа */}
        <motion.div
          className="paper absolute inset-x-[7%] top-[6%] h-[86%] rounded-md shadow-[0_4px_14px_rgba(90,30,70,0.18)]"
          initial={false}
          animate={{ y: paperUp ? "-64%" : "0%" }}
          transition={{ duration: 0.9, ease, delay: paperUp ? 0 : 0 }}
        >
          <div className="flex h-full flex-col gap-[9%] px-[12%] pt-[12%]">
            <span className="h-[3px] w-1/3 rounded bg-[#e8c6d6]" />
            <span className="h-[3px] w-4/5 rounded bg-[#f0d8e3]" />
            <span className="h-[3px] w-3/4 rounded bg-[#f0d8e3]" />
            <span className="self-end text-xs text-[#E83F87]/60">♡</span>
          </div>
        </motion.div>

        {/* Урд халаас — хажуу болон доод нугалаас, ирмэгт зөөлөн сүүдэртэй */}
        <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[14px]">
          <div className="fold absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-r from-[#FBE7EF] to-[#F3D2E0]" style={{ clipPath: "polygon(0 0, 52% 56%, 0 100%)" }} />
          </div>
          <div className="fold absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-l from-[#F7DCE8] to-[#EFC9DA]" style={{ clipPath: "polygon(100% 0, 48% 56%, 100% 100%)" }} />
          </div>
          <div className="fold-up absolute inset-0">
            <div className="absolute inset-0 bg-gradient-to-t from-[#F7DCE8] to-[#FCEBF2]" style={{ clipPath: "polygon(0 100%, 50% 47%, 100% 100%)" }} />
          </div>
          {/* Цаасан гадаргуугийн гялбаа */}
          <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.35)_0%,transparent_35%,transparent_70%,rgba(255,255,255,0.15)_100%)]" />
        </div>

        {/* Дээд таг */}
        <motion.div
          className="absolute inset-x-0 top-0 h-[58%] origin-top [transform-style:preserve-3d]"
          initial={false}
          animate={{ rotateX: flapOpen ? 180 : 0, zIndex: flapOpen ? 1 : 30 }}
          transition={{
            rotateX: { duration: phase === "opening" ? 1.0 : 0.8, ease, delay: phase === "idle" ? 0.55 : 0 },
            zIndex: { duration: 0, delay: flapOpen ? 0.45 : phase === "idle" ? 0.55 : 0 },
          }}
        >
          <div className="fold absolute inset-0 [backface-visibility:hidden]">
            <div className="absolute inset-0 bg-gradient-to-b from-[#FCEAF1] to-[#F1CCDC]" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
          </div>
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateX(180deg)]">
            <div className="absolute inset-0 bg-gradient-to-t from-[#EBC0D3] to-[#E6B6CB]" style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
          </div>
        </motion.div>

        <Seal phase={phase} onClick={onOpen} />
      </motion.div>
    </motion.div>
  );
}

/* ---------- Текст аажмаар тодорно ---------- */

function SoftText({ text, instant, onDone }: { text: string; instant: boolean; onDone: () => void }) {
  const paragraphs = useMemo(() => text.split("\n"), [text]);
  const total = useMemo(() => text.split(/\s+/).filter(Boolean).length, [text]);
  // Урт захидал удаан хүлээлгэхгүйн тулд үг тодрох хурдыг тохируулна
  const STEP = total > 200 ? 0.026 : 0.045;

  useEffect(() => {
    const t = setTimeout(onDone, instant ? 400 : (0.8 + total * STEP + 0.6) * 1000);
    return () => clearTimeout(t);
  }, [instant, total, onDone]);

  let idx = 0;
  return (
    <div className="font-hand text-[21px] leading-[1.5] text-[#4a2c3a] sm:text-[25px]">
      {paragraphs.map((raw, pi) => {
        // **...** гэсэн мөрийг онцолно
        const bold = /^\*\*.*\*\*$/.test(raw.trim());
        const para = bold ? raw.trim().slice(2, -2) : raw;
        return (
        <p
          key={pi}
          className={para.trim() === "" ? "h-[0.8em]" : bold ? "my-1 font-semibold text-[#a3245f] [text-shadow:0_0_14px_rgba(255,140,190,0.35)]" : ""}
        >
          {para
            .split(" ")
            .filter(Boolean)
            .map((w, wi) => {
              const i = idx++;
              return (
                <motion.span
                  key={wi}
                  className="inline-block"
                  initial={{ opacity: 0, y: 5, filter: "blur(6px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: instant ? 0.3 : 0.8, delay: instant ? 0 : 0.8 + i * STEP, ease }}
                >
                  {w}&nbsp;
                </motion.span>
              );
            })}
        </p>
        );
      })}
    </div>
  );
}

/* ---------- Хэсэг бүхэлдээ ---------- */

export function Letter({ onOpen, onDone }: { onOpen: () => void; onDone: () => void }) {
  const l = content.letter as typeof content.letter & { signature?: string; from?: string };
  const [phase, setPhase] = useState<Phase>("idle");
  const [instant, setInstant] = useState(false);
  const timers = useRef<number[]>([]);
  const schedule = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Гарын үсэг байхгүй байсан ч ажиллана
  const sign = [l.signature, l.from].filter(Boolean).join("\n");
  const full = [l.greeting, l.body, sign].filter(Boolean).join("\n\n");

  const open = () => {
    if (phase !== "idle") return;
    onOpen();
    setInstant(false);
    setPhase("breaking");
    schedule(() => setPhase("opening"), 600);
    schedule(() => setPhase("rising"), 1550);
    schedule(() => setPhase("reading"), 2500);
  };

  const close = () => {
    setPhase("closing");
    schedule(() => setPhase("idle"), 1300);
  };

  const reading = phase === "reading";
  const dimmed = phase !== "idle";

  return (
    <>
      {/* Background зөөлөн бүдгэрнэ */}
      <motion.div
        className="absolute inset-0"
        style={{ background: `radial-gradient(ellipse at center, rgba(${C.night},0.35), rgba(${C.night},0.85))` }}
        initial={{ opacity: 0 }}
        animate={{ opacity: dimmed ? 0.75 : 0 }}
        transition={{ duration: 1.6 }}
      />

      {/* Дугтуйн ард зөөлөн нил ягаан spotlight */}
      <motion.div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[120vw] max-h-[720px] w-[120vw] max-w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: `radial-gradient(circle, rgba(167,107,232,0.34) 0%, rgba(167,107,232,0.12) 35%, transparent 65%)` }}
        animate={{ opacity: [0.75, 1, 0.75], scale: reading ? 1.15 : 1 }}
        transition={{ opacity: { duration: 6, repeat: Infinity, ease: "easeInOut" }, scale: { duration: 1.2 } }}
      />

      <AnimatePresence mode="wait">
        {!reading ? (
          <motion.div
            key="envelope-view"
            className="relative flex flex-col items-center px-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: 50, transition: { duration: 0.5, ease } }}
          >
            <motion.div
              className="flex flex-col items-center gap-2 text-center"
              initial={{ opacity: 0, y: 16, filter: "blur(8px)" }}
              animate={{ opacity: dimmed ? 0 : 1, y: dimmed ? -10 : 0, filter: "blur(0px)" }}
              transition={{ duration: dimmed ? 0.6 : 1.2, delay: dimmed ? 0 : 0.3, ease }}
            >
              <p className="font-sans text-[10px] uppercase tracking-[0.5em] sm:text-xs" style={{ color: C.secondary }}>
                {l.eyebrow}
              </p>
              <p className="font-display text-lg italic sm:text-xl" style={{ color: C.text }}>
                {l.subtitle}
              </p>
            </motion.div>

            <motion.div
              className="mt-12 sm:mt-14"
              initial={{ opacity: 0, y: 40, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.3, delay: 0.5, ease }}
            >
              <Envelope phase={phase} onOpen={open} />
            </motion.div>

            <motion.p
              className="mt-12 font-sans text-[11px] tracking-[0.2em] sm:text-xs"
              style={{ color: C.secondary }}
              initial={{ opacity: 0 }}
              animate={{ opacity: dimmed ? 0 : 0.9 }}
              transition={{ duration: 1, delay: dimmed ? 0 : 1.4 }}
            >
              {l.envelopeHint}
            </motion.p>
          </motion.div>
        ) : (
          <motion.div
            key="letter-view"
            className="pointer-events-auto relative mx-4 mb-20 w-full max-w-[580px]"
            style={{ transformPerspective: 1200 }}
            initial={{ opacity: 0, y: 150, scale: 0.62, rotateX: 32 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
            exit={{ opacity: 0, y: 160, scale: 0.6, rotateX: 28, transition: { duration: 0.7, ease } }}
            transition={{ duration: 1.3, ease }}
          >
            <div
              className="paper relative max-h-[68vh] overflow-y-auto rounded-2xl px-6 pb-8 pt-10 shadow-[0_30px_90px_rgba(10,4,30,0.55),0_0_80px_rgba(232,63,135,0.25)] sm:max-h-[72vh] sm:px-12 sm:pt-12"
              onClick={() => setInstant(true)}
            >
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  close();
                }}
                aria-label={l.closeButton}
                className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-[#8a5a72] transition hover:bg-[#E83F87]/10 hover:text-[#E83F87]"
              >
                ✕
              </button>
              <SoftText text={full} instant={instant} onDone={onDone} />
              <div className="mt-8 flex justify-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    close();
                  }}
                  className="rounded-full border border-[#E83F87]/30 px-5 py-2 font-sans text-[10px] tracking-[0.3em] text-[#9b5577] transition hover:border-[#E83F87]/60 hover:bg-[#E83F87]/5"
                >
                  💌 {l.closeButton.toUpperCase()}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
