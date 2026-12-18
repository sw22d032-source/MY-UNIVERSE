"use client";

import { Html, Line } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { content } from "@/content";
import { damp } from "./assets";
import { useQuality } from "./quality";

export const GREEK = ["α", "β", "γ", "δ", "ε", "ζ"];

// Дэлгэц дээрх харьцангуй байрлал [x, y] ба гүн z
const LAYOUT: [number, number, number][] = [
  [-0.66, 0.02, 0.6],
  [0.06, 0.46, -1.2],
  [0.64, 0.2, 0.2],
  [-0.32, -0.42, -0.6],
  [0.42, -0.32, 1.0],
  [-0.04, -0.56, -0.2],
];
const SIZES = [1.15, 0.85, 1.4, 0.95, 1.2, 0.75];

/* ---------- Intro: одод ар араасаа асч, гэрлийн шугам татагдана ---------- */

const ORDER = [0, 1, 2, 4, 5, 3];
const STEP = 0.62;
const LIT_AT: number[] = (() => {
  const a: number[] = [];
  ORDER.forEach((s, i) => (a[s] = 0.6 + i * STEP));
  return a;
})();
type EdgeDef = { a: number; b: number; start: number; dur: number };
const EDGE_DEFS: EdgeDef[] = [
  ...ORDER.slice(0, -1).map((s, i) => ({ a: s, b: ORDER[i + 1], start: LIT_AT[s] + 0.08, dur: STEP - 0.12 })),
  { a: 3, b: 0, start: LIT_AT[3] + 0.15, dur: 0.6 },
  { a: 1, b: 3, start: LIT_AT[3] + 0.35, dur: 0.6 },
];
const INTRO_END = LIT_AT[3] + 1.05;

/* ---------- Celebration: оддыг зүрхний хэлбэрт шилжүүлэх ---------- */

const HEART_T = [-1.45, 0, 1.45, -2.35, 2.35, Math.PI];
const MORPH = 1.6; // одод зүрх рүү шилжих хугацаа
const HEART_DRAW_START = 0.9;
const HEART_DRAW_DUR = 1.6;

const heartXY = (t: number) => [
  16 * Math.pow(Math.sin(t), 3),
  13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t),
];

export const STAR_CAMERA_Z = 12;

const ease = (x: number) => 1 - Math.pow(1 - THREE.MathUtils.clamp(x, 0, 1), 3);

/** Дэлгэцийн хэмжээнээс хамаарч одод болон зүрх багтах байрлалыг тооцоолно */
export function useStarPositions() {
  const { size, camera } = useThree();
  const fov = (camera as THREE.PerspectiveCamera).fov;
  return useMemo(() => {
    const aspect = size.width / size.height;
    return LAYOUT.map(([fx, fy, z]) => {
      const dist = STAR_CAMERA_Z - z;
      const halfH = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * dist;
      const halfW = halfH * aspect;
      return new THREE.Vector3(fx * halfW * 0.84, fy * halfH * 0.82, z);
    });
  }, [size.width, size.height, fov]);
}

function useHeartLayout() {
  const { size, camera } = useThree();
  const fov = (camera as THREE.PerspectiveCamera).fov;
  return useMemo(() => {
    const halfH = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * STAR_CAMERA_Z;
    const halfW = halfH * (size.width / size.height);
    const s = Math.min((halfH * 2 * 0.6) / 29, (halfW * 2 * 0.82) / 32);
    const cy = 2.5 * s + 0.15;
    const toV = (t: number) => {
      const [x, y] = heartXY(t);
      return new THREE.Vector3(x * s, y * s + cy, 0);
    };
    const targets = HEART_T.map(toV);
    const outline = Array.from({ length: 141 }, (_, i) => toV(-Math.PI + (i / 140) * Math.PI * 2));
    return { targets, outline };
  }, [size.width, size.height, fov]);
}

type Shared = {
  intro: number;
  celeb: number; // -1 = идэвхгүй
  glow: number; // intro дуусахад бүх constellation гэрэлтэх
  cur: THREE.Vector3[];
};

/* ---------- Нэг од ---------- */

