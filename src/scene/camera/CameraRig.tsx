"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { checkpoints, type CameraPreset } from "@/data/checkpoints";
import { damp } from "@/lib/math";
import { motion } from "@/lib/motion";
import { useJourney } from "@/store/journey";

const UP = new THREE.Vector3(0, 1, 0);

interface Shot {
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
}

const shot = (p: [number, number, number], l: [number, number, number], fov = 48): Shot => ({
  pos: new THREE.Vector3(...p),
  look: new THREE.Vector3(...l),
  fov,
});

/** Camera offsets relative to the bike (bike faces -Z, camera behind at +Z). */
const presets: Record<CameraPreset, Shot> = {
  rear: shot([0.75, 1.95, 6.3], [0.05, 1.15, -3.5], 46),
  "side-right": shot([5.4, 1.5, 2.6], [0, 1.0, -1.5], 42),
  "side-left-low": shot([-4.6, 0.9, 3.6], [0, 1.0, -2], 44),
  "high-rear": shot([0.6, 5.2, 9.5], [0, 0.8, -6], 46),
  "front-quarter": shot([4.2, 1.7, -5.2], [0, 0.95, 0.4], 42),
  "side-left": shot([-5.6, 1.9, 1.2], [0, 1.05, -1.0], 42),
  finale: shot([-3.2, 4.8, 11], [0.5, 1.2, -30], 50),
};

/** Mobile portrait: pull back and up so the bike and road both fit. */
const mobileAdjust = (s: Shot, out: Shot) => {
  out.pos.copy(s.pos).multiplyScalar(1.25).add(new THREE.Vector3(0, 0.9, 1.2));
  out.look.copy(s.look);
  out.fov = s.fov + 14;
};

export function CameraRig() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  const reduced = useJourney((s) => s.reducedMotion);
  const portrait = size.width < 768 || size.width < size.height;

  const tmp = useMemo(
    () => ({
      rear: shot([0, 0, 0], [0, 0, 0]),
      preset: shot([0, 0, 0], [0, 0, 0]),
      pos: new THREE.Vector3(),
      look: new THREE.Vector3(),
      smoothPos: new THREE.Vector3(0.75, 1.95, 6.3),
      smoothLook: new THREE.Vector3(0, 1.15, -3.5),
      fov: 48,
      fwd: new THREE.Vector3(),
      right: new THREE.Vector3(),
    }),
    [],
  );
  const activePreset = useRef<CameraPreset>("rear");

  useFrame((_, rawDt) => {
    const dt = Math.min(0.05, rawDt);
    const active = useJourney.getState().activeCheckpoint;
    if (active) activePreset.current = checkpoints.find((c) => c.id === active)!.camera;

    const rearBase = presets.rear;
    const presetBase = presets[activePreset.current];
    if (portrait) {
      mobileAdjust(rearBase, tmp.rear);
      mobileAdjust(presetBase, tmp.preset);
    } else {
      tmp.rear.pos.copy(rearBase.pos);
      tmp.rear.look.copy(rearBase.look);
      tmp.rear.fov = rearBase.fov;
      tmp.preset.pos.copy(presetBase.pos);
      tmp.preset.look.copy(presetBase.look);
      tmp.preset.fov = presetBase.fov;
    }

    const b = motion.cameraBlend;
    const ease = b * b * (3 - 2 * b);
    tmp.pos.copy(tmp.rear.pos).lerp(tmp.preset.pos, ease);
    tmp.look.copy(tmp.rear.look).lerp(tmp.preset.look, ease);
    const fov = THREE.MathUtils.lerp(tmp.rear.fov, tmp.preset.fov, ease);

    // follow lane drift (partially – the camera lags the bike's sway)
    tmp.pos.x += motion.laneX * 0.7;
    tmp.look.x += motion.laneX * 0.9;

    // While a checkpoint panel occupies the right of the screen, slide the
    // look target toward camera-right so the bike sits in the open left half.
    if (!portrait && ease > 0.001) {
      tmp.fwd.subVectors(tmp.look, tmp.pos).normalize();
      tmp.right.crossVectors(tmp.fwd, UP).normalize();
      tmp.look.addScaledVector(tmp.right, 1.5 * ease);
    }

    // speed effects: the camera drops back and widens slightly at speed
    const speedN = Math.min(1, Math.abs(motion.speed) / 45) * (1 - ease);
    tmp.pos.z += speedN * 0.6;
    tmp.pos.y += speedN * 0.12;

    // hand-held micro movement
    if (!reduced) {
      const t = motion.time;
      tmp.pos.x += Math.sin(t * 0.9) * 0.05 + Math.sin(t * 2.3) * 0.02;
      tmp.pos.y += Math.sin(t * 1.3 + 1) * 0.04;
      tmp.look.y += Math.sin(t * 1.1 + 2) * 0.03;
    }

    const lambda = reduced ? 30 : 3.2;
    tmp.smoothPos.x = damp(tmp.smoothPos.x, tmp.pos.x, lambda, dt);
    tmp.smoothPos.y = damp(tmp.smoothPos.y, tmp.pos.y, lambda, dt);
    tmp.smoothPos.z = damp(tmp.smoothPos.z, tmp.pos.z, lambda, dt);
    tmp.smoothLook.x = damp(tmp.smoothLook.x, tmp.look.x, lambda, dt);
    tmp.smoothLook.y = damp(tmp.smoothLook.y, tmp.look.y, lambda, dt);
    tmp.smoothLook.z = damp(tmp.smoothLook.z, tmp.look.z, lambda, dt);
    tmp.fov = damp(tmp.fov, fov + speedN * 4, lambda, dt);

    camera.position.copy(tmp.smoothPos);
    camera.lookAt(tmp.smoothLook);
    // subtle roll with the bike's lean
    camera.rotateZ(motion.lean * 0.25);
    if (Math.abs(camera.fov - tmp.fov) > 0.01) {
      camera.fov = tmp.fov;
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
