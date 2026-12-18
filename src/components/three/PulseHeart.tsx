"use client";

import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { damp } from "./assets";
import { Burst } from "./Constellation";
import { useQuality } from "./quality";

/* ---------- Зүрхний хэлбэр: сонгодог зүрхний муруйг "хөөсөрсөн" 3D болгоно ---------- */

// x = 16 sin³t,  y = 13 cos t − 5 cos 2t − 2 cos 3t − cos 4t  → [-1, 1] орчимд нормчилно
function heartXY(t: number): [number, number] {
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  return [x / 16, (y + 2.5) / 16];
}

const TOP = new THREE.Color("#ff8ad2");
const MID = new THREE.Color("#ff3fae");
const BOTTOM = new THREE.Color("#a54bff");

function buildHeart(count: number) {
  const pos = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const rand = new Float32Array(count * 4);
  const col = new Float32Array(count * 3);
  const shellCount = Math.floor(count * 0.55);
  const white = new THREE.Color("#fff4fb");
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const shell = i < shellCount;
    const t = Math.random() * Math.PI * 2;
    // Хүрээ: тод нарийн зураас; дотор тал: жигд дүүргэлт
    const r = shell ? 0.93 + Math.random() * 0.07 : Math.sqrt(Math.random()) * 0.92;
    const [hx, hy] = heartXY(t);
    const x = hx * r;
    const y = hy * r;
    // Хөөсөрсөн гүн: голдоо зузаан, ирмэгтээ нимгэн
    const zMax = 0.36 * Math.sqrt(Math.max(0, 1 - r * r)) + 0.03;
    const z = shell
      ? (Math.random() * 2 - 1) * 0.05
      : (Math.random() < 0.5 ? -1 : 1) * zMax * (0.8 + Math.random() * 0.2);
    pos.set([x, y, z], i * 3);

    const R = 9 + Math.random() * 10;
    const th = Math.random() * Math.PI * 2;
    const u = Math.random() * 2 - 1;
    const sq = Math.sqrt(1 - u * u);
    scatter.set([R * sq * Math.cos(th), R * u, R * sq * Math.sin(th) - 4], i * 3);

    // Зөвхөн хүрээнээс цөөн particle салж хөвнө
    const drift = shell && Math.random() < 0.12 ? 1 : 0;
    rand.set(
      [Math.random(), 0.6 + Math.random() * 1.2, (shell ? 0.08 : 0.05) * (0.6 + Math.random() * 0.8), drift],
      i * 4
    );

    const h = THREE.MathUtils.clamp((y + 0.95) / 1.85, 0, 1);
    if (h > 0.5) tmp.copy(MID).lerp(TOP, (h - 0.5) * 2);
    else tmp.copy(BOTTOM).lerp(MID, h * 2);
    if (Math.random() < 0.05) tmp.copy(white);
    const k = shell ? 1.05 : 0.5;
    col.set([tmp.r * k, tmp.g * k, tmp.b * k], i * 3);
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setAttribute("aScatter", new THREE.BufferAttribute(scatter, 3));
  g.setAttribute("aRand", new THREE.BufferAttribute(rand, 4));
  g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 25);
  return g;
}

