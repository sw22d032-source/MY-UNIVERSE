"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { damp } from "./assets";

/* ---------- Зургийн эргэн тойронд эргэлдэх одод ---------- */

export function OrbitStars({ glow, visible }: { glow: THREE.Texture; visible: boolean }) {
  const group = useRef<THREE.Group>(null);
  const stars = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => {
        const ring = i % 3;
        const a = Math.random() * Math.PI * 2;
        const r = 1.75 + ring * 0.28 + Math.random() * 0.15;
        return {
          pos: [Math.cos(a) * r, Math.sin(a) * r * 0.92, (Math.random() - 0.5) * 0.6] as [number, number, number],
          size: 0.08 + Math.random() * 0.14,
          color: ["#ffffff", "#ffd6f0", "#cbbcff"][ring],
        };
      }),
    []
  );

  useFrame((s, dt) => {
    const g = group.current;
    if (!g) return;
    g.rotation.z += dt * 0.25;
    g.rotation.x = Math.sin(s.clock.elapsedTime * 0.3) * 0.15;
    const target = visible ? 1 : 0.001;
    const k = g.scale.x + (target - g.scale.x) * damp(dt, 2.5);
    g.scale.setScalar(k);
    g.visible = k > 0.01;
  });

  return (
    <group ref={group} scale={0.001}>
      {stars.map((st, i) => (
        <sprite key={i} position={st.pos} scale={[st.size * 3, st.size * 3, 1]}>
          <spriteMaterial map={glow} color={st.color} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
      ))}
    </group>
  );
}

/* ---------- Төгсгөлд одод зүрх болж нийлнэ ---------- */

export function HeartOfStars({ glow, active }: { glow: THREE.Texture; active: boolean }) {
  const COUNT = 1400;
  const points = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  const { size } = useThree();

  const { scattered, heart, current } = useMemo(() => {
    const scattered = new Float32Array(COUNT * 3);
    const heart = new Float32Array(COUNT * 3);
    for (let i = 0; i < COUNT; i++) {
      const r = 18 + Math.random() * 14;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      scattered[i * 3] = r * Math.sin(ph) * Math.cos(th);
      scattered[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      scattered[i * 3 + 2] = r * Math.cos(ph) - 10;
      const t = Math.random() * Math.PI * 2;
      const fill = i < COUNT * 0.6 ? 1 : Math.sqrt(Math.random());
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      heart[i * 3] = hx * 0.17 * fill + (Math.random() - 0.5) * 0.08;
      heart[i * 3 + 1] = hy * 0.17 * fill + (Math.random() - 0.5) * 0.08;
      heart[i * 3 + 2] = (Math.random() - 0.5) * 0.6;
    }
    return { scattered, heart, current: scattered.slice() };
  }, []);

  useFrame((s, dt) => {
    const p = points.current;
    if (!p || !mat.current) return;
    const target = active ? heart : scattered;
    const k = damp(dt, active ? 1.1 : 2);
    for (let i = 0; i < current.length; i++) current[i] += (target[i] - current[i]) * k;
    (p.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    mat.current.opacity += ((active ? 1 : 0) - mat.current.opacity) * damp(dt, 1.5);
    p.visible = mat.current.opacity > 0.01;
    const aspect = size.width / size.height;
    const sc = 0.85 * Math.min(1, aspect / 0.95) * (1 + Math.sin(s.clock.elapsedTime * 2.2) * 0.025);
    p.scale.setScalar(sc);
  });

  return (
    <points ref={points} position={[0, 3.0, 0]}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[current, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={mat}
        map={glow}
        size={0.16}
        color="#ff8fc4"
        transparent
        opacity={0}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

