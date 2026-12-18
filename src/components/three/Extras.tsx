"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { damp } from "./assets";

/* ---------- Зургийн эргэн тойронд эргэлдэх одод ---------- */
// Зураг дээр дарахад (pulse өөрчлөгдөхөд) одод нийлж зургийг тойрсон зүрх болоод буцаж тарна

const ORBIT_N = 72;

export function OrbitStars({ glow, visible, pulse = 0 }: { glow: THREE.Texture; visible: boolean; pulse?: number }) {
  const group = useRef<THREE.Group>(null);
  const sprites = useRef<(THREE.Sprite | null)[]>([]);
  const { size } = useThree();
  const st = useRef({ angle: 0, formAt: -100, time: 0, lastPulse: pulse });

  const stars = useMemo(
    () =>
      Array.from({ length: ORBIT_N }, (_, i) => {
        const ring = i % 3;
        const a = Math.random() * Math.PI * 2;
        const r = 1.75 + ring * 0.28 + Math.random() * 0.15;
        return {
          base: new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r * 0.92, (Math.random() - 0.5) * 0.6),
          size: 0.08 + Math.random() * 0.14,
          color: ["#ffffff", "#ffd6f0", "#cbbcff"][ring],
          delay: Math.random() * 0.25,
        };
      }),
    []
  );

  // Зүрхний хүрээн дээрх байрлалууд (зургийг тойрохоор томруулна)
  const heart = useMemo(() => {
    const halfW = Math.tan(THREE.MathUtils.degToRad(25)) * 7 * (size.width / size.height);
    const sc = Math.min(0.15, (halfW * 0.92) / 16);
    return stars.map((_, i) => {
      const t = (i / ORBIT_N) * Math.PI * 2;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      return new THREE.Vector3(x * sc, y * sc + 0.35, 0.2);
    });
  }, [stars, size.width, size.height]);

  const tmp = useMemo(() => new THREE.Vector3(), []);

  useFrame((s, dt) => {
    const g = group.current;
    if (!g) return;
    const S = st.current;
    S.time += dt;
    S.angle += dt * 0.25;
    if (pulse !== S.lastPulse) {
      S.lastPulse = pulse;
      // Аль хэдийн зүрх болсон бол хугацааг нь сунгана
      const k = S.time - S.formAt;
      S.formAt = k > 0.6 && k < 2.6 ? S.time - 0.6 : S.time;
    }
    const since = S.time - S.formAt;
    const tilt = Math.sin(s.clock.elapsedTime * 0.3) * 0.15;
    const c = Math.cos(S.angle);
    const sn = Math.sin(S.angle);

    stars.forEach((star, i) => {
      const sp = sprites.current[i];
      if (!sp) return;
      // 0 → 1: нийлэх, хадгалах, буцаж тарах
      const local = since - star.delay;
      let k = 0;
      if (local > 0 && local < 3.4) {
        k = local < 0.7 ? local / 0.7 : local < 2.6 ? 1 : 1 - (local - 2.6) / 0.8;
        k = k * k * (3 - 2 * k);
      }
      const b = star.base;
      tmp.set(b.x * c - b.y * sn, (b.x * sn + b.y * c) * Math.cos(tilt) - b.z * Math.sin(tilt), b.z);
      tmp.lerp(heart[i], k);
      sp.position.copy(tmp);
      const sc = star.size * 3 * (1 + k * 0.5);
      sp.scale.set(sc, sc, 1);
      (sp.material as THREE.SpriteMaterial).color.set(k > 0.5 ? "#ffb3d9" : star.color);
    });

    const target = visible ? 1 : 0.001;
    const k = g.scale.x + (target - g.scale.x) * damp(dt, 2.5);
    g.scale.setScalar(k);
    g.visible = k > 0.01;
  });

  return (
    <group ref={group} scale={0.001}>
      {stars.map((st, i) => (
        <sprite key={i} ref={(el) => { sprites.current[i] = el; }} scale={[st.size * 3, st.size * 3, 1]}>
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
    const sc = 0.72 * Math.min(1, aspect / 0.82) * (1 + Math.sin(s.clock.elapsedTime * 2.2) * 0.025);
    p.scale.setScalar(sc);
  });

  return (
    <points ref={points} position={[0, 3.9, 0]}>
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

