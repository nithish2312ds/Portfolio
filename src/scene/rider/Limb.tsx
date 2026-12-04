"use client";

import { useMemo } from "react";
import * as THREE from "three";

interface LimbProps {
  from: [number, number, number];
  to: [number, number, number];
  radius?: number;
  material: THREE.Material;
  segments?: number;
  /** `capsule` (rounded ends, default) or `tube` (flat ends – pipes, bars). */
  kind?: "capsule" | "tube";
}

/**
 * A capsule (or plain tube) spanning two joints. Rounded ends hide the seams
 * between limb segments, so the rider reads as one body instead of stacked
 * tubes; flat-ended tubes suit fork legs, pipes and handlebars.
 */
export function Limb({ from, to, radius = 0.06, material, segments = 8, kind = "capsule" }: LimbProps) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { position: mid, quaternion: q, length: len };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion} material={material}>
      {kind === "tube" ? (
        <cylinderGeometry args={[radius, radius, Math.max(0.01, length), segments]} />
      ) : (
        <capsuleGeometry args={[radius, Math.max(0.01, length - radius * 2), 3, segments]} />
      )}
    </mesh>
  );
}
