"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "@/lib/motion";

const NIGHT_SKY = new THREE.Color("#3a1f26");
const DAWN_SKY = new THREE.Color("#8a5a5e");
const NIGHT_KEY = new THREE.Color("#e8e4e6");
const DAWN_KEY = new THREE.Color("#ffd1b0");

/** Global lights: neutral moon key light + hemisphere fill. Both blend to dawn in the finale. */
export function Lighting() {
  const hemi = useRef<THREE.HemisphereLight>(null);
  const key = useRef<THREE.DirectionalLight>(null);

  useFrame(() => {
    const f = motion.finale;
    if (hemi.current) {
      hemi.current.color.copy(NIGHT_SKY).lerp(DAWN_SKY, f);
      hemi.current.intensity = 0.45 + f * 0.5;
    }
    if (key.current) {
      key.current.color.copy(NIGHT_KEY).lerp(DAWN_KEY, f);
      key.current.intensity = 2.6 + f * 1.2;
    }
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={[NIGHT_SKY, "#050507", 0.45]} />
      <directionalLight ref={key} position={[-7, 10, 5]} intensity={2.6} color={NIGHT_KEY} />
      <directionalLight position={[6, 4, -8]} intensity={0.7} color="#ff2a3a" />
      <directionalLight position={[5, 6, 8]} intensity={0.9} color="#f3ecdc" />
    </>
  );
}
