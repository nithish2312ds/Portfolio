"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "@/lib/motion";
import { wrap } from "@/lib/math";
import { useJourney } from "@/store/journey";
import { Motorcycle, WHEEL_RADIUS, type WheelHandles } from "./Motorcycle";
import { Rider } from "./Rider";

export const LAMP_SPACING = 42;
export const LAMP_PHASE_OFFSET = 10;

/**
 * Bike + rider + attached lights. Handles per-frame animation: wheel spin,
 * lane drift, lean, speed bob and the "passing under a streetlight" pulse.
 */
export function BikeRig() {
  const group = useRef<THREE.Group>(null);
  const wheels = useRef<WheelHandles | null>(null);
  const headTarget = useMemo(() => new THREE.Object3D(), []);
  const lampLight = useRef<THREE.PointLight>(null);
  const headlight = useRef<THREE.SpotLight>(null);
  const tier = useJourney((s) => s.tier);
  const reduced = useJourney((s) => s.reducedMotion);

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const { speed, laneX, lean, time } = motion;
    const speedFactor = Math.min(1, Math.abs(speed) / 40);

    g.position.x = laneX;
    g.position.y = reduced ? 0 : Math.sin(time * 17) * 0.004 * speedFactor + Math.sin(time * 5.3) * 0.003;
    g.rotation.z = lean;
    g.rotation.y = -lean * 0.35;
    g.rotation.x = reduced ? 0 : -speedFactor * 0.01;

    const omega = speed / WHEEL_RADIUS;
    // rolling toward -Z is a negative rotation about the X axle
    if (wheels.current?.front) wheels.current.front.rotation.x -= omega * dt;
    if (wheels.current?.rear) wheels.current.rear.rotation.x -= omega * dt;

    if (lampLight.current) {
      const phase = wrap(motion.distance + LAMP_PHASE_OFFSET, LAMP_SPACING) / LAMP_SPACING;
      const proximity = Math.exp(-Math.pow((phase - 0.5) * 5, 2));
      lampLight.current.intensity = 6 + proximity * 70;
    }
    if (headlight.current && headlight.current.target !== headTarget) headlight.current.target = headTarget;
  });

  return (
    <group ref={group}>
      <Motorcycle ref={wheels} />
      <Rider />

      {/* headlight beam */}
      {tier !== "low" && (
        <>
          <spotLight
            ref={headlight}
            position={[0, 0.91, -0.8]}
            color="#d9e8ff"
            intensity={160}
            distance={80}
            angle={0.42}
            penumbra={0.7}
            decay={1.6}
          />
          <primitive object={headTarget} position={[0, -0.5, -40]} />
        </>
      )}
      {/* tail light glow */}
      <pointLight position={[0, 0.9, 1.0]} color="#ff2a3a" intensity={0.7} distance={1.6} decay={2} />
      {/* soft fill so the matte-black bike reads at checkpoint angles */}
      <pointLight position={[3.2, 2.6, 2.4]} color="#ece6e8" intensity={10} distance={9} decay={2} />
      <pointLight position={[-3.4, 2.2, -1.5]} color="#ffd6d9" intensity={6} distance={8} decay={2} />
      {/* streetlight pulse overhead */}
      <pointLight ref={lampLight} position={[1.6, 4.5, -0.6]} color="#f3ecdc" intensity={6} distance={14} decay={2} />
    </group>
  );
}
