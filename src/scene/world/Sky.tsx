"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "@/lib/motion";

const vertex = /* glsl */ `
  varying vec3 vDir;
  void main() {
    vDir = normalize(position);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */ `
  uniform float uTime;
  uniform float uFinale;
  varying vec3 vDir;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    float h = clamp(vDir.y, -1.0, 1.0);
    // night palette
    vec3 zenith = vec3(0.012, 0.008, 0.01);
    vec3 mid = vec3(0.05, 0.02, 0.03);
    vec3 horizon = vec3(0.24, 0.06, 0.08);
    // dawn palette (finale)
    vec3 zenithD = vec3(0.03, 0.025, 0.06);
    vec3 midD = vec3(0.16, 0.11, 0.2);
    vec3 horizonD = vec3(0.55, 0.3, 0.25);

    zenith = mix(zenith, zenithD, uFinale);
    mid = mix(mid, midD, uFinale);
    horizon = mix(horizon, horizonD, uFinale);

    float t1 = smoothstep(0.0, 0.12, h);
    float t2 = smoothstep(0.1, 0.6, h);
    vec3 col = mix(horizon, mid, t1);
    col = mix(col, zenith, t2);

    // thin red band hugging the horizon ahead (-Z)
    float ahead = clamp(-vDir.z, 0.0, 1.0);
    float bandF = exp(-pow((h - 0.02) * 28.0, 2.0)) * (0.35 + 0.65 * ahead);
    col += bandF * mix(vec3(0.85, 0.1, 0.15), vec3(0.9, 0.5, 0.35), uFinale) * 0.55;

    // retro striped sun low on the horizon ahead, blazing red-orange
    vec3 sunDir = normalize(vec3(0.0, mix(0.2, 0.26, uFinale), -1.0));
    float sunR = 0.2;
    float sd = length(vec2(vDir.x - sunDir.x, (vDir.y - sunDir.y)) * 1.0) / max(0.0001, -vDir.z);
    float inDisc = (1.0 - smoothstep(sunR - 0.006, sunR, sd)) * step(0.0, -vDir.z);
    // horizontal slats get thicker toward the bottom of the disc
    float yy = (vDir.y - (sunDir.y - sunR * 0.9)) / (sunR * 1.8);
    float slat = step(0.5, fract(yy * 9.0 + 0.0)) ;
    float cut = yy < 0.5 ? mix(1.0, slat, smoothstep(0.55, 0.15, yy)) : 1.0;
    vec3 sunCol = mix(vec3(0.9, 0.04, 0.1), vec3(1.0, 0.28, 0.16), smoothstep(0.0, 1.0, yy));
    col = mix(col, sunCol * 0.95, inDisc * cut * step(0.0, h + 0.002));
    // glow around the sun
    float halo = exp(-pow(sd * 3.2, 2.0)) * step(0.0, -vDir.z);
    col += halo * vec3(0.55, 0.05, 0.08) * 0.55;

    // stars
    vec3 scaled = vDir * 420.0;
    vec3 cell = floor(scaled);
    float s = hash(cell);
    vec3 offset = vec3(hash(cell + 1.7), hash(cell + 3.1), hash(cell + 5.3));
    float dist = length(fract(scaled) - offset);
    float star = step(0.992, s) * (1.0 - smoothstep(0.03, 0.12, dist)) * smoothstep(0.03, 0.3, h);
    float twinkle = 0.55 + 0.45 * sin(uTime * (1.5 + s * 3.0) + s * 40.0);
    col += star * twinkle * (0.5 + 0.8 * hash(cell + 9.0)) * (1.0 - uFinale * 0.6) * vec3(1.0, 0.9, 0.9);

    // below horizon fades to ground tone
    col = mix(vec3(0.025, 0.018, 0.02), col, smoothstep(-0.08, 0.0, h));

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function Sky() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { uTime: { value: 0 }, uFinale: { value: 0 } },
      }),
    [],
  );

  useFrame(() => {
    material.uniforms.uTime.value = motion.time;
    material.uniforms.uFinale.value = motion.finale;
  });

  return (
    <mesh material={material} renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[1000, 32, 16]} />
    </mesh>
  );
}
