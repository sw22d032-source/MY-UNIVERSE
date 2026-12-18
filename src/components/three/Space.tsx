"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { NOISE_GLSL, TWINKLE_FRAG, TWINKLE_VERT, makeStreakTexture } from "./assets";
import { motionOf, useQuality } from "./quality";

/* ---------- 1. Хамгийн алсын тэнгэр: хөдөлгөөнт мананцарын бөмбөрцөг ---------- */

export function NebulaSky() {
  const q = useQuality();
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const m = motionOf(q);
  useFrame((_, dt) => {
    if (mat.current) mat.current.uniforms.uTime.value += dt * m;
  });
  return (
    <mesh renderOrder={-10}>
      <sphereGeometry args={[180, 48, 24]} />
      <shaderMaterial
        ref={mat}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        defines={{ OCTAVES: q.low ? 3 : 5 }}
        vertexShader={/* glsl */ `
          varying vec3 vDir;
          void main(){
            vDir = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          }`}
        fragmentShader={/* glsl */ `
          uniform float uTime;
          varying vec3 vDir;
          ${NOISE_GLSL}
          void main(){
            vec3 d = normalize(vDir);
            float t = uTime * 0.012;
            float n  = fbm(d*1.7 + vec3(t, 0.0, -t*0.6));
            float n2 = fbm(d*3.4 + vec3(0.0, t*1.4, t*0.5) + n*1.6);
            float band = exp(-pow((d.y + 0.22*sin(d.x*2.4 + 0.8) - 0.05) * 2.6, 2.0));
            vec3 col = vec3(0.012, 0.006, 0.03);
            col += vec3(0.30, 0.08, 0.52) * pow(n, 3.4)  * 1.2 * (0.18 + band);
            col += vec3(0.08, 0.10, 0.55) * pow(n2, 3.6) * 0.9 * (0.12 + band);
            col += vec3(0.85, 0.20, 0.55) * pow(n*n2, 2.8) * 1.1 * band;
            col += vec3(0.95, 0.80, 1.00) * pow(n2, 10.0) * 0.5 * band;
            gl_FragColor = vec4(col * 0.85, 1.0);
          }`}
      />
    </mesh>
  );
}

/* ---------- 2. Мананцарын давхаргууд — өөр өөр гүнд, parallax үүсгэнэ ---------- */

type LayerDef = {
  pos: [number, number, number];
  size: [number, number];
  a: string;
  b: string;
  opacity: number;
  seed: number;
  speed: number;
};

const LAYERS: LayerDef[] = [
  { pos: [-8, 5, -32], size: [70, 42], a: "#ff4fa3", b: "#8a3cff", opacity: 0.32, seed: 1.3, speed: 1.2 },
  { pos: [14, -7, -55], size: [120, 70], a: "#6a35d8", b: "#ff6fc8", opacity: 0.3, seed: 4.1, speed: 0.9 },
  { pos: [-4, 9, -82], size: [190, 110], a: "#c04dff", b: "#3550ff", opacity: 0.28, seed: 7.7, speed: 0.6 },
];

function NebulaLayer({ def, octaves, motion }: { def: LayerDef; octaves: number; motion: number }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColA: { value: new THREE.Color(def.a) },
      uColB: { value: new THREE.Color(def.b) },
      uOpacity: { value: def.opacity },
      uSeed: { value: def.seed },
    }),
    [def]
  );
  useFrame((_, dt) => {
    if (mat.current) mat.current.uniforms.uTime.value += dt * def.speed * motion;
  });
  return (
    <mesh position={def.pos} renderOrder={-5}>
      <planeGeometry args={def.size} />
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        defines={{ OCTAVES: octaves }}
        vertexShader={/* glsl */ `
          varying vec2 vUv;
          void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`}
        fragmentShader={/* glsl */ `
          uniform float uTime; uniform vec3 uColA; uniform vec3 uColB; uniform float uOpacity; uniform float uSeed;
          varying vec2 vUv;
          ${NOISE_GLSL}
          void main(){
            vec2 p = (vUv - 0.5) * vec2(2.0, 1.2);
            float t = uTime * 0.025;
            float n  = fbm(vec3(p*1.5 + vec2(t, -t*0.5), uSeed + t*0.4));
            float n2 = fbm(vec3(p*3.1 - vec2(t*0.7, 0.0), uSeed*2.0 + n*1.4));
            float cloud = smoothstep(0.44, 0.84, n) * (0.5 + 0.6*n2);
            float edge = smoothstep(1.05, 0.2, length(p*vec2(0.85, 1.15)));
            vec3 col = mix(uColA, uColB, smoothstep(0.3, 0.8, n2));
            col += vec3(1.0, 0.85, 1.0) * pow(n2, 7.0) * 0.6;
            gl_FragColor = vec4(col, cloud * edge * uOpacity);
          }`}
      />
    </mesh>
  );
}

export function NebulaLayers() {
  const q = useQuality();
  const layers = q.low ? LAYERS.slice(0, 2) : LAYERS;
  return (
    <>
      {layers.map((d, i) => (
        <NebulaLayer key={i} def={d} octaves={q.low ? 3 : 4} motion={motionOf(q)} />
      ))}
    </>
  );
}