function SecretStar({
  index,
  shared,
  glow,
  flare,
  opened,
  selected,
  dimmed,
  onSelect,
}: {
  index: number;
  shared: React.MutableRefObject<Shared>;
  glow: THREE.Texture;
  flare: THREE.Texture;
  opened: boolean;
  selected: boolean;
  dimmed: boolean;
  onSelect: (i: number) => void;
}) {
  const pos = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);
  const halo = useRef<THREE.SpriteMaterial>(null);
  const pinkHalo = useRef<THREE.SpriteMaterial>(null);
  const flareMat = useRef<THREE.SpriteMaterial>(null);
  const flareSprite = useRef<THREE.Sprite>(null);
  const label = useRef<HTMLDivElement>(null);
  const on = useRef(0);
  const [hover, setHover] = useState(false);
  const size = SIZES[index];
  const rhythm = useMemo(() => ({ phase: Math.random() * 6.28, speed: 1.2 + Math.random() * 1.8 }), []);

  const coreColor = useMemo(() => new THREE.Color(), []);
  const warm = useMemo(() => new THREE.Color(3, 2.5, 1.6), []);
  const pink = useMemo(() => new THREE.Color(3, 1.4, 2.2), []);
  const haloWarm = useMemo(() => new THREE.Color("#ffe7b0"), []);
  const haloPink = useMemo(() => new THREE.Color("#ff9ccc"), []);

  useFrame((s, dt) => {
    const sh = shared.current;
    const t = s.clock.elapsedTime;
    if (pos.current) pos.current.position.copy(sh.cur[index]);
    const g = root.current;
    if (!g) return;

    // Intro-д асах мөч + жижиг гэрэлтэлт
    const lit = sh.intro >= LIT_AT[index];
    on.current += ((lit ? 1 : 0) - on.current) * damp(dt, 5);
    const since = sh.intro - LIT_AT[index];
    const flash = lit && since < 1.5 ? Math.exp(-since * 3.5) : 0;
    const celebF = sh.celeb < 0 ? 0 : ease(sh.celeb / MORPH);

    const tw = 0.85 + 0.15 * Math.sin(t * rhythm.speed + rhythm.phase);
    const target = (selected ? 1.05 : dimmed ? 0.55 : hover ? 1.3 : 1) * size * (0.25 + 0.75 * on.current) * (1 + celebF * 0.15);
    const k = g.scale.x + (target - g.scale.x) * damp(dt, selected ? 3 : 6);
    g.scale.setScalar(k);

    const alpha = (dimmed ? 0.22 : selected ? 0.6 : 1) * on.current;
    const pinkMode = opened || selected || celebF > 0;
    if (halo.current) {
      // Glow-г ~35% бууруулсан — цөм тод хэвээр, шугам болон бичвэр тод харагдана
      const o = alpha * (0.52 + flash * 0.5 + sh.glow * 0.35) * tw;
      halo.current.opacity += (o - halo.current.opacity) * damp(dt, 6);
      halo.current.color.lerp(pinkMode ? haloPink : haloWarm, damp(dt, 3));
    }
    if (pinkHalo.current) {
      const o = selected ? 0.75 : celebF > 0 ? 0.55 * celebF : 0;
      pinkHalo.current.opacity += (o * tw - pinkHalo.current.opacity) * damp(dt, 4);
    }
    if (flareMat.current) {
      flareMat.current.opacity += (alpha * (0.3 + flash * 0.6) * tw - flareMat.current.opacity) * damp(dt, 6);
      flareMat.current.rotation = t * 0.08 + rhythm.phase;
    }
    if (flareSprite.current) {
      const f = (2.2 + flash * 2) * tw;
      flareSprite.current.scale.set(f, f, 1);
    }
    coreColor
      .copy(pinkMode ? pink : warm)
      .multiplyScalar(tw * on.current * (dimmed ? 0.22 : selected ? 0.8 : 1) * (1 + flash * 0.6));

    if (label.current) {
      const lo = on.current * (dimmed ? 0.2 : selected ? 0 : 1) * (1 - celebF);
      label.current.style.opacity = lo.toFixed(3);
    }
  });

  const clickable = () => shared.current.intro >= LIT_AT[index] && shared.current.celeb < 0;

  return (
    <group ref={pos}>
      <group ref={root} scale={0.01}>
        <sprite scale={[3.4, 3.4, 1]}>
          <spriteMaterial ref={pinkHalo} map={glow} color="#ff5fae" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <sprite scale={[1.9, 1.9, 1]}>
          <spriteMaterial ref={halo} map={glow} color="#ffe7b0" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <sprite ref={flareSprite}>
          <spriteMaterial ref={flareMat} map={flare} color="#fff2cf" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
        </sprite>
        <mesh>
          <icosahedronGeometry args={[0.16, 3]} />
          <meshBasicMaterial color={coreColor} toneMapped={false} />
        </mesh>
        <mesh
          onClick={(e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            if (clickable()) onSelect(index);
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            if (!clickable()) return;
            setHover(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHover(false);
            document.body.style.cursor = "";
          }}
        >
          <sphereGeometry args={[0.75, 12, 12]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>
      <Html center position={[0, -0.95 * size - 0.3, 0]} style={{ pointerEvents: "none" }} zIndexRange={[5, 0]}>
        <div ref={label} className="star-label flex flex-col items-center whitespace-nowrap" style={{ opacity: 0 }}>
          <span className="font-display text-[17px] italic leading-none text-[#f6d38f]">
            {GREEK[index]} · {String(index + 1).padStart(2, "0")}
          </span>
          <span className="mt-1.5 font-sans text-[10px] font-medium uppercase tracking-[0.28em] text-[#f8e6c2]">
            {content.starsSection.names[index]}
          </span>
        </div>
      </Html>
    </group>
  );
}

/* ---------- Холбоосын шугам (татагдаж зурагдана) ---------- */

function Edge({
  def,
  shared,
  lit,
  active,
}: {
  def: EdgeDef;
  shared: React.MutableRefObject<Shared>;
  lit: boolean;
  active: boolean;
}) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const line = useRef<any>(null);
  const tip = useMemo(() => new THREE.Vector3(), []);
  const last = useRef<number[]>([]);
  const base = useMemo(() => new THREE.Color(0.95, 0.8, 0.52), []);
  const bright = useMemo(() => new THREE.Color(1, 0.9, 0.62), []);
  const hot = useMemo(() => new THREE.Color(1, 0.55, 0.82), []);

  useFrame((s, dt) => {
    const l = line.current;
    if (!l) return;
    const sh = shared.current;
    const A = sh.cur[def.a];
    const B = sh.cur[def.b];
    const k = ease((sh.intro - def.start) / def.dur);
    tip.lerpVectors(A, B, k);
    const next = [A.x, A.y, A.z, tip.x, tip.y, tip.z];
    // Зөвхөн өөрчлөгдсөн үед geometry шинэчилнэ
    if (next.some((v, i) => Math.abs(v - (last.current[i] ?? 1e9)) > 1e-4)) {
      l.geometry.setPositions(next);
      last.current = next;
    }
    const m = l.material;
    const celebFade = sh.celeb < 0 ? 0 : THREE.MathUtils.clamp((sh.celeb - 0.3) / 0.9, 0, 1);
    const pulse = active ? 0.8 + 0.2 * Math.sin(s.clock.elapsedTime * 5) : 1;
    const target = (k > 0.001 ? (active ? 0.95 : lit ? 0.8 : 0.45) : 0) * pulse * (1 + sh.glow * 0.8) * (1 - celebFade);
    m.opacity += (target - m.opacity) * damp(dt, 6);
    m.color.lerp(active ? hot : lit || sh.glow > 0.05 ? bright : base, damp(dt, 4));
    m.linewidth += ((active ? 2 : lit ? 1.6 : 1.15) - m.linewidth) * damp(dt, 4);
  });

  return (
    <Line
      ref={line}
      points={[new THREE.Vector3(), new THREE.Vector3(0, 0, 0.0001)]}
      color="#f3d08a"
      lineWidth={1.15}
      transparent
      opacity={0}
      depthWrite={false}
      toneMapped={false}
    />
  );
}

