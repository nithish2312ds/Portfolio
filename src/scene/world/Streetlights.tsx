"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "@/lib/motion";
import { useSharedMaterials } from "@/scene/materials";
import { LAMP_SPACING, LAMP_PHASE_OFFSET } from "@/scene/rider/BikeRig";
import { LAMP_X, ROAD_AHEAD, ROAD_BEHIND } from "./roadShader";

const POLE_H = 9;
const ARM = 2.6;
const PER_SIDE = Math.ceil((ROAD_AHEAD + ROAD_BEHIND) / LAMP_SPACING) + 1;
const COUNT = PER_SIDE * 2;

/**
 * Instanced highway lamps on both verges. The lamp heads are emissive so
 * bloom makes them glow; the actual light on the road is computed in the
 * road shader, which keeps the real light count tiny.
 */
export function Streetlights() {
  const m = useSharedMaterials();
  const poles = useRef<THREE.InstancedMesh>(null);
  const arms = useRef<THREE.InstancedMesh>(null);
  const heads = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(() => {
    if (!poles.current || !arms.current || !heads.current) return;
    const d = motion.distance;
    const hide = motion.finale; // lamps thin out in the finale
    const firstAlong = Math.floor((d - ROAD_BEHIND + LAMP_PHASE_OFFSET) / LAMP_SPACING) * LAMP_SPACING - LAMP_PHASE_OFFSET;

    for (let i = 0; i < PER_SIDE; i++) {
      const along = firstAlong + i * LAMP_SPACING;
      const z = -(along - d);
      for (let side = 0; side < 2; side++) {
        const idx = i * 2 + side;
        const sx = side === 0 ? 1 : -1;
        const vis = z < ROAD_BEHIND && z > -ROAD_AHEAD && hide < 0.98 ? 1 : 0;
        const s = vis * (1 - hide * 0.85);

        dummy.position.set(sx * LAMP_X, POLE_H / 2, z);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        poles.current.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(sx * (LAMP_X - ARM / 2), POLE_H - 0.05, z);
        dummy.rotation.set(0, 0, sx * 0.08);
        dummy.updateMatrix();
        arms.current.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(sx * (LAMP_X - ARM), POLE_H - 0.18, z);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        heads.current.setMatrixAt(idx, dummy.matrix);
      }
    }
    poles.current.instanceMatrix.needsUpdate = true;
    arms.current.instanceMatrix.needsUpdate = true;
    heads.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <instancedMesh ref={poles} args={[undefined, undefined, COUNT]} material={m.pole} frustumCulled={false}>
        <cylinderGeometry args={[0.07, 0.11, POLE_H, 7]} />
      </instancedMesh>
      <instancedMesh ref={arms} args={[undefined, undefined, COUNT]} material={m.pole} frustumCulled={false}>
        <boxGeometry args={[ARM, 0.1, 0.1]} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[undefined, undefined, COUNT]} material={m.lampHead} frustumCulled={false}>
        <boxGeometry args={[0.65, 0.14, 0.26]} />
      </instancedMesh>
    </group>
  );
}