const VERT = /* glsl */ `
attribute vec3 aScatter; attribute vec4 aRand; attribute vec3 aColor;
uniform float uTime; uniform float uBeat; uniform float uAssemble;
uniform float uWaveT; uniform float uWaveAmp; uniform float uOpacity; uniform float uPR; uniform float uHover;
uniform float uSizeK;
varying vec3 vColor; varying float vAlpha; varying float vGlow;

float hash(float n){ return fract(sin(n) * 43758.5453); }

void main(){
  float seed = aRand.x, speed = aRand.y, size = aRand.z, drift = aRand.w;
  vec3 base = position * uBeat;
  // амьсгалах мэт жижиг чичиргээ
  base += 0.014 * vec3(sin(uTime*1.7 + seed*31.0), sin(uTime*1.3 + seed*17.0), sin(uTime*1.9 + seed*11.0));

  float alpha = 1.0;
  if (drift > 0.5) {
    // Хүрээнээс гадагш, бага зэрэг дээш зөөлөн хөвж уусна
    float life = fract(uTime * speed * 0.08 + seed);
    vec2 outward = normalize(position.xy + vec2(0.0, 0.15));
    vec3 dir = normalize(vec3(outward, (hash(seed*3.0) - 0.5) * 0.8));
    base += dir * life * 1.5
          + vec3(sin(uTime*0.9 + seed*20.0) * 0.12 * life, life * 0.35, 0.0);
    alpha = smoothstep(0.0, 0.15, life) * (1.0 - life) * 0.9;
  }

  // Дарахад үүсэх энергийн долгион
  float d = length(position);
  float front = uWaveT * 3.4 - 0.4;
  float wave = exp(-pow((d - front) * 2.6, 2.0)) * uWaveAmp;
  base += normalize(position + 1e-4) * wave * 0.6;

  // Эхлэлд сансраас нийлж ирэх
  float e = clamp(uAssemble * 1.35 - seed * 0.35, 0.0, 1.0);
  e = 1.0 - pow(1.0 - e, 3.0);
  vec3 p = mix(aScatter, base, e);

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float beatGlow = (uBeat - 1.0) * 9.0;
  vGlow = 1.0 + wave * 2.8 + beatGlow * 0.7 + uHover * 0.4;
  gl_PointSize = size * uSizeK * uPR * (300.0 / -mv.z) * (1.0 + wave * 0.9 + beatGlow * 0.35);
  vColor = aColor;
  vAlpha = alpha * uOpacity * mix(0.4, 1.0, e);
}`;

const FRAG = /* glsl */ `
varying vec3 vColor; varying float vAlpha; varying float vGlow;
void main(){
  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv);
  float a = pow(smoothstep(0.5, 0.0, d), 1.7);
  gl_FragColor = vec4(vColor * vGlow * 1.35, a * vAlpha);
}`;

/** Зүрхний цохилт: "лүг-дүг" хэмнэл */
function heartbeat(t: number) {
  const period = 1.05;
  const x = t % period;
  const p = (c: number, w: number) => Math.exp(-Math.pow((x - c) / w, 2));
  return p(0.12, 0.05) + 0.6 * p(0.33, 0.06);
}

