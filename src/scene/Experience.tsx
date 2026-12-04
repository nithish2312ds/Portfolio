"use client";

import { Suspense, useCallback } from "react";
import { Canvas } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { useJourney } from "@/store/journey";
import { motion } from "@/lib/motion";
import { Sky } from "./world/Sky";
import { Highway } from "./world/Highway";
import { Streetlights } from "./world/Streetlights";
import { Barriers } from "./world/Barriers";
import { Scenery } from "./world/Scenery";
import { Buildings } from "./world/Buildings";
import { Palms } from "./world/Palms";
import { Finale } from "./world/Finale";
import { BikeRig } from "./rider/BikeRig";
import { CheckpointSystem } from "./checkpoints/CheckpointSystem";
import { EndBanner } from "./checkpoints/EndBanner";
import { CameraRig } from "./camera/CameraRig";
import { JourneyDriver } from "./JourneyDriver";
import { Lighting } from "./Lighting";
import { PostFX } from "./fx/PostFX";

/**
 * The 3D experience. Mounted once, fixed behind the UI. Everything inside
 * reads journey values from `motion` each frame – no React re-renders.
 */
export function Experience() {
  const tier = useJourney((s) => s.tier);
  const setTier = useJourney((s) => s.setTier);
  const setSceneReady = useJourney((s) => s.setSceneReady);

  // Step the tier down only on *sustained* low frame rate, and never during
  // the first seconds while shaders compile and the page settles.
  const onDecline = useCallback(() => {
    if (motion.time < 6) return;
    const t = useJourney.getState().tier;
    if (t === "high") setTier("medium");
    else if (t === "medium") setTier("low");
  }, [setTier]);

  const high = tier === "high";

  return (
    <Canvas
      dpr={[1, high ? 1.5 : 1]}
      gl={{
        antialias: !high, // the composer multisamples on high tier
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
        stencil: false,
      }}
      camera={{ fov: 48, near: 0.1, far: 1600, position: [0.75, 1.95, 6.3] }}
      onCreated={() => setSceneReady(true)}
      style={{ position: "fixed", inset: 0, zIndex: 0 }}
      aria-hidden
    >
      <color attach="background" args={["#07080a"]} />
      <PerformanceMonitor onDecline={onDecline} bounds={() => [30, 60]} ms={800} iterations={5} flipflops={1} />
      <Suspense fallback={null}>
        <Sky />
        <Lighting />
        <Highway />
        <Streetlights />
        <Barriers />
        <Scenery />
        <Buildings />
        <Palms />
        <Finale />
        <BikeRig />
        <CheckpointSystem />
        <EndBanner />
        <CameraRig />
        <JourneyDriver />
        <PostFX />
      </Suspense>
    </Canvas>
  );
}
