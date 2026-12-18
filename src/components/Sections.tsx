"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { content } from "@/content";

const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp = {
  hidden: { opacity: 0, y: 24, filter: "blur(8px)" },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 1.2, delay: 0.3 + i * 0.35, ease },
  }),
};

export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-sans text-[10px] md:text-xs uppercase tracking-[0.5em] text-moon/70">
      {children}
    </p>
  );
}

export function GlowButton({
  children,
  onClick,
  className = "",
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <motion.button
      onClick={onClick}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.96 }}
      className={`glass-btn pointer-events-auto group relative overflow-hidden rounded-full px-9 py-3.5 font-sans text-[11px] tracking-[0.38em] text-starlight ${className}`}
    >
      <span className="glass-shine" />
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}

/** Гарчгийг үсэг үсгээр нь зөөлөн бүдэг байдлаас тодруулж гаргана */
export function RevealText({
  text,
  className = "",
  delay = 0,
  as: Tag = "h1",
  charClassName = "",
}: {
  text: string;
  className?: string;
  delay?: number;
  as?: "h1" | "h2" | "p";
  charClassName?: string;
}) {
  let idx = 0;
  const words = text.split(" ");
  return (
    <Tag className={className}>
      {words.map((w, wi) => (
        <span key={wi}>
          <span className="inline-block whitespace-nowrap">
            {Array.from(w).map((ch, ci) => {
              const i = idx++;
              return (
                <motion.span
                  key={ci}
                  className={`inline-block ${charClassName}`}
                  initial={{ opacity: 0, y: 16, filter: "blur(12px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ duration: 1.1, delay: delay + i * 0.045, ease }}
                >
                  {ch}
                </motion.span>
              );
            })}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </Tag>
  );
}

/* ---------- 1. Нүүр ---------- */

export function Welcome({ onEnter, pulses }: { onEnter: () => void; pulses: number }) {
  const w = content.welcome;
  // 3D камер алсаас ойртож ирсний дараа текст гарч ирнэ
  const D = 1.6;
  return (
    <div className="absolute inset-x-0 bottom-[4vh] flex flex-col items-center px-6 text-center sm:bottom-[5vh]">
      {/* Зүрх дээр дарахад гарах мессеж */}
      <div className="pointer-events-none absolute -top-14 left-0 right-0 flex justify-center sm:-top-16">
        <AnimatePresence mode="wait">
          {pulses > 0 && (
            <motion.p
              key={pulses}
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -8], filter: "blur(0px)" }}
              transition={{ duration: 3.2, times: [0, 0.15, 0.75, 1], ease }}
              className="font-display text-lg italic text-[#ffc6e6] [text-shadow:0_0_16px_rgba(255,120,200,0.7)] sm:text-xl"
            >
              {w.pulseMessage}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={D / 0.35}>
        <Eyebrow>{w.eyebrow}</Eyebrow>
      </motion.div>

      <RevealText
        text={w.title}
        delay={D + 0.5}
        className="title-glow mt-3 font-display text-[3.1rem] font-light italic leading-[1.02] sm:text-6xl md:text-7xl 2xl:text-8xl"
        charClassName="title-gradient"
      />

      <motion.div
        variants={fadeUp}
        initial="hidden"
        animate="show"
        custom={(D + 1.1) / 0.35}
        className="mt-4 flex flex-col gap-1 font-display text-base text-starlight/75 sm:text-lg md:text-xl"
      >
        {w.lines.map((l, i) => (
          <p key={i}>{l}</p>
        ))}
      </motion.div>

      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={(D + 1.5) / 0.35} className="mt-7">
        <GlowButton onClick={onEnter}>{w.button}</GlowButton>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: pulses > 0 ? 0 : 0.55 }}
        transition={{ duration: 1.2, delay: pulses > 0 ? 0 : D + 2.2 }}
        className="mt-4 font-sans text-[9px] uppercase tracking-[0.4em] text-moon"
      >
        ♡ {w.heartHint}
      </motion.p>
    </div>
  );
}

/* ---------- 2. Түүний зураг ---------- */

export function Photo() {
  const p = content.photoSection;
  const [glow, setGlow] = useState(false);
  const [missing, setMissing] = useState(false);

  const shine = () => {
    setGlow(true);
    setTimeout(() => setGlow(false), 1800);
  };

  return (
    <div className="flex max-w-xl flex-col items-center gap-8 px-6 text-center">
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0}>
        <Eyebrow>{p.eyebrow}</Eyebrow>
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
          style={{
            background:
              "radial-gradient(circle, rgba(255,150,210,0.55) 0%, rgba(160,130,255,0.35) 40%, transparent 70%)",
          }}
          animate={{ opacity: glow ? 1 : 0.55, scale: glow ? 1.25 : 1 }}
          transition={{ duration: 0.9, ease }}
        />
        <div className="absolute -inset-[6px] animate-spin-slow rounded-full bg-[conic-gradient(from_0deg,#ff9ccc,#a89bff,#7ad7ff,#ff9ccc)] opacity-80 blur-[2px]" />
        <motion.button
          onClick={shine}
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="pointer-events-auto relative h-full w-full overflow-hidden rounded-full border-4 border-night bg-night shadow-[0_0_80px_rgba(190,160,255,0.6)]"
        >
          {missing ? (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#2a1650] to-[#0b0820] p-6 text-starlight/80">
              <span className="text-4xl">🌙</span>
              <span className="font-sans text-[10px] leading-relaxed tracking-wider">
                public/her.jpg
                <br />
                файлд зургаа хийнэ үү
              </span>
            </div>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={content.photo}
              alt="My universe"
              onError={() => setMissing(true)}
              className="h-full w-full object-cover"
            />
          )}
          <motion.div
            className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/50 to-transparent"
            initial={{ x: "-120%" }}
            animate={{ x: glow ? "120%" : "-120%" }}
            transition={{ duration: glow ? 1.2 : 0, ease }}
          />
        </motion.button>
      </motion.div>

      <motion.p
        variants={fadeUp}
        initial="hidden"
        animate="show"
        custom={3}
        className="font-display text-xl italic leading-relaxed text-starlight/90 md:text-2xl"
      >
        “{p.quote}”
      </motion.p>
      <motion.p
        variants={fadeUp}
        initial="hidden"
        animate="show"
        custom={4}
        className="font-sans text-[10px] tracking-[0.3em] text-moon/50"
      >
        {p.tapHint}
      </motion.p>
    </div>
  );
}

export function useTypewriter(text: string, run: boolean, speed = 42) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (n >= text.length) return;
    const ch = text[n];
    const delay = ch === "\n" ? speed * 6 : /[.,—!?]/.test(ch) ? speed * 5 : speed;
    const t = setTimeout(() => setN((v) => v + 1), delay);
    return () => clearTimeout(t);
  }, [n, run, text, speed]);
  return { shown: text.slice(0, n), done: n >= text.length, skip: () => setN(text.length) };
}