/* ---------- Зүрхний гэрэлт хүрээ (celebration) ---------- */

function HeartOutline({ points, shared }: { points: THREE.Vector3[]; shared: React.MutableRefObject<Shared> }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const line = useRef<any>(null);
  const total = useMemo(() => {
    let L = 0;
    for (let i = 1; i < points.length; i++) L += points[i].distanceTo(points[i - 1]);
    return L;
  }, [points]);

  useFrame((s) => {
    const m = line.current?.material;
    if (!m) return;
    const c = shared.current.celeb;
    if (c < 0) {
      m.opacity = 0;
      return;
    }
    const p = ease((c - HEART_DRAW_START) / HEART_DRAW_DUR);
    m.dashSize = Math.max(0.0001, total * p);
    m.gapSize = total * 2;
    const glowT = Math.max(0, c - HEART_DRAW_START - HEART_DRAW_DUR);
    m.opacity = p > 0 ? 0.9 + 0.1 * Math.sin(glowT * 3) : 0;
    m.linewidth = 2.2 + Math.sin(s.clock.elapsedTime * 2.2) * 0.4 * Math.min(1, glowT);
  });

  return (
    <Line
      ref={line}
      points={points}
      color={new THREE.Color(1, 0.5, 0.78)}
      lineWidth={2.2}
      dashed
      dashSize={0.0001}
      gapSize={100}
      transparent
      opacity={0}
      depthWrite={false}
      toneMapped={false}
    />
  );
}

/* ---------- Бүх од + шугам ---------- */

