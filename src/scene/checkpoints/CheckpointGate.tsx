"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Checkpoint } from "@/data/checkpoints";
import { ROAD_AHEAD, ROAD_BEHIND } from "@/scene/world/roadShader";
import { motion } from "@/lib/motion";
import { useSharedMaterials } from "@/scene/materials";
import { createSignTexture } from "./signTexture";

const SPAN = 19;
const HEIGHT = 7.2;

/**
 * Overhead steel gantry carrying the checkpoint sign. Positioned by its
 * fixed distance along the road; only rendered while in the visible window.
 */
export function CheckpointGate({ checkpoint, accent }: { checkpoint: Checkpoint; accent?: string }) {
  const m = useSharedMaterials();
  const group = useRef<THREE.Group>(null);
  const texture = useMemo(() => createSignTexture(checkpoint.code, checkpoint.title, accent), [checkpoint, accent]);
  useEffect(() => () => texture.dispose(), [texture]);

  const signMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: texture,
        emissiveMap: texture,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 0.5,
        roughness: 0.5,
        metalness: 0.1,
      }),
    [texture],
  );
  useEffect(() => () => signMaterial.dispose(), [signMaterial]);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const z = -(checkpoint.distance - motion.distance);
    const visible = z < ROAD_BEHIND && z > -ROAD_AHEAD;
    g.visible = visible;
    if (visible) g.position.z = z;
  });

  return (
    <group ref={group}>
      {/* uprights */}
      <mesh position={[SPAN / 2, HEIGHT / 2, 0]} material={m.gantry}>
        <boxGeometry args={[0.45, HEIGHT, 0.45]} />
      </mesh>
      <mesh position={[-SPAN / 2, HEIGHT / 2, 0]} material={m.gantry}>
        <boxGeometry args={[0.45, HEIGHT, 0.45]} />
      </mesh>
      {/* truss */}
      <mesh position={[0, HEIGHT + 0.2, 0]} material={m.gantry}>
        <boxGeometry args={[SPAN + 0.6, 0.5, 0.5]} />
      </mesh>
      <mesh position={[0, HEIGHT - 1.9, 0]} material={m.gantry}>
        <boxGeometry args={[SPAN + 0.6, 0.18, 0.18]} />
      </mesh>
      {/* sign board, facing the rider (+Z) */}
      <mesh position={[0, HEIGHT - 0.9, 0.3]} material={signMaterial}>
        <planeGeometry args={[9.6, 2.4]} />
      </mesh>
      <mesh position={[0, HEIGHT - 0.9, 0.2]} material={m.gantry}>
        <boxGeometry args={[9.8, 2.6, 0.16]} />
      </mesh>
      {/* red beacons on the posts */}
      <mesh position={[SPAN / 2, HEIGHT + 0.6, 0]} material={m.reflector}>
        <boxGeometry args={[0.2, 0.2, 0.2]} />
      </mesh>
      <mesh position={[-SPAN / 2, HEIGHT + 0.6, 0]} material={m.reflector}>
        <boxGeometry args={[0.2, 0.2, 0.2]} />
      </mesh>
      {/* sign down-lights */}
      <pointLight position={[0, HEIGHT - 2.2, 1.6]} color="#fff0f0" intensity={14} distance={9} decay={2} />
    </group>
  );
}
