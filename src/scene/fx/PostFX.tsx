"use client";

import { Bloom, EffectComposer, Noise, Vignette, ChromaticAberration } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { useJourney } from "@/store/journey";

/**
 * Tier-gated post-processing. Bloom carries the lamp heads, headlight and
 * signs; grain + vignette give the film look. Low tier skips it entirely.
 */
export function PostFX() {
  const tier = useJourney((s) => s.tier);
  if (tier === "low" || tier === "static") return null;
  const high = tier === "high";

  return (
    <EffectComposer multisampling={high ? 4 : 0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={high ? 0.9 : 0.7} luminanceThreshold={0.85} luminanceSmoothing={0.2} radius={0.7} />
      <Vignette eskil={false} offset={0.25} darkness={0.75} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={high ? 0.35 : 0.25} />
      {high ? <ChromaticAberration offset={[0.0006, 0.0004]} radialModulation modulationOffset={0.4} /> : <></>}
    </EffectComposer>
  );
}