export function Constellation({
  positions,
  glow,
  flare,
  visible,
  opened,
  selected,
  celebrate,
  onSelect,
}: {
  positions: THREE.Vector3[];
  glow: THREE.Texture;
  flare: THREE.Texture;
  visible: boolean;
  opened: Set<number>;
  selected: number | null;
  celebrate: boolean;
  onSelect: (i: number) => void;
}) {
  const q = useQuality();
  const group = useRef<THREE.Group>(null);
  const vis = useRef(0);
  const heart = useHeartLayout();
  const shared = useRef<Shared>({ intro: 0, celeb: -1, glow: 0, cur: positions.map((p) => p.clone()) });

  useEffect(() => {
    if (!visible) shared.current.intro = 0;
  }, [visible]);

  useFrame((s, dt) => {
    const sh = shared.current;
    vis.current += ((visible ? 1 : 0) - vis.current) * damp(dt, 2.5);
    if (visible) sh.intro = q.reduced ? 99 : sh.intro + dt;
    sh.celeb = celebrate ? (sh.celeb < 0 ? 0 : sh.celeb + dt) : -1;
    const since = sh.intro - INTRO_END;
    sh.glow = since > 0 && since < 3 ? Math.exp(-since * 1.6) : 0;

    const mk = sh.celeb < 0 ? 0 : ease(sh.celeb / MORPH);
    for (let i = 0; i < positions.length; i++) {
      sh.cur[i].lerpVectors(positions[i], heart.targets[i], mk);
    }

    const g = group.current;
    if (!g) return;
    g.visible = vis.current > 0.01;
    g.scale.setScalar(0.6 + 0.4 * vis.current);
    g.position.y = q.reduced ? 0 : Math.sin(s.clock.elapsedTime * 0.5) * 0.08 * (1 - mk);
  });

  return (
    <group ref={group} visible={false}>
      {EDGE_DEFS.map((d) => (
        <Edge
          key={`${d.a}-${d.b}`}
          def={d}
          shared={shared}
          lit={opened.has(d.a) || opened.has(d.b)}
          active={selected === d.a || selected === d.b}
        />
      ))}
      <HeartOutline points={heart.outline} shared={shared} />
      {visible &&
        positions.map((_, i) => (
          <SecretStar
            key={i}
            index={i}
            shared={shared}
            glow={glow}
            flare={flare}
            opened={opened.has(i)}
            selected={selected === i}
            dimmed={selected !== null && selected !== i}
            onSelect={onSelect}
          />
        ))}
    </group>
  );
}

/* ---------- Од дарахад гэрлийн дэлбэрэлт ---------- */

export function Burst({
  origin,
  glow,
  ring,
}: {
  origin: THREE.Vector3;
  glow: THREE.Texture;
  ring: THREE.Texture;
}) {
  const N = 140;
  const pts = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  const ring1 = useRef<THREE.Sprite>(null);
  const ring2 = useRef<THREE.Sprite>(null);
  const age = useRef(0);

  const { geo, vel } = useMemo(() => {
    const pos = new Float32Array(N * 3);
    const col = new Float32Array(N * 3);
    const vel = new Float32Array(N * 3);
    const palette = ["#fff2cf", "#ffd27a", "#ff9ccc", "#ffffff", "#c9b8ff"].map((c) => new THREE.Color(c));
    for (let i = 0; i < N; i++) {
      const u = 2 * Math.random() - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const sp = 1.5 + Math.random() * 3.5;
      vel[i * 3] = s * Math.cos(th) * sp;
      vel[i * 3 + 1] = u * sp;
      vel[i * 3 + 2] = s * Math.sin(th) * sp * 0.6;
      const c = palette[i % palette.length];
      // iOS дээр 1-ээс их өнгөний утга бараан толбо болдог тул хязгаарлана
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    return { geo, vel };
  }, []);

  useFrame((_, dt) => {
    age.current += dt;
    const a = age.current;
    const p = pts.current;
    if (!p || !mat.current) return;
    const pos = p.geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const drag = Math.pow(0.9, dt * 60);
    for (let i = 0; i < N * 3; i++) {
      arr[i] += vel[i] * dt;
      vel[i] *= drag;
    }
    pos.needsUpdate = true;
    mat.current.opacity = Math.max(0, 1 - a / 1.8);
    mat.current.size = 0.16 * (1 - a / 2.4);
    const r1 = ring1.current;
    const r2 = ring2.current;
    if (r1) {
      const s = 0.4 + a * 7;
      r1.scale.set(s, s, 1);
      (r1.material as THREE.SpriteMaterial).opacity = Math.max(0, 0.9 - a * 0.9);
    }
    if (r2) {
      const s = 0.2 + Math.max(0, a - 0.15) * 4.5;
      r2.scale.set(s, s, 1);
      (r2.material as THREE.SpriteMaterial).opacity = Math.max(0, 0.7 - a * 0.8);
    }
    p.parent!.visible = a < 2.5;
  });

  return (
    <group position={origin}>
      <points ref={pts} geometry={geo}>
        <pointsMaterial ref={mat} map={glow} size={0.18} vertexColors transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
      <sprite ref={ring1}>
        <spriteMaterial map={ring} color="#ffd9a0" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite ref={ring2}>
        <spriteMaterial map={ring} color="#ff9ccc" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}
