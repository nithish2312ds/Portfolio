"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { motion } from "@/lib/motion";
import { useJourney } from "@/store/journey";
import { ROAD_BEHIND } from "./roadShader";

/**
 * Low-poly buildings lining both sides of the highway, beyond the lamps.
 * One instanced box per building; the windows are drawn by the fragment
 * shader from a per-building seed, so a whole skyline is a single draw
 * call with no textures. Blocks loop along the road like the hills and
 * sink away in the finale so the horizon can open up.
 */

const PER_ROW = 40;
const SPACING = 24;
const LOOP = PER_ROW * SPACING;
/** rows: [near side offset, far side offset] from the road centre */
const ROWS = [21, 40];
const COUNT = PER_ROW * ROWS.length * 2;
/** Stepped rooftop crowns on the taller blocks. */
const CROWN_MIN_H = 24;

const rnd = (seed: number) => {
  const x = Math.sin(seed * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
};

interface Block {
  along: number;
  x: number;
  w: number;
  h: number;
  d: number;
  present: boolean;
}

const vertex = /* glsl */ `
  varying vec3 vLocal;
  varying vec3 vNormal;
  varying vec3 vScale;
  varying float vSeed;
  varying float vFogDepth;
  void main() {
    vec3 sc = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    vScale = sc;
    vLocal = position;
    vNormal = normal;
    vSeed = fract(abs(instanceMatrix[3].x) * 0.137 + sc.x * 0.71 + sc.y * 0.29);
    vec4 wp = instanceMatrix * vec4(position, 1.0);
    vec4 mv = modelViewMatrix * wp;
    vFogDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 fogColor;
  uniform float fogDensity;
  uniform float uDim;
  varying vec3 vLocal;
  varying vec3 vNormal;
  varying vec3 vScale;
  varying float vSeed;
  varying float vFogDepth;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    vec3 n = normalize(vNormal);
    float kind = vSeed; // <0.38 deco low-rise, >0.68 glass tower, else mid-rise
    bool deco = kind < 0.38;
    bool glass = kind > 0.68;
    float facing = 0.55 + 0.45 * max(0.0, dot(n, normalize(vec3(-0.5, 0.9, 0.4))));

    // base materials: warm stucco for deco blocks, near-black glass for towers
    vec3 stucco = vec3(0.19, 0.12, 0.13);
    vec3 concrete = vec3(0.08, 0.075, 0.085);
    vec3 glassBase = vec3(0.035, 0.04, 0.055);
    vec3 col = (deco ? stucco : (glass ? glassBase : concrete)) * facing;

    // sunset kiss: the lower sky bleeds red up the sides of every block
    col += vec3(0.32, 0.03, 0.06) * (0.35 + 0.65 * smoothstep(0.0, 1.0, 1.0 - abs(n.x))) * 0.22 * (1.0 - uDim);

    if (abs(n.y) < 0.5) {
      float u = abs(n.x) > 0.5 ? vLocal.z * vScale.z : vLocal.x * vScale.x;
      float v = (vLocal.y + 0.5) * vScale.y;
      vec2 cellSize = glass ? vec2(1.6, 2.4) : vec2(2.2, 2.6);
      vec2 cell = floor(vec2(u, v) / cellSize);
      vec2 f = fract(vec2(u, v) / cellSize);
      float inset = glass ? 0.06 : 0.22 + 0.1 * hash(cell + vSeed * 10.0);
      float pane = step(inset, f.x) * step(f.x, 1.0 - inset) * step(glass ? 0.1 : 0.3, f.y) * step(f.y, glass ? 0.9 : 0.78);
      float upper = step(3.4, v) * step(v, vScale.y - 1.2);
      pane *= upper;
      float r = hash(cell + vec2(vSeed * 97.0, vSeed * 13.0));
      float lit = step(glass ? 0.78 : 0.62, r) * (0.35 + 0.65 * hash(cell + 5.0 + vSeed));
      vec3 warm = vec3(1.0, 0.8, 0.55);
      vec3 neonRed = vec3(1.0, 0.16, 0.22);
      vec3 glow = mix(warm, neonRed, step(0.92, hash(cell + 2.0 + vSeed))) * lit * 1.3 * (1.0 - uDim);
      col = mix(col, glow, pane * step(0.001, lit));
      // dark glass panes, with a faint red sky reflection climbing the glass towers
      vec3 darkGlass = col * 0.55 + (glass ? vec3(0.22, 0.02, 0.05) * smoothstep(0.2, 1.0, v / vScale.y) * 0.6 : vec3(0.0));
      col = mix(col, darkGlass, pane * (1.0 - step(0.001, lit)));

      // deco racing stripes: thin red neon lines wrapping the facade
      if (deco) {
        float stripe = step(abs(fract(v / 6.0) - 0.5), 0.018) * upper;
        col = mix(col, neonRed * 2.0 * (1.0 - uDim), stripe);
      }

      // ground floor: glowing shopfront under a dark awning
      float shop = step(v, 3.2) * step(0.35, v);
      float shopCell = floor(u / 3.0);
      float shopOn = step(0.25, hash(vec2(shopCell, vSeed * 40.0)));
      float inWin = step(0.12, fract(u / 3.0)) * step(fract(u / 3.0), 0.88) * step(0.5, v) * step(v, 2.4);
      vec3 shopCol = mix(vec3(1.0, 0.72, 0.5), neonRed, step(0.55, hash(vec2(shopCell, 9.0 + vSeed * 7.0))));
      col = mix(col, shopCol * 1.15 * (1.0 - uDim), shop * shopOn * inWin);
      col = mix(col, vec3(0.02, 0.015, 0.02), step(abs(v - 2.75), 0.28) * shop); // awning
      col = mix(col, neonRed * 2.4 * (1.0 - uDim), step(abs(v - 3.05), 0.04) * shop); // awning edge light

      // big neon blade sign on some mid-rises
      float signZone = step(0.4, kind) * step(kind, 0.55);
      float sx = step(abs(u), min(vScale.x * 0.32, 4.5));
      float sv = step(vScale.y * 0.5, v) * step(v, vScale.y * 0.5 + 3.2);
      float edge = max(step(abs(abs(u) - min(vScale.x * 0.32, 4.5)), 0.1), max(step(abs(v - vScale.y * 0.5), 0.1), step(abs(v - vScale.y * 0.5 - 3.2), 0.1)));
      float bars = step(0.5, hash(vec2(floor(u * 2.0), 3.0 + vSeed * 50.0))) * step(abs(v - vScale.y * 0.5 - 1.6), 0.8);
      float signBox = signZone * sx * sv;
      col = mix(col, vec3(0.03, 0.01, 0.015), signBox);
      col = mix(col, neonRed * 2.4 * (1.0 - uDim), signBox * max(edge, bars));

      // neon trim: horizontal band under the roofline on some towers, vertical blades on a few
      float neonOn = step(0.55, vSeed);
      float band = step(abs(v - (vScale.y - 2.2)), 0.16);
      float vert = step(abs(fract(u / 7.0 + vSeed * 3.0) - 0.5), 0.012) * step(4.0, v);
      float neon2 = max(band, vert * step(0.8, vSeed)) * neonOn;
      col = mix(col, vec3(1.0, 0.12, 0.2) * 2.2 * (1.0 - uDim), neon2);
    }
    // rooftop glow on the tall blocks
    if (n.y > 0.5) {
      col += vec3(0.5, 0.02, 0.06) * step(0.8, vSeed) * (1.0 - uDim);
    }

    float fogFactor = 1.0 - exp(-fogDensity * fogDensity * vFogDepth * vFogDepth);
    col = mix(col, fogColor, clamp(fogFactor, 0.0, 1.0));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function Buildings() {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const tier = useJourney((s) => s.tier);
  const density = tier === "low" ? 0.55 : 1;

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uDim: { value: 0 } }]),
        fog: true,
      }),
    [],
  );

  const blocks = useMemo<Block[]>(() => {
    const out: Block[] = [];
    let i = 0;
    for (let side = 0; side < 2; side++) {
      const sx = side === 0 ? 1 : -1;
      ROWS.forEach((rowX, r) => {
        for (let k = 0; k < PER_ROW; k++, i++) {
          const far = r === 1;
          const gap = rnd(i * 3 + 1);
          out.push({
            along: k * SPACING + rnd(i * 3 + 2) * 10,
            x: sx * (rowX + rnd(i * 3 + 3) * (far ? 10 : 4)),
            w: (far ? 10 : 7) + rnd(i * 7 + 4) * (far ? 12 : 8),
            h: (far ? 14 : 7) + Math.pow(rnd(i * 7 + 5), 1.8) * (far ? 70 : 30),
            d: 8 + rnd(i * 7 + 6) * 10,
            // leave gaps so the hills and sky still show through
            present: gap > (far ? 0.22 : 0.4),
          });
        }
      });
    }
    return out;
  }, []);

  useFrame(() => {
    const im = mesh.current;
    if (!im) return;
    const d = motion.distance;
    const sink = motion.finale;
    material.uniforms.uDim.value = sink * 0.7;
    for (let i = 0; i < COUNT; i++) {
      const b = blocks[i];
      const show = b.present && rnd(i + 0.5) < density;
      let z = -((((b.along - d) % LOOP) + LOOP) % LOOP) + ROAD_BEHIND;
      if (z > ROAD_BEHIND) z -= LOOP;
      const h = b.h * (1 - sink);
      if (!show || h < 0.3) {
        dummy.scale.set(0, 0, 0);
      } else {
        dummy.position.set(b.x, h / 2 - 0.05, z);
        dummy.scale.set(b.w, h, b.d);
      }
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      im.setMatrixAt(i, dummy.matrix);

      const cr = crowns.current;
      if (cr) {
        if (!show || h < CROWN_MIN_H) {
          dummy.scale.set(0, 0, 0);
        } else {
          const ch = Math.min(9, h * 0.2);
          dummy.position.set(b.x, h + ch / 2 - 0.1, z);
          dummy.scale.set(b.w * 0.62, ch, b.d * 0.62);
        }
        dummy.updateMatrix();
        cr.setMatrixAt(i, dummy.matrix);
      }
    }
    im.instanceMatrix.needsUpdate = true;
    if (crowns.current) crowns.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]} material={material} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, COUNT]} material={material} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </>
  );
}
