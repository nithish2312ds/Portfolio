"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { TOTAL_DISTANCE } from "@/data/checkpoints";
import { motion } from "@/lib/motion";
import { ROAD_AHEAD, ROAD_BEHIND } from "@/scene/world/roadShader";
import { useSharedMaterials } from "@/scene/materials";
import { createBannerTexture } from "./signTexture";

/** Where the banner hangs: just past the point where the bike stops. */
const AT = TOTAL_DISTANCE + 16;
const SPAN = 15;
const POST_H = 6.4;
const BANNER_W = 13.4;
const BANNER_H = 2.9;
const SEGMENTS = 24;

/**
 * "END OF THE ROAD" strung across the highway after the last stop. Two
 * slim posts, a cable, and a paper banner that sags a little in the middle
 * and breathes in the wind. A down-light keeps it readable at night.
 */
export function EndBanner() {
  const m = useSharedMaterials();
  const group = useRef<THREE.Group>(null);
  const banner = useRef<THREE.Mesh>(null);
  const texture = useMemo(() => createBannerTexture("END OF THE ROAD", "thanks for riding — nithish"), []);
  useEffect(() => () => texture.dispose(), [texture]);

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: texture,
        emissiveMap: texture,
        emissive: new THREE.Color("#ffffff"),
        emissiveIntensity: 0.08,
        roughness: 0.85,
        metalness: 0,
        side: THREE.DoubleSide,
      }),
    [texture],
  );
  useEffect(() => () => material.dispose(), [material]);

  const geometry = useMemo(() => new THREE.PlaneGeometry(BANNER_W, BANNER_H, SEGMENTS, 4), []);
  const base = useMemo(() => (geometry.attributes.position.array as Float32Array).slice(), [geometry]);

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const z = -(AT - motion.distance);
    const visible = z < ROAD_BEHIND && z > -ROAD_AHEAD;
    g.visible = visible;
    if (!visible) return;
    g.position.z = z;

    // sag + a slow ripple so the paper reads as paper, not a billboard
    const pos = geometry.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const t = motion.time;
    for (let i = 0; i < arr.length; i += 3) {
      const x = base[i];
      const nx = x / (BANNER_W / 2); // -1..1
      const sag = -(1 - nx * nx) * 0.28;
      const ripple = Math.sin(nx * 6.0 + t * 1.6) * 0.06 * (1 - Math.abs(nx) * 0.6);
      arr[i + 1] = base[i + 1] + sag;
      arr[i + 2] = base[i + 2] + ripple;
    }
    pos.needsUpdate = true;
    geometry.computeVertexNormals();
  });

  return (
    <group ref={group}>
      {/* posts */}
      {[SPAN / 2, -SPAN / 2].map((x) => (
        <mesh key={x} position={[x, POST_H / 2, 0]} material={m.pole}>
          <cylinderGeometry args={[0.07, 0.1, POST_H, 7]} />
        </mesh>
      ))}
      {/* cable */}
      <mesh position={[0, POST_H - 0.05, 0]} rotation={[0, 0, Math.PI / 2]} material={m.rail}>
        <cylinderGeometry args={[0.012, 0.012, SPAN, 5]} />
      </mesh>
      {/* banner hanging from the cable, facing the rider (+Z) */}
      <mesh ref={banner} position={[0, POST_H - 0.1 - BANNER_H / 2, 0.02]} geometry={geometry} material={material} />
      {/* ties at the corners */}
      {[BANNER_W / 2 - 0.1, -(BANNER_W / 2 - 0.1)].map((x) => (
        <mesh key={x} position={[x, POST_H - 0.08, 0.02]} material={m.accent}>
          <boxGeometry args={[0.12, 0.12, 0.08]} />
        </mesh>
      ))}
      <pointLight position={[0, POST_H - 1.4, 2.4]} color="#fff2e4" intensity={7} distance={10} decay={2} />
    </group>
  );
}
