"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { content } from "@/content";
import { PageHeader, ease } from "./shared";

/** Гэрэлтсэн хэсгийн хувь k (0 = шинэ сар, 1 = тэргэл) — сүүдрийн SVG зам. Сар эргэхгүй, зөвхөн сүүдэр шилжинэ */
function shadowPath(k: number, r: number) {
  const rx = Math.abs(1 - 2 * k) * r;
  const sweep = k < 0.5 ? 0 : 1;
  return `M 0 ${-r} A ${r} ${r} 0 0 0 0 ${r} A ${rx} ${r} 0 0 ${sweep} 0 ${-r} Z`;
}

function addMonths(d: Date, m: number) {
  const x = new Date(d);
  x.setMonth(x.getMonth() + m);
  return x;
}

const fmt = (d: Date) =>
  `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;

// Үе шат бүрийн зөөлөн гэрлийн өнгө: хүйтэн хөхөөс дулаан алтлаг руу
const GLOWS = ["#7d8cff", "#a98bff", "#c9a6ff", "#ffb3d9", "#ffe1a8"];

/** Жижиг сарны дүрс (navigation) */
function MiniMoon({ k, active }: { k: number; active: boolean }) {
  return (
    <svg viewBox="-14 -14 28 28" className="h-7 w-7">
      <circle r="12" fill={active ? "#f6e7c4" : "#d9d2ea"} />
      <path d={shadowPath(k, 12.5)} fill="rgba(12,8,32,0.88)" />
      <circle r="12" fill="none" stroke={active ? "#f6d38f" : "rgba(255,255,255,0.25)"} strokeWidth={active ? 1.6 : 1} />
    </svg>
  );
}

/** Үе солигдох үед саран эргэн тойронд гялалзах одод */
function Twinkles({ seed }: { seed: number }) {
  const pts = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + seed;
        const r = 54 + ((i * 17) % 18);
        return { x: Math.cos(a) * r, y: Math.sin(a) * r, d: (i % 4) * 0.08, s: 8 + (i % 3) * 3 };
      }),
    [seed]
  );
  return (
    <div className="pointer-events-none absolute inset-0">
      {pts.map((p, i) => (
        <motion.span
          key={i}
          className="absolute text-[#fff3d6] [text-shadow:0_0_8px_#ffe1a8]"
          style={{ left: `${50 + p.x}%`, top: `${50 + p.y}%`, fontSize: p.s, marginLeft: -p.s / 2, marginTop: -p.s / 2 }}
          initial={{ opacity: 0, scale: 0.3 }}
          animate={{ opacity: [0, 1, 0], scale: [0.3, 1.2, 0.6] }}
          transition={{ duration: 1.4, delay: p.d, ease: "easeOut" }}
        >
          ✦
        </motion.span>
      ))}
    </div>
  );
}

/** 🌙 Хамт байсан сар бүрийг сарны үе шатаар — саран дээр дарахад дурсамж нээгдэнэ */
export function MoonPhases({ onDockHidden }: { onDockHidden?: (h: boolean) => void }) {
  const m = content.moonPhases;
  const stages = useMemo(() => {
    const since = new Date(`${content.together.since}T00:00:00+08:00`);
    const now = new Date();
    const list: { label: string; date: string }[] = [{ label: "Эхлэл", date: fmt(since) }];
    for (let i = 1; i < 24; i++) {
      const d = addMonths(since, i);
      if (d > now) break;
      list.push({ label: `${i} сар`, date: fmt(d) });
    }
    const days = Math.floor((now.getTime() - since.getTime()) / 86400000);
    list.push({ label: m.today, date: `${days} өдөр` });
    return list;
  }, [m.today]);

  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const [open, setOpen] = useState(false);
  const last = stages.length - 1;
  const k = last === 0 ? 1 : i / last;
  const pick = (arr: readonly unknown[]) => Math.round((i / Math.max(1, last)) * (arr.length - 1));
  const msg = m.messages[pick(m.messages)];
  const memory = m.memories[pick(m.memories)];
  const glow = GLOWS[Math.round(k * (GLOWS.length - 1))];

  useEffect(() => onDockHidden?.(open), [open, onDockHidden]);

  // Эхэндээ автоматаар нэг удаа гүйлгэнэ
  useEffect(() => {
    if (!auto || i >= last) return;
    const t = setTimeout(() => setI((v) => v + 1), i === 0 ? 3400 : 2800);
    return () => clearTimeout(t);
  }, [i, auto, last]);

  const go = (n: number) => {
    setAuto(false);
    setI(Math.max(0, Math.min(last, n)));
  };

  // Хажуу тийш шудрах
  const onSwipe = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -50) go(i + 1);
    else if (info.offset.x > 50) go(i - 1);
  };

  const R = 100;
  return (
    <>
      <PageHeader eyebrow={m.eyebrow} title={m.title} hidden={open} />

      <motion.div
        className="pointer-events-auto absolute inset-x-0 flex touch-pan-y flex-col items-center px-5"
        style={{ top: "clamp(118px, 19vh, 170px)", bottom: "max(13vh, 104px)", gap: "clamp(10px, 2vh, 20px)" }}
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.25}
        onDragEnd={onSwipe}
        animate={{ opacity: open ? 0 : 1 }}
      >
        {/* Сар: маш удаан хөвж, сүүдэр нь шилжинэ */}
        <motion.button
          aria-label="Дурсамж нээх"
          className="relative shrink-0"
          style={{ width: "min(58vw, 30vh, 250px)", height: "min(58vw, 30vh, 250px)" }}
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
          transition={{ opacity: { duration: 1.4, delay: 0.4 }, scale: { duration: 1.4, delay: 0.4, ease }, y: { duration: 6, repeat: Infinity, ease: "easeInOut" } }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => {
            setAuto(false);
            setOpen(true);
          }}
        >
          <motion.div
            className="absolute -inset-[18%] rounded-full"
            animate={{ background: `radial-gradient(circle, ${glow}66 0%, ${glow}22 38%, transparent 68%)` }}
            transition={{ duration: 1.2 }}
          />
          <svg viewBox="-100 -100 200 200" className="relative h-full w-full">
            <defs>
              <clipPath id="moon-clip">
                <circle r={R} />
              </clipPath>
            </defs>
            <image href="/textures/moon.jpg" x={-R * 2.2} y={-R} width={R * 4.4} height={R * 2.2} clipPath="url(#moon-clip)" preserveAspectRatio="xMidYMid slice" />
            <motion.path animate={{ d: shadowPath(k, R + 1) }} transition={{ duration: 1.4, ease }} fill="rgba(12,8,32,0.84)" clipPath="url(#moon-clip)" />
            <motion.circle r={R} fill="none" strokeWidth="1.5" animate={{ stroke: `${glow}aa` }} transition={{ duration: 1.2 }} />
          </svg>
          <Twinkles key={i} seed={i} />
        </motion.button>

        {/* Огноо ба уянгалаг үг */}
        <div className="glass-card w-full max-w-md rounded-2xl px-5 py-4 text-center" style={{ minHeight: "clamp(108px, 15vh, 132px)" }}>
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
              transition={{ duration: 0.6, ease }}
            >
              <p className="font-sans text-[11px] font-medium tracking-[0.35em] text-[#f6d38f]">
                {stages[i].label.toUpperCase()} · {stages[i].date}
              </p>
              <p className="mt-2 whitespace-pre-line font-display italic leading-relaxed text-[#fff5fc]" style={{ fontSize: "clamp(17px, 4.6vw, 22px)" }}>
                {msg}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Сарны дүрстэй timeline */}
        <div className="flex max-w-full items-start gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {stages.map((st, n) => {
            const kk = last === 0 ? 1 : n / last;
            const active = n === i;
            return (
              <button
                key={n}
                onClick={() => go(n)}
                className="flex min-w-[52px] flex-col items-center gap-1 rounded-xl px-1.5 py-1.5 transition"
                style={active ? { background: "rgba(246,211,143,0.12)", boxShadow: "0 0 18px rgba(246,211,143,0.35)" } : undefined}
                aria-label={st.label}
              >
                <MiniMoon k={kk} active={active} />
                <span className={`whitespace-nowrap font-sans text-[9px] tracking-wider ${active ? "text-[#f6d38f]" : "text-starlight/55"}`}>
                  {st.label}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-center font-sans text-[10px] tracking-[0.2em] text-starlight/50">{m.tapHint}</p>
      </motion.div>

      {/* Сарны дурсамж */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="pointer-events-auto absolute inset-0 z-20 flex flex-col items-center justify-center gap-5 px-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.div
              className="relative"
              style={{ width: "min(42vw, 22vh, 180px)", height: "min(42vw, 22vh, 180px)" }}
              initial={{ scale: 0.6, y: 40 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.6, y: 40 }}
              transition={{ duration: 0.9, ease }}
            >
              <div className="absolute -inset-[30%] rounded-full" style={{ background: `radial-gradient(circle, ${glow}88 0%, transparent 65%)` }} />
              <svg viewBox="-100 -100 200 200" className="relative h-full w-full">
                <clipPath id="moon-clip-2">
                  <circle r={R} />
                </clipPath>
                <image href="/textures/moon.jpg" x={-R * 2.2} y={-R} width={R * 4.4} height={R * 2.2} clipPath="url(#moon-clip-2)" preserveAspectRatio="xMidYMid slice" />
                <path d={shadowPath(k, R + 1)} fill="rgba(12,8,32,0.84)" clipPath="url(#moon-clip-2)" />
              </svg>
            </motion.div>
            <motion.div
              className="glass-card w-full max-w-sm rounded-3xl px-6 py-6 text-center"
              initial={{ opacity: 0, y: 30, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.8, delay: 0.2, ease }}
              onClick={(e) => e.stopPropagation()}
            >
              <p className="font-sans text-[10px] tracking-[0.35em] text-[#f6d38f]">
                {stages[i].label.toUpperCase()} · {stages[i].date}
              </p>
              <h3 className="mt-2 font-display text-2xl italic text-[#fff5fc] sm:text-3xl">{memory.title}</h3>
              {memory.photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={memory.photo} alt="" className="mx-auto mt-4 max-h-[26vh] rounded-xl object-cover shadow-[0_10px_30px_rgba(0,0,0,0.4)]" />
              ) : null}
              <p className="mt-3 font-hand text-[24px] leading-snug text-[#fbeaf5]">{memory.text}</p>
              <button
                onClick={() => setOpen(false)}
                className="mt-5 rounded-full border border-white/20 px-5 py-2 font-sans text-[10px] tracking-[0.3em] text-starlight/85 transition hover:border-white/50"
              >
                ← {m.back.toUpperCase()}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
