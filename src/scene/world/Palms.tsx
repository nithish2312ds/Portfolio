"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "@/lib/motion";
import { useJourney } from "@/store/journey";
import { ROAD_BEHIND } from "./roadShader";

/**
 * Silhouette palms lining the road, Vice City style: a slim leaning trunk
 * and a crown of drooping fronds, all in one merged geometry so the whole
 * avenue is one instanced draw call. They loop along the road and sink away
 * in the finale like the buildings.
 */

const PER_SIDE = 26;
const SPACING = 31;
const LOOP = PER_SIDE * SPACING;
const COUNT = PER_SIDE * 2;
const HEIGHT = 8.5;

const rnd = (seed: number) => {
  const x = Math.sin(seed * 53.3 + 7.1) * 43758.5453;
  return x - Math.floor(x);
};

function buildPalm() {
  const pos: number[] = [];
  const tri = (a: number[], b: number[], c: number[]) => pos.push(...a, ...b, ...c);

  // trunk: tapered, gently bowed hexagonal column
  const rings = 6;
  const sides = 6;
  const ring = (t: number) => {
    const r = 0.22 - 0.1 * t;
    const bow = Math.sin(t * Math.PI * 0.5) * 0.7;
    return Array.from({ length: sides }, (_, i) => {
      const a = (i / sides) * Math.PI * 2;
      return [Math.cos(a) * r + bow, t * HEIGHT, Math.sin(a) * r];
    });
  };
  for (let k = 0; k < rings; k++) {
    const a = ring(k / rings);
    const b = ring((k + 1) / rings);
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides;
      tri(a[i], a[j], b[i]);
      tri(a[j], b[j], b[i]);
    }
  }

  // fronds: drooping ribbons radiating from the crown
  const crown = [0.7, HEIGHT, 0];
  const fronds = 9;
  const segs = 5;
  for (let f = 0; f < fronds; f++) {
    const ang = (f / fronds) * Math.PI * 2 + (f % 2) * 0.2;
    const len = 3.0 + (f % 3) * 0.45;
    const pts = [];
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const out = t * len;
      const y = Math.sin(t * Math.PI * 0.75) * 1.1 - t * t * 1.9;
      pts.push({ out, y, w: 0.42 * Math.sin(Math.PI * (0.15 + 0.85 * t)) * (1 - t * 0.5) });
    }
    const at = (p: { out: number; y: number }, side: number, w: number): number[] => {
      const px = Math.cos(ang) * p.out + -Math.sin(ang) * side * w;
      const pz = Math.sin(ang) * p.out + Math.cos(ang) * side * w;
      return [crown[0] + px, crown[1] + p.y, crown[2] + pz];
    };
    for (let s = 0; s < segs; s++) {
      const a = pts[s];
      const b = pts[s + 1];
      tri(at(a, 1, a.w), at(a, -1, a.w), at(b, 1, b.w));
      tri(at(a, -1, a.w), at(b, -1, b.w), at(b, 1, b.w));
    }
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.computeVertexNormals();
  return g;
}

export function Palms() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const geometry = useMemo(() => buildPalm(), []);
  const tier = useJourney((s) => s.tier);
  const density = tier === "low" ? 0.5 : 1;

  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#08090b",
        emissive: "#1c0408",
        roughness: 0.9,
        side: THREE.DoubleSide,
      }),
    [],
  );

  const palms = useMemo(
    () =>
      Array.from({ length: COUNT }, (_, i) => ({
        along: Math.floor(i / 2) * SPACING + rnd(i) * 9,
        x: (i % 2 === 0 ? 1 : -1) * (12.2 + rnd(i + 3) * 2.2),
        rot: rnd(i + 5) * Math.PI * 2,
        s: 0.85 + rnd(i + 8) * 0.5,
        show: rnd(i + 11) > 0.12,
      })),
    [],
  );

  useFrame(() => {
    const im = mesh.current;
    if (!im) return;
    const d = motion.distance;
    const grow = 1 - motion.finale;
    for (let i = 0; i < COUNT; i++) {
      const p = palms[i];
      let z = -((((p.along - d) % LOOP) + LOOP) % LOOP) + ROAD_BEHIND;
      if (z > ROAD_BEHIND) z -= LOOP;
      const vis = p.show && rnd(i + 0.7) < density && grow > 0.02;
      dummy.position.set(p.x, 0, z);
      dummy.rotation.set(0, p.rot, 0);
      const s = vis ? p.s * grow : 0;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[geometry, material, COUNT]} frustumCulled={false} />;
}
