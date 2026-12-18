"use client";

import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor, Sparkles } from "@react-three/drei";
import { Suspense, lazy, useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import type { Step } from "@/lib/types";
import { makeFlareTexture, makeGlowTexture, makeRingTexture } from "./three/assets";
import { CameraRig } from "./three/CameraRig";
import { Burst, Constellation, useStarPositions } from "./three/Constellation";
import { HeartOfStars, OrbitStars } from "./three/Extras";
import { Moon } from "./three/Moon";
import { PulseHeart } from "./three/PulseHeart";
import { NameStars } from "./three/NameStars";
import { QualityContext, type Quality } from "./three/quality";
import { Galaxies, NebulaLayers, NebulaSky, ShootingStars, StarField } from "./three/Space";

const Effects = lazy(() => import("./three/Effects"));

type Props = {
  step: Step;
  opened: Set<number>;
  selected: number | null;
  onSelectStar: (i: number) => void;
  onHeartPulse?: () => void;
  celebrate: boolean;
  photoPulse: number;
  photoZoom: boolean;
  quality: Quality;
};

function Universe({ step, opened, selected, onSelectStar, onHeartPulse, celebrate, photoPulse, photoZoom, quality }: Props) {
  const glow = useMemo(makeGlowTexture, []);
  const flare = useMemo(makeFlareTexture, []);
  const ring = useMemo(makeRingTexture, []);
  const positions = useStarPositions();
  const [burst, setBurst] = useState<{ p: THREE.Vector3; k: number } | null>(null);

  useEffect(() => {
    if (step !== "stars") setBurst(null);
  }, [step]);

  // Бүх од нээгдэж зүрх зурагдаж дуусахад голд нь гэрэл дэлбэрнэ
  useEffect(() => {
    if (!celebrate) return;
    const t = setTimeout(() => setBurst({ p: new THREE.Vector3(0, 0.3, 0), k: Date.now() }), 2400);
    return () => clearTimeout(t);
  }, [celebrate]);

  const select = (i: number) => {
    setBurst({ p: positions[i].clone(), k: Date.now() });
    onSelectStar(i);
  };

  const focus = step === "stars" && selected !== null ? positions[selected] : null;
  const low = quality.low;
  // HTML голлосон хуудсуудад background-ийг тайвшруулна
  const calm = ["letter", "moon", "jar", "puzzle", "mood"].includes(step);

  return (
    <>
      <color attach="background" args={["#05030f"]} />
      <ambientLight intensity={0.1} />

      {/* Гүнээс ойр руу: тэнгэр → галактик → мананцарын давхаргууд → одод → тоосонцор */}
      <NebulaSky />
      <Galaxies glow={glow} focus={calm} />
      <NebulaLayers />
      <StarField focus={calm} />
      <group visible={!calm}>
        <Sparkles count={low ? 70 : 150} scale={[26, 16, 12]} size={2} speed={quality.reduced ? 0.05 : 0.22} opacity={0.55} color="#e3d4ff" />
      </group>
      <Sparkles count={low ? 30 : 70} scale={[14, 9, 6]} size={3.5} speed={quality.reduced ? 0.04 : 0.15} opacity={0.35} color="#ffd6ec" />
      <Suspense fallback={null}>
        <Moon glow={glow} away={step === "name"} />
      </Suspense>
      <ShootingStars />

      <NameStars glow={glow} active={step === "name"} />
      <PulseHeart visible={step === "welcome"} glow={glow} ring={ring} onPulse={onHeartPulse} />
      <OrbitStars glow={glow} visible={step === "photo"} pulse={photoPulse} />
      <Constellation
        positions={positions}
        glow={glow}
        flare={flare}
        visible={step === "stars"}
        opened={opened}
        selected={selected}
        celebrate={celebrate}
        onSelect={select}
      />
      {burst && <Burst key={burst.k} origin={burst.p} glow={glow} ring={ring} />}
      <HeartOfStars glow={glow} active={step === "finale"} />

      <CameraRig step={step} focus={focus} zoom={photoZoom} />

      <Suspense fallback={null}>
        <Effects low={low} />
      </Suspense>
    </>
  );
}

export default function Scene(props: Props) {
  const { low } = props.quality;
  const [dpr, setDpr] = useState<number>(low ? 1.25 : 1.75);
  return (
    <Canvas
      camera={{ position: [0, 0.6, 26], fov: 50, near: 0.1, far: 400 }}
      dpr={dpr}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      {/* FPS унавал нягтралыг автоматаар бууруулна */}
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(low ? 1.25 : 1.75)} />
      <QualityContext.Provider value={props.quality}>
        <Universe {...props} />
      </QualityContext.Provider>
    </Canvas>
  );
}
