"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Step } from "@/lib/types";
import { Music } from "@/lib/music";
import { content } from "@/content";
import { Finale, GlowButton, StarsSection, Welcome } from "./Sections";
import { Photo } from "./PhotoSection";
import { Letter } from "./LetterSection";

import { detectQuality, type Quality } from "./three/quality";

// 3D хэсэг тусдаа chunk болж, хуудас ачаалагдсаны дараа lazy load хийгдэнэ
const Scene = dynamic(() => import("./Scene"), { ssr: false, loading: () => <UniverseLoader /> });

function UniverseLoader() {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-night">
      <span className="animate-pulse text-3xl text-moon">✦</span>
      <span className="font-sans text-[10px] tracking-[0.4em] text-starlight/40">ЕРТӨНЦИЙГ БҮТЭЭЖ БАЙНА…</span>
    </div>
  );
}

const ORDER: Step[] = ["welcome", "photo", "stars", "letter", "finale"];

export default function Experience() {
  const [step, setStep] = useState<Step>("welcome");
  const [opened, setOpened] = useState<Set<number>>(new Set());
  const [selected, setSelected] = useState<number | null>(null);
  const [musicOn, setMusicOn] = useState(false);
  const [muted, setMuted] = useState(false);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [pulses, setPulses] = useState(0);
  const [celebrate, setCelebrate] = useState(false);
  const [letterDone, setLetterDone] = useState(false);
  const [photoPulse, setPhotoPulse] = useState(0);
  const [photoZoom, setPhotoZoom] = useState(false);
  const music = useRef<Music | null>(null);

  useEffect(() => () => music.current?.stop(), []);

  useEffect(() => {
    setQuality(detectQuality());
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setQuality(detectQuality());
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const go = (s: Step) => {
    setSelected(null);
    setCelebrate(false);
    setLetterDone(false);
    setPhotoZoom(false);
    setStep(s);
  };

  // 6 одыг бүгдийг нь нээж, сүүлчийн захиаг хаасны дараа тусгай animation эхэлнэ
  const total = content.starsSection.messages.length;
  useEffect(() => {
    if (step !== "stars" || celebrate || selected !== null || opened.size < total) return;
    const t = setTimeout(() => setCelebrate(true), 700);
    return () => clearTimeout(t);
  }, [step, celebrate, selected, opened, total]);

  // Дараа нь захидлын хэсэг рүү автоматаар шилжинэ
  useEffect(() => {
    if (!celebrate) return;
    const t = setTimeout(() => go("letter"), 8000);
    return () => clearTimeout(t);
  }, [celebrate]);

  const startMusic = useCallback(() => {
    if (!music.current) music.current = new Music(content.music);
    music.current.start();
    setMusicOn(true);
  }, []);

  const onLetterDone = useCallback(() => setLetterDone(true), []);
  const onPhotoTap = useCallback(() => setPhotoPulse((n) => n + 1), []);

  // Доод талд тогтмол гарч ирэх "Дараах" товч
  const allStars = opened.size >= total;
  const dock: { label: string; hot?: boolean; onClick: () => void } | null =
    step === "photo" && !photoZoom
      ? { label: content.nextButton, onClick: () => go("stars") }
      : step === "stars" && selected === null && !celebrate
        ? { label: content.starsSection.nextButton, hot: allStars, onClick: () => go("letter") }
        : step === "letter" && letterDone
          ? { label: content.nextButton, onClick: () => go("finale") }
          : null;

  const selectStar = useCallback((i: number) => {
    setSelected(i);
    setOpened((prev) => new Set(prev).add(i));
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <main className="fixed inset-0 overflow-hidden bg-night">
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 3 }}
      >
        {quality ? (
          <Scene
            step={step}
            opened={opened}
            selected={selected}
            onSelectStar={selectStar}
            onHeartPulse={() => setPulses((p) => p + 1)}
            celebrate={celebrate}
            photoPulse={photoPulse}
            photoZoom={photoZoom}
            quality={quality}
          />
        ) : (
          <UniverseLoader />
        )}
      </motion.div>


      {/* Текстэн давхарга — 3D шошгоны (z ≤ 5) дээр байрлана */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <AnimatePresence mode="wait">
          <motion.section
            key={step}
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: "blur(10px)", transition: { duration: 0.9 } }}
          >
            {step === "welcome" && <Welcome pulses={pulses} onEnter={() => go("photo")} />}
            {step === "photo" && <Photo onTap={onPhotoTap} onZoomChange={setPhotoZoom} />}
            {step === "stars" && (
              <StarsSection
                opened={opened}
                selected={selected}
                celebrate={celebrate}
                onClose={() => setSelected(null)}
              />
            )}
            {step === "letter" && <Letter onOpen={startMusic} onDone={onLetterDone} />}
            {step === "finale" && (
              <Finale
                onReplay={() => {
                  setOpened(new Set());
                  go("welcome");
                }}
              />
            )}
          </motion.section>
        </AnimatePresence>
      </div>

      {/* Дараах товч — үргэлж дэлгэцийн доод талд */}
      <div className="pointer-events-none absolute inset-x-0 bottom-[max(1.75rem,env(safe-area-inset-bottom))] z-20 flex justify-center">
        <AnimatePresence mode="wait">
          {dock && (
            <motion.div
              key={`${step}-${dock.label}`}
              initial={{ opacity: 0, y: 36, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 24, filter: "blur(6px)", transition: { duration: 0.4 } }}
              transition={{ duration: 0.9, delay: step === "letter" ? 0.3 : 1.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                animate={dock.hot ? { scale: [1, 1.045, 1] } : { scale: 1 }}
                transition={dock.hot ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : {}}
              >
                <GlowButton onClick={dock.onClick} className={dock.hot ? "glass-btn-hot" : ""}>
                  {dock.label}
                </GlowButton>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Явцын цэгүүд */}
      <div className="pointer-events-none absolute left-1/2 top-4 flex -translate-x-1/2 gap-2">
        {ORDER.map((s) => (
          <span
            key={s}
            className={`h-1 rounded-full transition-all duration-700 ${
              s === step ? "w-6 bg-starlight/80" : "w-1.5 bg-starlight/25"
            }`}
          />
        ))}
      </div>

      {/* Хөгжмийн товч */}
      {musicOn && (
        <button
          onClick={() => setMuted(music.current?.toggleMute() ?? false)}
          className="absolute bottom-5 right-5 rounded-full border border-white/20 bg-white/5 px-3 py-2 font-sans text-xs text-starlight/70 backdrop-blur-md transition hover:text-starlight"
          aria-label="Toggle music"
        >
          {muted ? "♪ off" : "♪ on"}
        </button>
      )}
    </main>
    </MotionConfig>
  );
}
