"use client";

import { useEffect, useState } from "react";
import { motion } from "@/lib/motion";

/**
 * Subscribe a (small) React component to per-frame motion values at a
 * throttled rate. Used by HUD readouts – not by the 3D scene.
 */
export function useMotionSnapshot(fps = 12) {
  const [snap, setSnap] = useState({ distance: 0, speed: 0, progress: 0 });
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const interval = 1000 / fps;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last < interval) return;
      last = t;
      setSnap({ distance: motion.distance, speed: motion.speed, progress: motion.progress });
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [fps]);
  return snap;
}