/* ---------- 3. Оддын нууц ---------- */

const GREEK = ["α", "β", "γ", "δ", "ε", "ζ"];

/** Од дээр дарахад хөвж гарч ирэх хайрын захиа (glassmorphism card) */
function StarMessage({ index, onClose }: { index: number; onClose: () => void }) {
  const s = content.starsSection;
  const [run, setRun] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setRun(true), 1000);
    return () => clearTimeout(t);
  }, []);
  const { shown, done, skip } = useTypewriter(s.messages[index], run, 48);

  return (
    <motion.div
      className="pointer-events-auto absolute inset-0 flex items-center justify-center px-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 60, rotateX: 18, filter: "blur(14px)" }}
        animate={{ scale: 1, opacity: 1, y: 0, rotateX: 0, filter: "blur(0px)" }}
        exit={{ scale: 0.92, opacity: 0, y: -20, filter: "blur(8px)" }}
        transition={{ duration: 1, delay: 0.35, ease }}
        style={{ transformPerspective: 900 }}
        className="w-full max-w-md"
        onClick={(e) => {
          e.stopPropagation();
          if (!done) skip();
        }}
      >
        {/* Агаарт хөвөх мэт зөөлөн хөдөлгөөн */}
        <motion.div
          animate={{ y: [0, -7, 0] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
          className="glass-card relative overflow-hidden rounded-[28px] px-7 pb-8 pt-7 text-center md:px-10"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[radial-gradient(circle,rgba(255,130,200,0.35),transparent_70%)]" />
          <span className="inline-flex items-center gap-2 rounded-full border border-[#f6d38f]/30 bg-[#f6d38f]/10 px-3 py-1 font-sans text-[10px] font-medium tracking-[0.3em] text-[#f6d38f]">
            ⭐ ОД {String(index + 1).padStart(2, "0")}
          </span>
          <h3 className="mt-4 font-display text-3xl italic text-starlight md:text-4xl">
            <span className="text-[#f6d38f]">{GREEK[index]}</span> · {s.names[index]}
          </h3>
          <div className="mx-auto my-5 flex items-center justify-center gap-3 text-rose/70">
            <span className="h-px w-10 bg-gradient-to-r from-transparent to-rose/50" />
            <span className="text-xs">♡</span>
            <span className="h-px w-10 bg-gradient-to-l from-transparent to-rose/50" />
          </div>
          <p className="min-h-[4.6em] font-hand text-[25px] leading-snug text-[#fbeaf5] md:text-[28px]">
            {shown}
            {!done && (
              <span className="ml-0.5 inline-block h-[0.85em] w-[2px] translate-y-[2px] animate-pulse bg-[#fbeaf5]/80" />
            )}
          </p>
          <motion.button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            animate={{ opacity: done ? 1 : 0.35 }}
            className="mt-6 rounded-full border border-white/15 px-5 py-2 font-sans text-[10px] tracking-[0.35em] text-starlight/80 transition hover:border-white/40 hover:text-starlight"
          >
            ✕ ХААХ
          </motion.button>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** 6 од бүгд нээгдэхэд голд гарах үг */
function Celebration() {
  const s = content.starsSection;
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.span
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: [0.6, 1.15, 1] }}
        transition={{ duration: 1.2, delay: 2.3, ease }}
        className="text-2xl text-rose [text-shadow:0_0_20px_rgba(255,120,190,0.9)]"
      >
        ♡
      </motion.span>
      <RevealText
        as="h2"
        text={s.allOpened}
        delay={2.6}
        className="title-glow mt-2 max-w-[17ch] font-display text-4xl font-light italic leading-tight md:text-[3.4rem]"
        charClassName="title-gradient"
      />
      <motion.span
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: [0.6, 1.15, 1] }}
        transition={{ duration: 1.2, delay: 3.6, ease }}
        className="mt-2 text-2xl text-rose [text-shadow:0_0_20px_rgba(255,120,190,0.9)]"
      >
        ♡
      </motion.span>
    </motion.div>
  );
}

