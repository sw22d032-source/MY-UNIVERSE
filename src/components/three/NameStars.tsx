"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { content } from "@/content";
import { damp } from "./assets";
import { useQuality } from "./quality";

/**
 * Нэрийг canvas дээр зурж, үсгийн пикселүүдээс цэг түүнэ.
 * Тэнгэрт тархсан одод тэдгээр цэг рүү нийлж нэрийг гэрлээр бичнэ.
 */
function sampleText(lines: string[], count: number) {
  const W = 1400;
  const lineH = 260;
  const H = lineH * lines.length + 40;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  // Хамгийн урт мөрөнд тааруулж фонтын хэмжээг сонгоно
  let size = 230;
  const longest = lines.reduce((a, b) => (b.length > a.length ? b : a), "");
  const font = (s: number) => `600 ${s}px "Cormorant Garamond", "Times New Roman", serif`;
  g.font = font(size);
  while (g.measureText(longest).width > W * 0.94 && size > 60) {
    size -= 8;
    g.font = font(size);
  }
  lines.forEach((ln, i) => g.fillText(ln, W / 2, 20 + lineH * i + lineH / 2));

  // Үсгийн ард гарах зөөлөн алтлаг гэрлийн давхарга
  const glow = document.createElement("canvas");
  glow.width = W;
  glow.height = H;
  const gg = glow.getContext("2d")!;
  gg.font = g.font;
  gg.textAlign = "center";
  gg.textBaseline = "middle";
  gg.shadowColor = "rgba(255,200,120,0.9)";
  gg.shadowBlur = 46;
  gg.fillStyle = "rgba(255,214,150,0.12)";
  lines.forEach((ln, i) => gg.fillText(ln, W / 2, 20 + lineH * i + lineH / 2));
  gg.shadowBlur = 8;
  gg.fillStyle = "rgba(255,236,205,0.07)";
  lines.forEach((ln, i) => gg.fillText(ln, W / 2, 20 + lineH * i + lineH / 2));

  const data = g.getImageData(0, 0, W, H).data;
  const pts: [number, number][] = [];
  const step = 2;
  for (let y = 0; y < H; y += step) {
    for (let x = 0; x < W; x += step) {
      if (data[(y * W + x) * 4 + 3] > 140) pts.push([x, y]);
    }
  }
  // Санамсаргүйгээр холих
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  const out = pts.slice(0, count);
  // Текстийн бодит хүрээ
  let minX = W, maxX = 0, minY = H, maxY = 0;
  out.forEach(([x, y]) => {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
  });
  return { pts: out, minX, maxX, minY, maxY, glow, W, H };
}

