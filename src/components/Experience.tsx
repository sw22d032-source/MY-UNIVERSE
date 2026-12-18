"use client";

import dynamic from "next/dynamic";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { ORDER, nextOf, type Step } from "@/lib/types";
import { Music } from "@/lib/music";
import { content } from "@/content";
import { Finale, GlowButton, StarsSection, Welcome } from "./Sections";
import { Photo } from "./PhotoSection";
import { Letter } from "./LetterSection";
import { NamePage } from "./pages/NamePage";
import { TwoStars } from "./pages/TwoStars";
import { Reasons } from "./pages/Reasons";
import { MoonPhases } from "./pages/MoonPhases";
import { HeartJar } from "./pages/HeartJar";
import { HeartPuzzle } from "./pages/HeartPuzzle";
import { MoodPage } from "./pages/MoodPage";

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
  const [nextBurst, setNextBurst] = useState(0);
  // Хуудсууд "Дараах" товчийг түр нууж (захидал нээлттэй үед) эсвэл гэрэлтүүлж (дуусгасан үед) болно
  const [dockHidden, setDockHidden] = useState(false);
  const [dockHot, setDockHot] = useState(false);

  // Хамгаалалт: аль нэг хуудасны гарах animation гацвал шинэ хуудас гарч ирэхгүй болдог.
  // 1.6 секундэд шинэ хуудас гараагүй бол AnimatePresence-ийг шинээр эхлүүлнэ.
  const [presenceKey, setPresenceKey] = useState(0);
  const mountedStep = useRef<Step | null>(null);
  useEffect(() => {
    const t = setTimeout(() => {
      if (mountedStep.current !== step) setPresenceKey((k) => k + 1);
    }, 1600);
    return () => clearTimeout(t);
  }, [step]);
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
    setDockHidden(false);
    setDockHot(false);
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
    const t = setTimeout(() => go(nextOf("stars")), 8000);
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
  const dock: { label: string; hot?: boolean; onClick: () => void } | null = (() => {
    const next = () => go(nextOf(step));
    switch (step) {
      case "welcome":
      case "finale":
        return null; // эдгээр хуудас өөрийн товчтой
      case "photo":
        return photoZoom ? null : { label: content.nextButton, onClick: next };
      case "stars":
        return selected === null && !celebrate
          ? { label: content.starsSection.nextButton, hot: allStars, onClick: next }
          : null;
      case "letter":
        return letterDone ? { label: content.nextButton, onClick: next } : null;
      default:
        return dockHidden ? null : { label: content.nextButton, hot: dockHot, onClick: next };
    }
  })();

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
        <AnimatePresence mode="wait" key={presenceKey}>
          <motion.section
            key={step}
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onAnimationStart={() => {
              mountedStep.current = step;
            }}
            exit={{ opacity: 0, filter: "blur(10px)", transition: { duration: 0.9 } }}
          >
            {step === "welcome" && <Welcome pulses={pulses} onEnter={() => go(nextOf("welcome"))} />}
            {step === "name" && <NamePage />}
            {step === "twoStars" && <TwoStars />}
            {step === "reasons" && <Reasons />}
            {step === "moon" && <MoonPhases onDockHidden={setDockHidden} />}
            {step === "jar" && <HeartJar onDockHidden={setDockHidden} onDockHot={setDockHot} />}
            {step === "puzzle" && <HeartPuzzle onDockHot={setDockHot} />}
            {step === "mood" && <MoodPage />}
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
              transition={{ duration: 0.9, delay: step === "letter" ? 0.3 : step === "name" ? 5 : 1.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <motion.div
                animate={dock.hot ? { scale: [1, 1.045, 1] } : { scale: 1 }}
                transition={dock.hot ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } : {}}
              >
                <div className="relative">
                  <GlowButton
                    onClick={() => {
                      // Дарахад оддын жижиг дэлбэрэлт гараад дараа нь шилжинэ (давхар дарахаас сэргийлнэ)
                      if (Date.now() - nextBurst < 600) return;
                      setNextBurst(Date.now());
                      const go = dock.onClick;
                      setTimeout(go, 260);
                    }}
                    className={`next-btn ${dock.hot ? "glass-btn-hot" : ""}`}
                  >
                    {dock.label}
                  </GlowButton>
                  <AnimatePresence>
                    {nextBurst > 0 && (
                      <motion.span key={nextBurst} className="pointer-events-none absolute left-1/2 top-1/2" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.9 }}>
                        {Array.from({ length: 10 }, (_, i) => {
                          const a = (i / 10) * Math.PI * 2;
                          return (
                            <motion.span
                              key={i}
                              className="absolute -ml-1 -mt-2 text-xs text-[#ffe1a8] [text-shadow:0_0_8px_#ffd27a]"
                              initial={{ x: 0, y: 0, scale: 0.4 }}
                              animate={{ x: Math.cos(a) * 90, y: Math.sin(a) * 40, scale: 1 }}
                              transition={{ duration: 0.7, ease: "easeOut" }}
                            >
                              ✦
                            </motion.span>
                          );
                        })}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>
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
