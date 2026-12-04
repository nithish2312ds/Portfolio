"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "@/lib/motion";

const COUNT = 1800;

/** Deterministic 0..1 noise so the skyline is identical on every visit. */
const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * A distant city of lights that fades in for the final checkpoint, giving
 * the "road opens into a cinematic environment" moment.
 */
export function Finale() {
  const material = useRef<THREE.PointsMaterial>(null);
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const palette = [new THREE.Color("#ffd9a8"), new THREE.Color("#ff8a94"), new THREE.Color("#ffffff"), new THREE.Color("#ff2a3a")];
    for (let i = 0; i < COUNT; i++) {
      const spread = rnd(i, 1);
      pos[i * 3] = (rnd(i, 2) - 0.5) * 900 * (0.4 + spread);
      pos[i * 3 + 1] = 0.5 + rnd(i, 3) * rnd(i, 4) * 14;
      pos[i * 3 + 2] = -220 - rnd(i, 5) * 520;
      const c = palette[Math.floor(rnd(i, 6) * palette.length) % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, []);

  useFrame(() => {
    if (material.current) {
      material.current.opacity = motion.finale * 0.9;
      material.current.visible = motion.finale > 0.01;
    }
  });

  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        size={2.2}
        vertexColors
        transparent
        opacity={0}
        depthWrite={false}
        sizeAttenuation
        fog={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
