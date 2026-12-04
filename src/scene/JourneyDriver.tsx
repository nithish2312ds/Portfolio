"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { FINALE_START, TOTAL_DISTANCE, checkpointAt } from "@/data/checkpoints";
import { clamp, damp, smoothstep } from "@/lib/math";
import { laneAt, motion } from "@/lib/motion";
import { useJourney } from "@/store/journey";
import { isTravelling } from "@/lib/travel";

const NIGHT_FOG = new THREE.Color("#120a0d");
const DAWN_FOG = new THREE.Color("#3a2a35");

/**
 * Advances the smoothed journey each frame and derives speed, lane, lean,
 * finale blend and the active checkpoint. Runs inside the Canvas so it
 * shares the render clock.
 */
export function JourneyDriver() {
  const scene = useThree((s) => s.scene);
  const prev = useRef({ distance: 0, lane: 0 });
  const fog = useRef<THREE.FogExp2 | null>(null);
  const reduced = useJourney((s) => s.reducedMotion);

  useFrame((_, rawDt) => {
    const dt = Math.min(0.05, rawDt);
    motion.time += dt;

    // follow the target with a short lag so scrolling feels weighty
    const lambda = reduced ? 30 : 2.4;
    motion.distance = damp(motion.distance, motion.target, lambda, dt);
    if (Math.abs(motion.target - motion.distance) < 0.002) motion.distance = motion.target;

    const rawSpeed = (motion.distance - prev.current.distance) / dt;
    motion.speed = damp(motion.speed, rawSpeed, 6, dt);
    prev.current.distance = motion.distance;
    motion.progress = motion.distance / TOTAL_DISTANCE;

    // lane drift + lean derived from its slope and current speed
    const lane = laneAt(motion.distance);
    const slope = (lane - prev.current.lane) / Math.max(dt * Math.max(Math.abs(motion.speed), 0.001), 1e-4);
    prev.current.lane = lane;
    motion.laneX = damp(motion.laneX, lane, 4, dt);
    const leanTarget = clamp(-slope * 1.6 * Math.min(1, Math.abs(motion.speed) / 30), -0.3, 0.3);
    motion.lean = damp(motion.lean, reduced ? 0 : leanTarget, 3, dt);

    motion.finale = smoothstep(FINALE_START, FINALE_START + 320, motion.distance);

    // checkpoint activation
    // While a nav tween passes through checkpoints, only the destination counts.
    const cp = checkpointAt(motion.distance);
    const store = useJourney.getState();
    const id = cp && (!isTravelling() || checkpointAt(motion.target)?.id === cp.id) ? cp.id : null;
    if (store.activeCheckpoint !== id) store.setActiveCheckpoint(id);

    const blendTarget = cp ? 1 : 0;
    motion.cameraBlend = damp(motion.cameraBlend, blendTarget, reduced ? 30 : 1.6, dt);

    // fog tracks the finale palette
    if (!fog.current) {
      fog.current = new THREE.FogExp2(NIGHT_FOG.getHex(), 0.0048);
      scene.fog = fog.current;
    }
    fog.current.color.copy(NIGHT_FOG).lerp(DAWN_FOG, motion.finale);
    fog.current.density = 0.0048 - motion.finale * 0.0016;
  });

  return null;
}