export function StarsSection({
  opened,
  selected,
  celebrate,
  onClose,
}: {
  opened: Set<number>;
  selected: number | null;
  celebrate: boolean;
  onClose: () => void;
}) {
  const s = content.starsSection;
  const total = s.messages.length;
  const all = opened.size >= total;
  const hideChrome = selected !== null || celebrate;
  return (
    <>
      <motion.div
        className="absolute inset-x-0 top-9 flex flex-col items-center gap-3 px-6 text-center md:top-11"
        animate={{ opacity: hideChrome ? 0 : 1, y: hideChrome ? -20 : 0 }}
        transition={{ duration: 0.8, ease }}
      >
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={0}>
          <Eyebrow>{s.eyebrow}</Eyebrow>
        </motion.div>
        <RevealText
          as="h2"
          text={s.title}
          delay={0.6}
          className="font-display text-4xl italic text-starlight text-glow md:text-5xl"
        />
        <motion.p
          variants={fadeUp}
          initial="hidden"
          animate="show"
          custom={3}
          className="max-w-sm font-sans text-[13px] leading-relaxed text-starlight/90 [text-shadow:0_1px_8px_rgba(5,3,15,0.9)] md:text-sm"
        >
          {s.hint}
        </motion.p>
        {/* Явцын pill */}
        <motion.div variants={fadeUp} initial="hidden" animate="show" custom={4}>
          <motion.span
            key={opened.size}
            initial={{ scale: 1.25 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, ease }}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-sans text-[11px] font-medium tracking-[0.2em] backdrop-blur-md ${
              all
                ? "border-rose/60 bg-rose/15 text-[#ffd1ea] shadow-[0_0_24px_rgba(255,126,182,0.45)]"
                : "border-[#f6d38f]/35 bg-[#f6d38f]/10 text-[#f6d38f]"
            }`}
          >
            ✦ {opened.size} / {total}
            {all && " ♡"}
          </motion.span>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {selected !== null && <StarMessage key={selected} index={selected} onClose={onClose} />}
      </AnimatePresence>

      <AnimatePresence>{celebrate && <Celebration key="celebrate" />}</AnimatePresence>

    </>
  );
}

/* ---------- Хамт байсан хугацааны тоолуур ---------- */

function useCountUp(target: number, start: boolean, duration = 2.4) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / (duration * 1000));
      setV(Math.round(target * (1 - Math.pow(1 - p, 4))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, duration]);
  return v;
}

function TogetherCounter({ delay }: { delay: number }) {
  const t = content.together;
  const since = useMemo(() => new Date(`${t.since}T00:00:00+08:00`).getTime(), [t.since]);
  const [now, setNow] = useState(() => Date.now());
  const [started, setStarted] = useState(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const a = setTimeout(() => setStarted(true), delay * 1000);
    const b = setTimeout(() => setLive(true), (delay + 2.5) * 1000);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [delay]);

  // Тоо гүйж дууссаны дараа секунд бүр шинэчлэгдэнэ
  useEffect(() => {
    if (!live) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [live]);

  const diff = Math.max(0, now - since);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor(diff / 3_600_000);
  const seconds = Math.floor(diff / 1000);

  const cDays = useCountUp(days, started);
  const cHours = useCountUp(hours, started);
  const cSeconds = useCountUp(seconds, started);
  const fmt = (n: number) => n.toLocaleString("en-US");

  const items = [
    { v: live ? days : cDays, l: "өдөр", big: true },
    { v: live ? hours : cHours, l: "цаг" },
    { v: live ? seconds : cSeconds, l: "секунд" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 1, delay: delay - 0.3, ease }}
      className="flex flex-col items-center gap-2"
    >
      <p className="font-sans text-[10px] uppercase tracking-[0.45em] text-[#D8C5E8]">♡ {t.label} ♡</p>
      <div className="flex items-stretch gap-2 sm:gap-3">
        {items.map((it, i) => (
          <div
            key={i}
            className={`glass-card flex min-w-[78px] flex-col items-center rounded-2xl px-3 py-2 sm:min-w-[96px] sm:px-4 ${
              it.big ? "shadow-[0_0_40px_rgba(255,126,182,0.35)]" : ""
            }`}
          >
            <span
              className={`font-display tabular-nums leading-none text-starlight ${
                it.big ? "text-3xl text-[#ffd1ea] sm:text-4xl" : "text-xl sm:text-2xl"
              }`}
            >
              {fmt(it.v)}
            </span>
            <span className="mt-1 font-sans text-[9px] uppercase tracking-[0.3em] text-[#D8C5E8]">{it.l}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/* ---------- 5. Төгсгөл ---------- */

export function Finale({ onReplay }: { onReplay: () => void }) {
  const f = content.finale;
  return (
    <div className="absolute inset-x-0 bottom-[4vh] flex flex-col items-center gap-3 px-6 text-center sm:bottom-[5vh] sm:gap-4">
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={2}>
        <Eyebrow>{f.eyebrow}</Eyebrow>
      </motion.div>
      <motion.p
        variants={fadeUp}
        initial="hidden"
        animate="show"
        custom={3}
        className="max-w-xl font-display text-xl italic leading-relaxed text-starlight/85 md:text-2xl"
      >
        “{f.quote}”
      </motion.p>
      <RevealText
        as="h2"
        text={f.title}
        delay={2.0}
        className="font-display text-4xl font-light italic text-starlight text-glow-rose md:text-6xl"
      />
      <motion.p
        variants={fadeUp}
        initial="hidden"
        animate="show"
        custom={6}
        className="font-display text-lg text-starlight/70"
      >
        {f.subtitle}
      </motion.p>
      <TogetherCounter delay={3.2} />
      <motion.div variants={fadeUp} initial="hidden" animate="show" custom={11} className="mt-1">
        <GlowButton onClick={onReplay}>{f.replay}</GlowButton>
      </motion.div>
    </div>
  );
}
