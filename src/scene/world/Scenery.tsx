"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "@/lib/motion";
import { useSharedMaterials } from "@/scene/materials";
import { useJourney } from "@/store/journey";

const HILL_COUNT = 14;
const HILL_SPACING = 170;
const LOOP = HILL_COUNT * HILL_SPACING;

/** Deterministic pseudo-random so the scenery is identical on every visit. */
const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Low-poly hill silhouettes on both sides, cycling along the road. They sit
 * far enough from the camera to parallax slowly against the streetlights.
 * In the finale they sink away so the horizon opens up.
 */
export function Scenery() {
  const m = useSharedMaterials();
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tier = useJourney((s) => s.tier);
  const count = tier === "low" ? Math.floor(HILL_COUNT * 0.6) : HILL_COUNT;

  const hills = useMemo(
    () =>
      Array.from({ length: HILL_COUNT }, (_, i) => ({
        along: i * HILL_SPACING + rnd(i) * 60,
        x: (i % 2 === 0 ? 1 : -1) * (75 + rnd(i + 10) * 90),
        sx: 60 + rnd(i + 20) * 70,
        sy: 14 + rnd(i + 30) * 22,
        sz: 50 + rnd(i + 40) * 60,
        rot: rnd(i + 50) * Math.PI,
      })),
    [],
  );

  useFrame(() => {
    if (!mesh.current) return;
    const d = motion.distance;
    const sink = motion.finale;
    for (let i = 0; i < count; i++) {
      const h = hills[i];
      // position relative to the rider, looping every LOOP metres
      let z = -(((h.along - d) % LOOP + LOOP) % LOOP) + 120;
      if (z > 120) z -= LOOP;
      dummy.position.set(h.x, -h.sy * 0.35 - sink * h.sy * 1.3, z);
      dummy.rotation.set(0, h.rot, 0);
      dummy.scale.set(h.sx, h.sy, h.sz);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    }
    mesh.current.count = count;
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, HILL_COUNT]} material={m.hill} frustumCulled={false}>
      <icosahedronGeometry args={[1, 1]} />
    </instancedMesh>
  );
}
