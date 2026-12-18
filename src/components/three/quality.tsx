"use client";

import { createContext, useContext } from "react";

/**
 * low     — утас, сул төхөөрөмж: particle цөөн, bloom хөнгөн, shader-ийн octave бага
 * reduced — хэрэглэгч "Reduce motion" асаасан: хөдөлгөөн удаан, parallax болон харвах од байхгүй
 */
export type Quality = { low: boolean; reduced: boolean };

export const QualityContext = createContext<Quality>({ low: false, reduced: false });
export const useQuality = () => useContext(QualityContext);

export function detectQuality(): Quality {
  if (typeof window === "undefined") return { low: false, reduced: false };
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 8;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return { low: coarse || small || cores <= 4, reduced };
}

/** Reduced motion үед бүх 3D хөдөлгөөнийг удаашруулах коэффициент */
export const motionOf = (q: Quality) => (q.reduced ? 0.15 : 1);
