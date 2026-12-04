"use client";

import { useEffect } from "react";
import { useJourney, type QualityTier } from "@/store/journey";

/**
 * Picks a rendering tier once on mount. Deliberately conservative: a wrong
 * "high" guess costs frame rate, a wrong "low" guess only costs polish.
 */
export function detectTier(): QualityTier {
  if (typeof window === "undefined") return "high";
  const canvas = document.createElement("canvas");
  const gl = (canvas.getContext("webgl2") || canvas.getContext("webgl")) as WebGLRenderingContext | null;
  if (!gl) return "static";

  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = (dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : "") as string;
  const r = renderer.toLowerCase();
  const isMobile = /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && window.innerWidth < 1024);
  const cores = navigator.hardwareConcurrency || 4;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;

  if (isMobile) return mem >= 4 && cores >= 6 ? "medium" : "low";
  if (/swiftshader|llvmpipe|software/.test(r)) return "low";
  if (/intel.*(hd|uhd) graphics (4|5|6)\d\d/.test(r)) return "medium";
  if (cores <= 4 || mem <= 4) return "medium";
  return "high";
}

export function useDeviceProfile() {
  const setTier = useJourney((s) => s.setTier);
  const setReducedMotion = useJourney((s) => s.setReducedMotion);
  const setIsTouch = useJourney((s) => s.setIsTouch);

  useEffect(() => {
    setTier(detectTier());
    setIsTouch(window.matchMedia("(pointer: coarse)").matches);

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => {
      setReducedMotion(mq.matches);
      // Autoplay is motion the user did not ask for; stop it if the preference flips mid-ride.
      if (mq.matches && useJourney.getState().autoplay) useJourney.getState().setAutoplay(false);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [setTier, setReducedMotion, setIsTouch]);
}