/* ---------- 3. Олон давхар, тус тусдаа анивчдаг одод ---------- */

const STAR_COLORS = ["#ffffff", "#dfe7ff", "#cdd8ff", "#fff1d6", "#ffe0f0", "#e8dcff"].map(
  (c) => new THREE.Color(c)
);

function useTwinkleMaterial(motion: number, alpha = 1) {
  const { gl } = useThree();
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({ uTime: { value: 0 }, uPR: { value: Math.min(gl.getPixelRatio(), 2) }, uAlpha: { value: 1 } }),
    [gl]
  );
  useFrame((_, dt) => {
    if (!mat.current) return;
    const u = mat.current.uniforms;
    u.uTime.value += dt * Math.max(motion, 0.3);
    // Захидлын хэсэгт дугтуйг тодруулахын тулд зөөлөн бүдгэрнэ
    u.uAlpha.value += (alpha - u.uAlpha.value) * (1 - Math.exp(-dt * 1.5));
  });
  return { mat, uniforms };
}

function StarLayer({
  count,
  rMin,
  rMax,
  size,
  spin,
  alpha = 1,
}: {
  count: number;
  rMin: number;
  rMax: number;
  size: number;
  spin: number;
  alpha?: number;
}) {
  const q = useQuality();
  const m = motionOf(q);
  const pts = useRef<THREE.Points>(null);
  const { mat, uniforms } = useTwinkleMaterial(m, alpha);

  const geo = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    const ph = new Float32Array(count);
    const sp = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = rMin + Math.random() * (rMax - rMin);
      const th = Math.random() * Math.PI * 2;
      const u = 2 * Math.random() - 1;
      const s = Math.sqrt(1 - u * u);
      pos.set([r * s * Math.cos(th), r * u, r * s * Math.sin(th)], i * 3);
      const c = STAR_COLORS[Math.floor(Math.random() * STAR_COLORS.length)];
      col.set([c.r, c.g, c.b], i * 3);
      sz[i] = size * (0.4 + Math.pow(Math.random(), 6) * 3.2);
      ph[i] = Math.random() * Math.PI * 2;
      sp[i] = 0.4 + Math.random() * 2.6;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(ph, 1));
    g.setAttribute("aSpeed", new THREE.BufferAttribute(sp, 1));
    return g;
  }, [count, rMin, rMax, size]);

  useFrame((_, dt) => {
    if (!pts.current) return;
    pts.current.rotation.y += dt * spin * m;
    pts.current.rotation.x += dt * spin * 0.3 * m;
  });

  return (
    <points ref={pts} geometry={geo}>
      <shaderMaterial
        ref={mat}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        uniforms={uniforms}
        vertexShader={TWINKLE_VERT}
        fragmentShader={TWINKLE_FRAG}
      />
    </points>
  );
}

export function StarField({ focus = false }: { focus?: boolean }) {
  const { low } = useQuality();
  const k = low ? 0.45 : 1;
  return (
    <>
      <StarLayer count={Math.round(5000 * k)} rMin={110} rMax={160} size={1.6} spin={0.003} alpha={focus ? 0.8 : 1} />
      <StarLayer count={Math.round(2600 * k)} rMin={60} rMax={100} size={1.4} spin={0.006} alpha={focus ? 0.55 : 1} />
      <StarLayer count={Math.round(900 * k)} rMin={28} rMax={50} size={1.1} spin={0.01} alpha={focus ? 0.45 : 1} />
    </>
  );
}

/* ---------- 4. Спираль галактик ---------- */

function Galaxy({
  glow,
  position,
  scale,
  tilt,
  arms,
  count,
  spin,
  inner,
  outer,
  alpha = 1,
}: {
  alpha?: number;
  glow: THREE.Texture;
  position: [number, number, number];
  scale: number;
  tilt: [number, number, number];
  arms: number;
  count: number;
  spin: number;
  inner: string;
  outer: string;
}) {
  const q = useQuality();
  const m = motionOf(q);
  const pts = useRef<THREE.Points>(null);
  const { mat, uniforms } = useTwinkleMaterial(m, alpha);

  const geo = useMemo(() => {
    const R = 7;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    const ph = new Float32Array(count);
    const sp = new Float32Array(count);
    const cIn = new THREE.Color(inner);
    const cOut = new THREE.Color(outer);
    const cPink = new THREE.Color("#ff7fc8");
    const tmp = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const r = Math.pow(Math.random(), 1.6) * R;
      const branch = ((i % arms) / arms) * Math.PI * 2;
      const twist = r * 0.95;
      const rnd = () => Math.pow(Math.random(), 3) * (Math.random() < 0.5 ? 1 : -1) * 0.6 * (0.35 + r * 0.25);
      pos.set(
        [Math.cos(branch + twist) * r + rnd(), rnd() * 0.3, Math.sin(branch + twist) * r + rnd()],
        i * 3
      );
      tmp.copy(cIn).lerp(cOut, Math.min(1, r / R + Math.random() * 0.15));
      if (Math.random() < 0.12) tmp.lerp(cPink, 0.6);
      col.set([tmp.r, tmp.g, tmp.b], i * 3);
      sz[i] = (r < 1.2 ? 2.2 : 1.1) * (0.5 + Math.random() * 0.9);
      ph[i] = Math.random() * 6.28;
      sp[i] = 0.5 + Math.random() * 2;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(col, 3));
    g.setAttribute("aSize", new THREE.BufferAttribute(sz, 1));
    g.setAttribute("aPhase", new THREE.BufferAttribute(ph, 1));
    g.setAttribute("aSpeed", new THREE.BufferAttribute(sp, 1));
    return g;
  }, [count, arms, inner, outer]);

  useFrame((_, dt) => {
    if (pts.current) pts.current.rotation.y += dt * spin * m;
  });

  return (
    <group position={position} rotation={tilt} scale={scale}>
      <points ref={pts} geometry={geo}>
        <shaderMaterial
          ref={mat}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          uniforms={uniforms}
          vertexShader={TWINKLE_VERT}
          fragmentShader={TWINKLE_FRAG}
        />
      </points>
      {/* Галактикийн гэрэлт төв */}
      <sprite scale={[5, 5, 1]}>
        <spriteMaterial map={glow} color={inner} transparent opacity={0.7} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <sprite scale={[16, 16, 1]}>
        <spriteMaterial map={glow} color={outer} transparent opacity={0.12} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}

