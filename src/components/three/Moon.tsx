"use client";

import { useFrame, useLoader, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { damp } from "./assets";
import { motionOf, useQuality } from "./quality";

/**
 * Бодит сарны текстур (NASA-гийн өгөгдлөөс, three.js репо) + түүнээс гаргасан normal map.
 * Тогоонуудын гэрэл сүүдэр normal map-аар бодитоор гарна.
 */
export function Moon({ glow, away = false }: { glow: THREE.Texture; away?: boolean }) {
  const q = useQuality();
  const m = motionOf(q);
  const [map, normal] = useLoader(THREE.TextureLoader, ["/textures/moon.jpg", "/textures/moon_normal.jpg"]);
  const { gl, size } = useThree();

  useMemo(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    normal.anisotropy = map.anisotropy;
  }, [map, normal, gl]);

  const tilt = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.SpriteMaterial>(null);
  const light = useRef<THREE.DirectionalLight>(null);
  const root = useRef<THREE.Group>(null);

  // Дэлгэцийн зүүн дээд буланд байрлана (утсан дээр ч текстэй давхцахгүй)
  const aspect = size.width / size.height;
  const halfH = Math.tan(THREE.MathUtils.degToRad(25)) * 30;
  const x = -Math.min(10.5, halfH * aspect * (aspect < 1 ? 0.66 : 0.6));
  const y = halfH * (aspect < 1 ? 0.8 : 0.52);
  const R = aspect < 1 ? 1.1 : 2.1;

  useEffect(() => {
    if (light.current && tilt.current) light.current.target = tilt.current;
  }, []);

  useFrame((s, dt) => {
    // Нэрийн хуудсанд текстэй давхцахгүй байхаар зөөлөн дээш гарна
    if (root.current) {
      const ty = away ? y + halfH * 0.38 : y;
      root.current.position.y += (ty - root.current.position.y) * damp(dt, 1.2);
    }
    if (body.current) body.current.rotation.y += dt * 0.02 * m;
    if (tilt.current && !q.reduced) {
      // Mouse parallax: хулганыг дагаж зөөлөн эргэнэ
      tilt.current.rotation.y += (s.pointer.x * 0.5 - tilt.current.rotation.y) * damp(dt, 1.5);
      tilt.current.rotation.x += (-s.pointer.y * 0.35 - tilt.current.rotation.x) * damp(dt, 1.5);
    }
    if (halo.current) halo.current.opacity = 0.36 + Math.sin(s.clock.elapsedTime * 0.5) * 0.06 * m;
  });

  return (
    <group ref={root} position={[x, y, -20]}>
      <directionalLight ref={light} position={[9, 2.5, 7]} intensity={3.4} color="#f6f0ff" />
      <group ref={tilt}>
        <mesh ref={body} rotation={[0.2, -1.2, 0.08]}>
          <sphereGeometry args={[R, q.low ? 64 : 128, q.low ? 64 : 128]} />
          <meshStandardMaterial
            map={map}
            normalMap={normal}
            normalScale={new THREE.Vector2(1.6, 1.6)}
            roughness={1}
            metalness={0}
            color="#ece6f7"
            emissive="#1d1446"
            emissiveIntensity={0.3}
          />
        </mesh>
      </group>
      {/* Атмосферийн ирмэгийн гэрэл (fresnel) */}
      <mesh scale={1.05}>
        <sphereGeometry args={[R, 48, 48]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexShader={/* glsl */ `
            varying vec3 vN; varying vec3 vV;
            void main(){
              vN = normalize(normalMatrix * normal);
              vec4 mv = modelViewMatrix * vec4(position,1.0);
              vV = normalize(-mv.xyz);
              gl_Position = projectionMatrix * mv;
            }`}
          fragmentShader={/* glsl */ `
            varying vec3 vN; varying vec3 vV;
            void main(){
              float f = pow(1.0 - max(dot(vN, vV), 0.0), 3.0);
              gl_FragColor = vec4(vec3(0.72, 0.6, 1.0) * f * 1.5, f);
            }`}
        />
      </mesh>
      <sprite scale={[R * 4.2, R * 4.2, 1]}>
        <spriteMaterial ref={halo} map={glow} color="#a28cff" transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
    </group>
  );
}
