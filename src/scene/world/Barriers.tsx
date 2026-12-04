"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "@/lib/motion";
import { useSharedMaterials } from "@/scene/materials";
import { RAIL_X, ROAD_AHEAD, ROAD_BEHIND } from "./roadShader";

const POST_SPACING = 4;
const PER_SIDE = Math.ceil((ROAD_AHEAD + ROAD_BEHIND) / POST_SPACING) + 1;
const COUNT = PER_SIDE * 2;
const RAIL_Y = 0.62;

/**
 * Guardrails: two continuous beams plus instanced posts that scroll past.
 * They disappear as the finale opens the road up.
 */
export function Barriers() {
  const m = useSharedMaterials();
  const posts = useRef<THREE.InstancedMesh>(null);
  const rails = useRef<THREE.Group>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const length = ROAD_AHEAD + ROAD_BEHIND;
  const centerZ = -(ROAD_AHEAD - ROAD_BEHIND) / 2;

  useFrame(() => {
    if (!posts.current) return;
    const d = motion.distance;
    const s = 1 - motion.finale;
    const firstAlong = Math.floor((d - ROAD_BEHIND) / POST_SPACING) * POST_SPACING;
    for (let i = 0; i < PER_SIDE; i++) {
      const z = -(firstAlong + i * POST_SPACING - d);
      for (let side = 0; side < 2; side++) {
        const sx = side === 0 ? 1 : -1;
        dummy.position.set(sx * RAIL_X, 0.33 * s, z);
        dummy.scale.set(1, s, 1);
        dummy.updateMatrix();
        posts.current.setMatrixAt(i * 2 + side, dummy.matrix);
      }
    }
    posts.current.instanceMatrix.needsUpdate = true;
    if (rails.current) {
      rails.current.scale.y = Math.max(0.0001, s);
      rails.current.visible = s > 0.02;
    }
  });

  return (
    <group>
      <instancedMesh ref={posts} args={[undefined, undefined, COUNT]} material={m.post} frustumCulled={false}>
        <boxGeometry args={[0.12, 0.66, 0.12]} />
      </instancedMesh>
      <group ref={rails}>
        <mesh position={[RAIL_X, RAIL_Y, centerZ]} material={m.rail}>
          <boxGeometry args={[0.06, 0.3, length]} />
        </mesh>
        <mesh position={[-RAIL_X, RAIL_Y, centerZ]} material={m.rail}>
          <boxGeometry args={[0.06, 0.3, length]} />
        </mesh>
      </group>
    </group>
  );
}