/** Дэлгэцийн хоёр талд байрлах галактикууд (дэлгэцийн харьцаанаас хамааран байрлана) */
export function Galaxies({ glow, focus = false }: { glow: THREE.Texture; focus?: boolean }) {
  const { low } = useQuality();
  const { size } = useThree();
  const aspect = size.width / size.height;
  const halfH = Math.tan(THREE.MathUtils.degToRad(25)) * 100;
  const halfW = halfH * aspect;
  const portrait = aspect < 1;
  const s = portrait ? 1.35 : 3;
  const n = low ? 5000 : 13000;
  return (
    <>
      <Galaxy
        glow={glow}
        position={[-halfW * (portrait ? 0.75 : 0.8), portrait ? halfH * 0.55 : -halfH * 0.58, -90]}
        scale={s}
        tilt={[1.05, 0.2, 0.5]}
        arms={3}
        count={n}
        spin={0.035}
        inner="#ffd9b8"
        outer="#7d6bff"
        alpha={focus ? 0.6 : 1}
      />
      <Galaxy
        glow={glow}
        position={[halfW * (portrait ? 0.85 : 0.74), portrait ? -halfH * 0.9 : halfH * 0.38, -95]}
        scale={s * 0.85}
        tilt={[0.85, -0.3, -0.6]}
        arms={4}
        count={Math.round(n * 0.8)}
        spin={-0.03}
        inner="#ffe2f4"
        outer="#c25bff"
        alpha={focus ? 0.6 : 1}
      />
    </>
  );
}

/* ---------- 5. Санамсаргүй харвах одод ---------- */

function Shooter({ streak, delay }: { streak: THREE.Texture; delay: number }) {
  const sprite = useRef<THREE.Sprite>(null);
  const mat = useRef<THREE.SpriteMaterial>(null);
  const st = useRef({
    t: 0,
    start: -100,
    dur: 1,
    len: 20,
    from: new THREE.Vector3(),
    dir: new THREE.Vector3(),
  });

  useFrame((_, dt) => {
    const s = st.current;
    s.t += dt;
    if (!sprite.current || !mat.current) return;
    const life = (s.t - s.start) / s.dur;
    if (life > 1) {
      // Дараагийн харвалтыг санамсаргүй цагт товлоно
      s.start = s.t + (s.t < 0.5 ? delay : 2.5 + Math.random() * 7);
      s.dur = 0.8 + Math.random() * 0.7;
      s.len = 16 + Math.random() * 14;
      const side = Math.random() < 0.5 ? -1 : 1;
      s.from.set(side * (6 + Math.random() * 16), 6 + Math.random() * 9, -22 - Math.random() * 18);
      s.dir.set(-side * (0.55 + Math.random() * 0.45), -(0.3 + Math.random() * 0.35), 0).normalize();
      mat.current.opacity = 0;
      return;
    }
    if (life < 0) {
      mat.current.opacity = 0;
      return;
    }
    sprite.current.position.copy(s.from).addScaledVector(s.dir, life * s.len);
    mat.current.rotation = Math.atan2(s.dir.y, s.dir.x);
    mat.current.opacity = Math.sin(life * Math.PI) * 0.95;
  });

  return (
    <sprite ref={sprite} scale={[6, 0.35, 1]}>
      <spriteMaterial ref={mat} map={streak} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
    </sprite>
  );
}

export function ShootingStars() {
  const q = useQuality();
  const streak = useMemo(makeStreakTexture, []);
  if (q.reduced) return null;
  const n = q.low ? 2 : 3;
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <Shooter key={i} streak={streak} delay={1.5 + i * 3.2} />
      ))}
    </>
  );
}
