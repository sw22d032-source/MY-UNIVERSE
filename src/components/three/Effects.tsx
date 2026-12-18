"use client";

import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";

/** Post-processing — тусдаа chunk болж lazy load хийгдэнэ */
export default function Effects({ low }: { low: boolean }) {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        mipmapBlur
        levels={low ? 4 : 7}
        intensity={low ? 0.8 : 0.95}
        luminanceThreshold={0.5}
        luminanceSmoothing={0.3}
        radius={0.7}
      />
      <Vignette eskil={false} offset={0.28} darkness={0.65} />
    </EffectComposer>
  );
}