function Shockwave({ ring, color, delay }: { ring: THREE.Texture; color: string; delay: number }) {
  const hdr = useMemo(() => new THREE.Color(color).multiplyScalar(2.4), [color]);
  const sprite = useRef<THREE.Sprite>(null);
  const age = useRef(-delay);
  useFrame((_, dt) => {
    age.current += dt;
    const s = sprite.current;
    if (!s) return;
    const a = Math.max(0, age.current);
    const k = 0.6 + a * 8;
    s.scale.set(k, k, 1);
    (s.material as THREE.SpriteMaterial).opacity = age.current < 0 ? 0 : Math.max(0, 0.85 - a * 0.65);
    s.visible = a < 1.4;
  });
  return (
    <sprite ref={sprite} scale={[0.1, 0.1, 1]}>
      <spriteMaterial map={ring} color={hdr} transparent opacity={0} depthWrite={false} toneMapped={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
}

export function PulseHeart({
  visible,
  glow,
  ring,
  onPulse,
}: {
  visible: boolean;
  glow: THREE.Texture;
  ring: THREE.Texture;
  onPulse?: () => void;
}) {
  const q = useQuality();
  const { gl, size } = useThree();
  const count = q.low ? 3800 : 9000;
  const geo = useMemo(() => buildHeart(count), [count]);

  const outer = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const mat = useRef<THREE.ShaderMaterial>(null);
  const core1 = useRef<THREE.SpriteMaterial>(null);
  const core2 = useRef<THREE.SpriteMaterial>(null);
  const [hover, setHover] = useState(false);
  const [waves, setWaves] = useState<number[]>([]);
  const state = useRef({ assemble: q.reduced ? 1 : 0, waveStart: -100, time: 0, opacity: 0 });

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBeat: { value: 1 },
      uAssemble: { value: 0 },
      uWaveT: { value: 0 },
      uWaveAmp: { value: 0 },
      uOpacity: { value: 0 },
      uHover: { value: 0 },
      uPR: { value: Math.min(gl.getPixelRatio(), 2) },
      uSizeK: { value: q.low ? 1.35 : 1 },
    }),
    [gl, q.low]
  );

  // Дэлгэцийн харьцаанаас хамаарах хэмжээ (утсан дээр жижиг)
  const aspect = size.width / size.height;
  const halfW = Math.tan(THREE.MathUtils.degToRad(25)) * 10 * aspect;
  const portrait = aspect < 1;
  const scale = portrait ? Math.min(1.4, (0.78 * halfW * 2) / 2.1) : 1.12;
  const baseY = portrait ? 2.1 : 1.72;

  useFrame((s, dt) => {
    const st = state.current;
    st.time += dt;
    const u = mat.current?.uniforms;
    if (!u) return;

    st.opacity += ((visible ? 1 : 0) - st.opacity) * damp(dt, visible ? 1.2 : 3);
    if (visible) st.assemble = Math.min(1, st.assemble + dt / 3.2);
    const amp = q.reduced ? 0.02 : 0.065;
    const beat = 1 + amp * heartbeat(st.time);
    const waveT = st.time - st.waveStart;

    u.uTime.value = st.time * (q.reduced ? 0.3 : 1);
    u.uBeat.value = beat;
    u.uAssemble.value = st.assemble;
    u.uWaveT.value = waveT;
    u.uWaveAmp.value = Math.max(0, 1 - waveT / 1.6);
    u.uOpacity.value = st.opacity;
    u.uHover.value += ((hover ? 1 : 0) - u.uHover.value) * damp(dt, 6);

    const glowK = (beat - 1) / 0.065;
    if (core1.current) core1.current.opacity = st.opacity * (0.28 + glowK * 0.18 + u.uWaveAmp.value * 0.4);
    if (core2.current) core2.current.opacity = st.opacity * (0.18 + glowK * 0.1);

    if (outer.current) {
      outer.current.visible = st.opacity > 0.01;
      outer.current.position.y = baseY + (q.reduced ? 0 : Math.sin(st.time * 0.8) * 0.07);
    }
    if (spin.current) {
      const sway = q.reduced ? 0 : Math.sin(st.time * 0.4) * 0.22;
      const px = q.reduced ? 0 : s.pointer.x * 0.3;
      const py = q.reduced ? 0 : -s.pointer.y * 0.18;
      spin.current.rotation.y += (sway + px - spin.current.rotation.y) * damp(dt, 2);
      spin.current.rotation.x += (py - spin.current.rotation.x) * damp(dt, 2);
    }
  });

  const pulse = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!visible) return;
    state.current.waveStart = state.current.time;
    setWaves((w) => [...w.slice(-2), Date.now()]);
    onPulse?.();
  };

  return (
    <group ref={outer} position={[0, baseY, 0]} scale={scale}>
      {/* Зүрхний гэрэлт цөм */}
      <sprite scale={[3.6, 3.6, 1]} position={[0, 0, -0.4]}>
        <spriteMaterial ref={core1} map={glow} color="#ff4fb0" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite scale={[6.5, 6.5, 1]} position={[0, 0, -0.7]}>
        <spriteMaterial ref={core2} map={glow} color="#8a3cff" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>

      <group ref={spin}>
        <points geometry={geo} frustumCulled={false}>
          <shaderMaterial
            ref={mat}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            uniforms={uniforms}
            vertexShader={VERT}
            fragmentShader={FRAG}
          />
        </points>
      </group>

      {/* Дарах талбай */}
      {visible && (
        <mesh
          onClick={pulse}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHover(true);
            document.body.style.cursor = "pointer";
          }}
          onPointerOut={() => {
            setHover(false);
            document.body.style.cursor = "";
          }}
        >
          <sphereGeometry args={[1.05, 16, 16]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {waves.map((k) => (
        <group key={k}>
          <Shockwave ring={ring} color="#ff8fd0" delay={0} />
          <Shockwave ring={ring} color="#a98bff" delay={0.18} />
          <Burst origin={new THREE.Vector3(0, 0, 0)} glow={glow} ring={ring} />
        </group>
      ))}
    </group>
  );
}
