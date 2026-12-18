"use client";

import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { content } from "@/content";
import { MiniHearts, PageHeader, ease } from "./shared";

type NoteType = keyof typeof content.jar.types;
const typeOf = (t: string) => content.jar.types[(t in content.jar.types ? t : "love") as NoteType];
const EMOJI: Record<string, string> = { love: "💗", memory: "💜", surprise: "💛", secret: "🤍" };

/** Зүрхний хэлбэрийн цэгүүд (савны доторх 0..100% координатаар) */
const HEART_PTS = Array.from({ length: 18 }, (_, i) => {
  const t = (i / 18) * Math.PI * 2;
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return { x: 50 + x * 2, y: 56 - y * 2 };
});

/** 🫙 Зүрхний сав: дарахад таг нээгдэж, санамсаргүй нэг захидал дээш хөвж дэлгэгдэнэ */
export function HeartJar({ onDockHidden, onDockHot }: { onDockHidden?: (h: boolean) => void; onDockHot?: (h: boolean) => void }) {
  const j = content.jar;
  const total = j.notes.length;
  // Захидлуудыг санамсаргүй дарааллаар гаргана
  const order = useMemo(() => {
    const a = j.notes.map((_, n) => n);
    for (let n = a.length - 1; n > 0; n--) {
      const r = Math.floor(Math.random() * (n + 1));
      [a[n], a[r]] = [a[r], a[n]];
    }
    return a;
  }, [j.notes]);

  const [opened, setOpened] = useState<number[]>([]);
  const [current, setCurrent] = useState<number | null>(null);
  const [pulling, setPulling] = useState(false);
  const shake = useAnimationControls();
  const left = total - opened.length;
  const done = left <= 0;
  const lidOpen = pulling || current !== null;

  useEffect(() => onDockHidden?.(current !== null), [current, onDockHidden]);
  useEffect(() => onDockHot?.(done), [done, onDockHot]);

  // Савны доторх цааснууд ба алтлаг одод
  const papers = useMemo(
    () =>
      order.map((n, i) => ({
        n,
        x: 14 + ((i * 37) % 62),
        y: 34 + ((i * 53) % 46),
        r: ((i * 47) % 80) - 40,
        d: (i % 4) * 0.4,
      })),
    [order]
  );
  const sparks = useMemo(
    () => Array.from({ length: 18 }, (_, i) => ({ x: 12 + ((i * 41) % 76), y: 22 + ((i * 29) % 66), d: (i % 6) * 0.5 })),
    []
  );

  const pull = async () => {
    if (current !== null || pulling) return;
    if (done) {
      shake.start({ rotate: [0, -3, 3, 0], transition: { duration: 0.5 } });
      return;
    }
    setPulling(true);
    await shake.start({ rotate: [0, -6, 6, -4, 4, 0], transition: { duration: 0.55 } });
    const next = order[opened.length];
    setOpened((o) => [...o, next]);
    setCurrent(next);
    setPulling(false);
  };

  const note = current !== null ? j.notes[current] : null;
  const nt = note ? typeOf(note.type) : null;
  const jarH = "min(62vw, 36vh, 320px)";

  return (
    <>
      <PageHeader eyebrow={j.eyebrow} title={j.title} hint={done ? undefined : j.hint} hidden={current !== null} />

      <div
        className="absolute inset-x-0 flex flex-col items-center px-5"
        style={{ top: "clamp(150px, 24vh, 200px)", gap: "clamp(10px, 2vh, 18px)" }}
      >
        {/* Сав */}
        <motion.button
          aria-label="Зүрхний сав"
          className="pointer-events-auto relative"
          style={{ height: jarH, width: `calc(${jarH} * 0.72)`, originY: 1 }}
          animate={shake}
          onClick={pull}
          whileHover={{ scale: 1.02 }}
        >
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: [0, -6, 0] }}
            transition={{ opacity: { duration: 1.2, delay: 0.4 }, y: { duration: 5, repeat: Infinity, ease: "easeInOut" } }}
          >
            {/* Таг — зөөлөн нээгдэнэ */}
            <motion.div
              className="absolute left-1/2 top-0 z-10 h-[9%] w-[64%] rounded-md bg-gradient-to-b from-[#f7dc9e] via-[#e0b56c] to-[#a8793a] shadow-[0_4px_12px_rgba(0,0,0,0.4)]"
              style={{ x: "-50%", originX: 0.1, originY: 1 }}
              animate={lidOpen ? { rotate: -24, y: -18 } : { rotate: 0, y: 0 }}
              transition={{ duration: 0.45, ease }}
            >
              <span className="absolute inset-x-[8%] top-[30%] h-px bg-white/40" />
            </motion.div>
            <div className="absolute left-1/2 top-[8%] h-[5%] w-[58%] -translate-x-1/2 rounded-b-md border-x border-b border-white/30 bg-white/15" />

            {/* Шилэн бие */}
            <div className="jar-glass absolute inset-x-0 bottom-0 top-[12%] overflow-hidden rounded-[42px]">
              {papers
                .filter((p) => !opened.includes(p.n))
                .map((p) => {
                  const t = typeOf(j.notes[p.n].type);
                  return (
                    <motion.div
                      key={p.n}
                      className="absolute h-[9%] w-[22%] rounded-sm"
                      style={{ left: `${p.x}%`, top: `${p.y}%`, background: t.paper, boxShadow: `0 0 12px ${t.glow}aa` }}
                      animate={{ y: [0, -7, 0], rotate: [p.r, p.r + 10, p.r] }}
                      transition={{ duration: 3.2 + p.d, repeat: Infinity, ease: "easeInOut", delay: p.d }}
                      exit={{ y: -200, opacity: 0 }}
                    >
                      <span className="absolute inset-x-0 top-1/2 h-px bg-black/10" />
                    </motion.div>
                  );
                })}

              {/* Алтлаг одод — бүгд нээгдэхэд зүрх болж нийлнэ */}
              {sparks.map((s, i) => {
                const h = HEART_PTS[i % HEART_PTS.length];
                return (
                  <motion.span
                    key={i}
                    className="absolute h-1.5 w-1.5 rounded-full bg-[#ffe7a8] shadow-[0_0_8px_3px_rgba(255,215,140,0.75)]"
                    animate={
                      done
                        ? { left: `${h.x}%`, top: `${h.y}%`, opacity: 1, scale: 1.3 }
                        : { left: `${s.x}%`, top: [`${s.y}%`, `${s.y - 6}%`, `${s.y}%`], opacity: [0.3, 1, 0.3], scale: 1 }
                    }
                    transition={done ? { duration: 1.6, delay: i * 0.04, ease } : { duration: 4 + s.d, repeat: Infinity, delay: s.d }}
                  />
                );
              })}

              {/* Шилний гэрлийн тусгал */}
              <div className="absolute left-[10%] top-[6%] h-[70%] w-[9%] rounded-full bg-gradient-to-b from-white/45 to-white/0 blur-[1px]" />
              <div className="absolute right-[14%] top-[10%] h-[30%] w-[4%] rounded-full bg-white/20" />
              <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-[#ff7eb6]/20 to-transparent" />
            </div>
          </motion.div>
        </motion.button>

        {/* Явц */}
        <div className="flex flex-col items-center gap-2">
          <p className="font-sans text-[12px] tracking-[0.15em] text-[#fff5fc]/90">
            {j.progress}: <span className="text-[#f6d38f]">{opened.length}/{total}</span>
          </p>
          <div className="flex gap-1.5">
            {order.map((n, i) => {
              const on = opened.includes(n);
              const t = typeOf(j.notes[n].type);
              return (
                <span
                  key={i}
                  className="h-2 w-2 rounded-full transition-all duration-500"
                  style={on ? { background: t.glow, boxShadow: `0 0 8px ${t.glow}` } : { background: "rgba(255,255,255,0.2)" }}
                />
              );
            })}
          </div>
        </div>

        {/* Нээсэн тэмдэглэлүүдийг дахин унших, дахин нээх */}
        {opened.length > 0 && !done && (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={pull}
            className="pointer-events-auto rounded-full border border-[#f6d38f]/40 bg-[#f6d38f]/10 px-4 py-2 font-sans text-[11px] tracking-[0.15em] text-[#f6d38f] transition hover:bg-[#f6d38f]/20"
          >
            💌 {j.again}
          </motion.button>
        )}
        {opened.length > 0 && (
          <div className="pointer-events-auto flex max-w-[92vw] flex-wrap justify-center gap-1.5">
            {opened.map((n) => (
              <button
                key={n}
                onClick={() => setCurrent(n)}
                className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-sm transition hover:border-white/40"
                aria-label={j.opened}
              >
                {EMOJI[j.notes[n].type] ?? "💌"}
              </button>
            ))}
          </div>
        )}

        <AnimatePresence>
          {done && current === null && (
            <motion.div
              className="glass-card mt-1 max-w-sm rounded-2xl px-5 py-3 text-center"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 1.2, ease }}
            >
              <p className="font-display italic text-[#ffd1ea]" style={{ fontSize: "clamp(17px, 4.4vw, 21px)" }}>
                {j.done}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Дэлгэгдсэн захидал — хаахад савандаа буцаж орно */}
      <AnimatePresence>
        {note && nt && (
          <motion.div
            key={current}
            className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center px-6"
            onClick={() => setCurrent(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
          >
            <motion.div
              className="relative w-full max-w-sm rounded-xl px-7 pb-7 pt-9 text-center shadow-[0_20px_70px_rgba(10,4,30,0.6)]"
              style={{
                background: `radial-gradient(circle at 20% 10%, rgba(255,255,255,0.7), transparent 50%), ${nt.paper}`,
                boxShadow: `0 20px 70px rgba(10,4,30,0.6), 0 0 50px ${nt.glow}88`,
                originY: 0,
              }}
              initial={{ y: 170, scale: 0.22, scaleY: 0.08, rotate: -14 }}
              animate={{ y: 0, scale: 1, scaleY: 1, rotate: -1.5 }}
              exit={{ y: 190, scale: 0.2, scaleY: 0.1, rotate: 10, opacity: 0.4 }}
              transition={{ duration: 0.9, ease }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setCurrent(null)}
                aria-label={j.close}
                className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full text-[#7a4a62] transition hover:bg-black/5"
              >
                ✕
              </button>
              <MiniHearts count={10} spread={150} />
              <span className="inline-block rounded-full bg-white/60 px-3 py-1 font-sans text-[10px] tracking-[0.2em] text-[#7a4a62]">{nt.label}</span>
              <p className="mt-4 font-hand leading-snug text-[#4a2c3a]" style={{ fontSize: "clamp(24px, 6.6vw, 30px)" }}>
                {note.text}
              </p>
              <button
                onClick={() => setCurrent(null)}
                className="mt-6 rounded-full border border-[#7a4a62]/30 px-5 py-2 font-sans text-[10px] tracking-[0.3em] text-[#7a4a62] transition hover:bg-white/40"
              >
                {j.close.toUpperCase()}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
