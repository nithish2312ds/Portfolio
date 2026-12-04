"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { motion } from "@/lib/motion";
import { useJourney } from "@/store/journey";
import { LAMP_SPACING, LAMP_PHASE_OFFSET } from "@/scene/rider/BikeRig";
import { createRoadMaterial, ROAD_AHEAD, ROAD_BEHIND, ROAD_WIDTH } from "./roadShader";

/**
 * The road is a single plane with a procedural shader: asphalt grain, lane
 * paint, red reflectors, streetlight pools, the headlight cone and a
 * contact shadow – all computed from the journey distance, so it scrolls
 * for free and costs one draw call.
 */
export function Highway() {
  const material = useMemo(() => createRoadMaterial(), []);
  const tier = useJourney((s) => s.tier);

  useFrame(() => {
    material.uniforms.uDistance.value = motion.distance;
    material.uniforms.uBikeX.value = motion.laneX;
    material.uniforms.uFinale.value = motion.finale;
    material.uniforms.uLampSpacing.value = LAMP_SPACING;
    material.uniforms.uLampOffset.value = LAMP_PHASE_OFFSET;
    material.uniforms.uHeadlight.value = tier === "low" ? 1.0 : 0.85;
  });

  const length = ROAD_AHEAD + ROAD_BEHIND;
  const centerZ = -(ROAD_AHEAD - ROAD_BEHIND) / 2;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, centerZ]} material={material}>
        <planeGeometry args={[ROAD_WIDTH, length, 1, 1]} />
      </mesh>
      {/* dark ground plane so the world beyond the verge is not a void */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, centerZ]}>
        <planeGeometry args={[900, length + 400, 1, 1]} />
        <meshStandardMaterial color="#05060a" roughness={1} metalness={0} />
      </mesh>
    </group>
  );
}