export function NameStars({ glow, active }: { glow: THREE.Texture; active: boolean }) {
  const q = useQuality();
  const { size } = useThree();
  const portrait = size.width / size.height < 1;
  // Particle-ийн тоог дэлгэцийн хэмжээнд тохируулна
  const area = THREE.MathUtils.clamp((size.width * size.height) / (1280 * 760), 0.55, 1);
  const count = Math.round((q.low ? 2600 : 4600) * area);
  const pointsRef = useRef<THREE.Points>(null);
  const mat = useRef<THREE.PointsMaterial>(null);
  const state = useRef({ t: 0 });

  const glowMat = useRef<THREE.MeshBasicMaterial>(null);

  const { geo, scattered, target, current, delays, glowTex, glowSize, glowPos } = useMemo(() => {
    const lines = portrait ? content.nameStars.lines : [content.nameStars.lines.join("")];
    const s = sampleText(lines, count);
    const n = s.pts.length;
    // Дэлгэцэд багтаах: камер z=12 үед харагдах өргөн
    const halfH = Math.tan(THREE.MathUtils.degToRad(25)) * 12;
    const halfW = halfH * (size.width / size.height);
    const textW = s.maxX - s.minX || 1;
    const textH = s.maxY - s.minY || 1;
    const short = size.height < 700;
    const scale = Math.min(
      (halfW * 2 * (portrait ? 0.78 : 0.8)) / textW,
      (halfH * (portrait ? (short ? 0.34 : 0.44) : 0.34)) / textH
    );
    const cx = (s.minX + s.maxX) / 2;
    const cy = (s.minY + s.maxY) / 2;
    const yOffset = portrait ? halfH * (short ? 0.5 : 0.38) : halfH * 0.24;

    const target = new Float32Array(n * 3);
    const scattered = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const delays = new Float32Array(n);
    const gold = new THREE.Color("#ffe1a8");
    const pink = new THREE.Color("#ff9ad2");
    const tmp = new THREE.Color();
    s.pts.forEach(([x, y], i) => {
      const tx = (x - cx) * scale;
      const ty = -(y - cy) * scale + yOffset;
      target.set([tx, ty, (Math.random() - 0.5) * 0.15], i * 3);
      const r = 16 + Math.random() * 14;
      const th = Math.random() * Math.PI * 2;
      const u = Math.random() * 2 - 1;
      const sq = Math.sqrt(1 - u * u);
      scattered.set([r * sq * Math.cos(th), r * u, r * sq * Math.sin(th) - 8], i * 3);
      // Зүүнээс баруун тийш алтлаг → ягаан
      tmp.copy(gold).lerp(pink, (x - s.minX) / textW);
      if (Math.random() < 0.08) tmp.setRGB(1, 1, 1);
      col.set([tmp.r, tmp.g, tmp.b], i * 3);
      // Үсгүүд зүүнээс баруун тийш ар араасаа бичигдэнэ
      delays[i] = ((x - s.minX) / textW) * 1.6 + Math.random() * 0.35;
    });
    const current = scattered.slice();
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(current, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 40);
    const glowTex = new THREE.CanvasTexture(s.glow);
    glowTex.colorSpace = THREE.SRGBColorSpace;
    const glowSize: [number, number] = [s.W * scale, s.H * scale];
    const glowPos: [number, number, number] = [(s.W / 2 - cx) * scale, -(s.H / 2 - cy) * scale + yOffset, -0.2];
    return { geo, scattered, target, current, delays, glowTex, glowSize, glowPos };
  }, [count, portrait, size.width, size.height]);

  useFrame((s, dt) => {
    const p = pointsRef.current;
    const m = mat.current;
    if (!p || !m) return;
    const st = state.current;
    st.t = active ? st.t + dt : 0;
    m.opacity += ((active ? 1 : 0) - m.opacity) * damp(dt, active ? 1.5 : 3);
    p.visible = m.opacity > 0.01;
    // Одод бүрэлдэж дууссаны дараа алтлаг гэрэл зөөлөн асна
    if (glowMat.current) {
      const target = active && (q.reduced || st.t > 2.4) ? 0.55 + Math.sin(s.clock.elapsedTime * 1.2) * 0.08 : 0;
      glowMat.current.opacity += (target - glowMat.current.opacity) * damp(dt, 1.2);
    }
    if (!p.visible) {
      current.set(scattered);
      return;
    }
    const n = delays.length;
    const tw = s.clock.elapsedTime;
    for (let i = 0; i < n; i++) {
      const local = q.reduced ? 1 : (st.t - 0.4 - delays[i]) / 1.4;
      const e = active ? 1 - Math.pow(1 - THREE.MathUtils.clamp(local, 0, 1), 3) : 0;
      const k = i * 3;
      // Нийлсний дараа жаахан чичирч анивчина
      const jitter = e > 0.99 && !q.reduced ? Math.sin(tw * 2 + i) * 0.012 : 0;
      current[k] = scattered[k] + (target[k] - scattered[k]) * e + jitter;
      current[k + 1] = scattered[k + 1] + (target[k + 1] - scattered[k + 1]) * e;
      current[k + 2] = scattered[k + 2] + (target[k + 2] - scattered[k + 2]) * e;
    }
    (p.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
    m.size = (q.low ? 0.13 : 0.11) * (1 + Math.sin(tw * 1.6) * 0.06);
  });

  return (
    <group>
      <mesh position={glowPos}>
        <planeGeometry args={glowSize} />
        <meshBasicMaterial ref={glowMat} map={glowTex} transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    <points ref={pointsRef} geometry={geo} frustumCulled={false}>
      <pointsMaterial
        ref={mat}
        map={glow}
        size={0.085}
        vertexColors
        transparent
        opacity={0}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
    </group>
  );
}
