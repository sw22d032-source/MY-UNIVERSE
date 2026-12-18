"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Step } from "@/lib/types";
import { damp } from "./assets";
import { STAR_CAMERA_Z } from "./Constellation";
import { useQuality } from "./quality";

const CAMERA: Record<Step, [number, number, number]> = {
  welcome: [0, 0, 10],
  name: [0, 0, 12],
  photo: [0, 0, 7],
  twoStars: [0, 0.3, 11],
  stars: [0, 0, STAR_CAMERA_Z],
  reasons: [0, 0.6, 12],
  moon: [0, 0, 10],
  jar: [0, -0.3, 10],
  puzzle: [0, 0, 10],
  letter: [0, -0.6, 9],
  mood: [0, 0.3, 11],
  finale: [0, 0.4, 14],
};
const LOOK_Y: Record<Step, number> = {
  welcome: 0,
  name: 0,
  photo: 0,
  twoStars: 0,
  stars: 0,
  reasons: 0,
  moon: 0,
  jar: 0,
  puzzle: 0,
  letter: -0.6,
  mood: 0,
  finale: 0.6,
};

/** Алхам бүрт камер зөөлөн шилжинэ; эхлэлд алсаас ойртож орно (Canvas-ийн анхны z = 26) */
export function CameraRig({ step, focus, zoom = false }: { step: Step; focus: THREE.Vector3 | null; zoom?: boolean }) {
  const q = useQuality();
  const pos = useMemo(() => new THREE.Vector3(), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);
  const look = useRef(new THREE.Vector3());

  useFrame((s, dt) => {
    const px = q.reduced ? 0 : s.pointer.x;
    const py = q.reduced ? 0 : s.pointer.y;
    let speed = 1.4;
    if (step === "stars" && focus) {
      lookTarget.set(focus.x, focus.y - 1.55, focus.z);
      pos.set(lookTarget.x + px * 0.15, lookTarget.y + py * 0.1, focus.z + 5.5);
      speed = 1.6;
    } else {
      const [x, y, z0] = CAMERA[step];
      // Зургийг томруулах үед камер ойртоно
      const z = step === "photo" && zoom ? 5.2 : z0;
      const par = step === "welcome" ? 1.2 : 0.9;
      pos.set(x + px * par, y + py * par * 0.55, z);
      if (step === "letter" && !q.reduced) {
        // Маш удаан parallax хөдөлгөөн
        const t = s.clock.elapsedTime;
        pos.x += Math.sin(t * 0.07) * 0.7;
        pos.y += Math.sin(t * 0.05) * 0.3;
      }
      lookTarget.set(0, LOOK_Y[step], 0);
      if (step === "welcome") speed = 0.9;
    }
    if (q.reduced) speed *= 2.5;
    s.camera.position.lerp(pos, damp(dt, speed));
    look.current.lerp(lookTarget, damp(dt, speed));
    s.camera.lookAt(look.current);
  });
  return null;
}
