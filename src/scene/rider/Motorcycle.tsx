"use client";

import { forwardRef, useMemo } from "react";
import * as THREE from "three";
import { useSharedMaterials } from "@/scene/materials";
import { Hull, type V3 } from "./Hull";
import { Limb } from "./Limb";

export const WHEEL_RADIUS = 0.33;
const REAR_Z = 0.72;
const FRONT_Z = -0.74;

export interface WheelHandles {
  front: THREE.Group | null;
  rear: THREE.Group | null;
}

/* ------------------------------------------------------------------ */
/* Front-end geometry: everything hangs off the steering axis.         */
/* ------------------------------------------------------------------ */

/** Steering-head rake. Fork legs run from the front axle up and back. */
const RAKE = 0.42;
const RAKE_Y = Math.cos(RAKE);
const RAKE_Z = Math.sin(RAKE);
/** Point on a fork leg: `x` offset, `t` metres up the leg from the axle. */
const fork = (x: number, t: number): V3 => [x, WHEEL_RADIUS + RAKE_Y * t, FRONT_Z + RAKE_Z * t];
const FORK_X = 0.1;
/** Grip positions – the rider's hands land exactly here. */
export const GRIP_L: V3 = [-0.33, 1.03, -0.46];
export const GRIP_R: V3 = [0.33, 1.03, -0.46];
/** Footpeg positions – the rider's boots land here. */
export const PEG_L: V3 = [-0.23, 0.44, 0.25];
export const PEG_R: V3 = [0.23, 0.44, 0.25];

/* ------------------------------------------------------------------ */
/* Bodywork hulls (right half only; `symmetric` mirrors across x).     */
/* ------------------------------------------------------------------ */

/** Fuel tank: tall ridge, scalloped flanks for the knees. */
const TANK: V3[] = [
  [0, 0.99, -0.4],
  [0.11, 0.96, -0.38],
  [0, 1.06, -0.15],
  [0, 1.0, 0.08],
  [0.23, 0.87, -0.2],
  [0.21, 0.85, -0.38],
  [0.19, 0.84, 0.08],
  [0.2, 0.72, -0.3],
  [0.17, 0.72, 0.1],
  [0.15, 0.72, -0.38],
  [0.12, 0.9, 0.14],
  [0, 0.9, 0.16],
];

/** Tail unit: stepped pillion hump, short and upswept to a slim tip. */
const TAIL: V3[] = [
  [0.19, 0.78, 0.44],
  [0.19, 0.92, 0.5],
  [0, 0.95, 0.52],
  [0, 0.97, 0.72],
  [0.14, 0.93, 0.74],
  [0, 0.97, 1.0],
  [0.09, 0.94, 0.98],
  [0.09, 0.88, 0.98],
  [0.17, 0.72, 0.48],
  [0.14, 0.78, 0.74],
  [0.1, 0.86, 1.0],
];

/** Headlight shroud: a squat, angular wedge that wraps the lamp. */
const LAMP_SHROUD: V3[] = [
  [0.0, 1.02, -0.6],
  [0.12, 0.98, -0.6],
  [0.13, 0.84, -0.62],
  [0.0, 0.8, -0.64],
  [0.07, 1.0, -0.74],
  [0.1, 0.86, -0.76],
  [0.0, 0.84, -0.78],
  [0.0, 1.0, -0.76],
];

/** Radiator + shroud sitting in front of the engine. */
const RADIATOR: V3[] = [
  [0.13, 0.78, -0.4],
  [0.13, 0.42, -0.4],
  [0.13, 0.42, -0.3],
  [0.13, 0.76, -0.28],
  [0, 0.78, -0.42],
  [0, 0.4, -0.42],
];

/** Small flyscreen riding above the lamp. */
const FLYSCREEN: V3[] = [
  [0.0, 1.17, -0.56],
  [0.1, 1.13, -0.55],
  [0.0, 1.03, -0.7],
  [0.11, 1.0, -0.62],
];

const CALIPER: V3 = fork(FORK_X + 0.04, 0.17);

/**
 * Low-poly naked sports bike in gloss black with a red trellis frame,
 * modelled from primitives and convex hulls so it ships as code. The bike
 * faces -Z. Ground is y = 0.
 */
export const Motorcycle = forwardRef<WheelHandles, object>(function Motorcycle(_, ref) {
  const m = useSharedMaterials();
  const handles = useMemo<WheelHandles>(() => ({ front: null, rear: null }), []);

  const assign = (key: keyof WheelHandles) => (node: THREE.Group | null) => {
    handles[key] = node;
    if (typeof ref === "function") ref(handles);
    else if (ref) ref.current = handles;
  };

  return (
    <group>
      {/* ---------------- wheels ---------------- */}
      <Wheel ref={assign("rear")} z={REAR_Z} discs="right" sprocket />
      <Wheel ref={assign("front")} z={FRONT_Z} discs="both" />

      {/* ---------------- red trellis frame (exposed) ---------------- */}
      {[1, -1].map((s) => (
        <group key={s}>
          {/* main spar: steering head to swing-arm pivot */}
          <Limb from={[s * 0.1, 0.9, -0.46]} to={[s * 0.17, 0.62, 0.36]} radius={0.022} material={m.frame} kind="tube" segments={6} />
          {/* lower cradle rail */}
          <Limb from={[s * 0.09, 0.8, -0.46]} to={[s * 0.12, 0.38, -0.18]} radius={0.016} material={m.frame} kind="tube" segments={6} />
          <Limb from={[s * 0.12, 0.38, -0.18]} to={[s * 0.16, 0.4, 0.34]} radius={0.016} material={m.frame} kind="tube" segments={6} />
          {/* triangulating braces */}
          <Limb from={[s * 0.13, 0.78, -0.2]} to={[s * 0.13, 0.42, -0.02]} radius={0.012} material={m.frame} kind="tube" segments={5} />
          <Limb from={[s * 0.15, 0.7, 0.1]} to={[s * 0.15, 0.42, 0.22]} radius={0.012} material={m.frame} kind="tube" segments={5} />
          {/* subframe rail under the seat */}
          <Limb from={[s * 0.17, 0.66, 0.3]} to={[s * 0.13, 0.84, 0.8]} radius={0.016} material={m.frame} kind="tube" segments={6} />
        </group>
      ))}
      {/* steering head */}
      <Limb from={[0, 0.82, -0.47]} to={[0, 0.98, -0.5]} radius={0.04} material={m.gunmetal} kind="tube" />

      {/* ---------------- engine, exposed ---------------- */}
      <mesh position={[0, 0.5, 0.0]} material={m.engine}>
        <boxGeometry args={[0.3, 0.3, 0.46]} />
      </mesh>
      {/* cylinder block + head with cooling fins */}
      <mesh position={[0, 0.7, -0.12]} rotation={[-0.32, 0, 0]} material={m.engine}>
        <boxGeometry args={[0.28, 0.2, 0.3]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0, 0.63 + i * 0.03, -0.18 + i * 0.012]} rotation={[-0.32, 0, 0]} material={m.gunmetalLight}>
          <boxGeometry args={[0.32, 0.01, 0.31]} />
        </mesh>
      ))}
      {/* red valve cover */}
      <mesh position={[0, 0.835, -0.1]} rotation={[-0.32, 0, 0]} material={m.frame}>
        <boxGeometry args={[0.24, 0.035, 0.26]} />
      </mesh>
      {/* crankcase covers */}
      {[0.17, -0.17].map((x) => (
        <mesh key={x} position={[x, 0.42, 0.06]} rotation={[0, 0, Math.PI / 2]} material={m.gunmetalLight}>
          <cylinderGeometry args={[0.1, 0.1, 0.05, 12]} />
        </mesh>
      ))}
      {/* airbox under the tank */}
      <mesh position={[0, 0.78, 0.0]} material={m.carbon}>
        <boxGeometry args={[0.24, 0.1, 0.3]} />
      </mesh>
      <Hull points={RADIATOR} material={m.carbon} symmetric />
      <mesh position={[0, 0.6, -0.43]} material={m.frame}>
        <boxGeometry args={[0.26, 0.01, 0.01]} />
      </mesh>

      {/* swing-arm (red), pivot brace and rear shock */}
      {[0.13, -0.13].map((x) => (
        <mesh key={x} position={[x, 0.385, 0.43]} rotation={[0.19, 0, 0]} material={m.frame}>
          <boxGeometry args={[0.05, 0.09, 0.6]} />
        </mesh>
      ))}
      <mesh position={[0, 0.43, 0.2]} material={m.gunmetal}>
        <boxGeometry args={[0.3, 0.09, 0.1]} />
      </mesh>
      <Limb from={[0, 0.78, 0.2]} to={[0, 0.46, 0.3]} radius={0.03} material={m.silver} kind="tube" />
      <Limb from={[0, 0.7, 0.21]} to={[0, 0.56, 0.26]} radius={0.04} material={m.frame} kind="tube" />
      {/* chain run on the left */}
      <mesh position={[-0.11, 0.43, 0.42]} rotation={[0.03, 0, 0]} material={m.carbon}>
        <boxGeometry args={[0.014, 0.02, 0.58]} />
      </mesh>
      <mesh position={[-0.11, 0.25, 0.42]} rotation={[-0.08, 0, 0]} material={m.carbon}>
        <boxGeometry args={[0.014, 0.02, 0.58]} />
      </mesh>
      <mesh position={[-0.11, 0.37, 0.14]} rotation={[0, 0, Math.PI / 2]} material={m.gunmetalLight}>
        <cylinderGeometry args={[0.07, 0.07, 0.02, 10]} />
      </mesh>

      {/* ---------------- bodywork ---------------- */}
      <Hull points={TANK} material={m.body} symmetric />
      <Hull points={TAIL} material={m.body} symmetric />
      {/* seat + undertail */}
      <mesh position={[0, 0.83, 0.28]} material={m.seat}>
        <boxGeometry args={[0.32, 0.07, 0.44]} />
      </mesh>
      <mesh position={[0, 0.74, 0.64]} rotation={[-0.3, 0, 0]} material={m.carbon}>
        <boxGeometry args={[0.22, 0.05, 0.44]} />
      </mesh>
      {/* red accents: tank stripe, knee pads, tail blade */}
      <mesh position={[0, 1.075, -0.15]} rotation={[0.07, 0, 0]} material={m.accent}>
        <boxGeometry args={[0.018, 0.008, 0.4]} />
      </mesh>
      {[1, -1].map((s) => (
        <group key={s}>
          <mesh position={[s * 0.236, 0.82, -0.15]} rotation={[0.04, 0, 0]} material={m.accent}>
            <boxGeometry args={[0.012, 0.09, 0.28]} />
          </mesh>
          <mesh position={[s * 0.168, 0.86, 0.74]} rotation={[0.1, 0, 0]} material={m.accent}>
            <boxGeometry args={[0.012, 0.02, 0.3]} />
          </mesh>
        </group>
      ))}

      {/* headlight: shroud, round lens, red DRL ring */}
      <Hull points={LAMP_SHROUD} material={m.body} symmetric />
      <group position={[0, 0.91, -0.775]} rotation={[-0.2, 0, 0]}>
        {/* bezel: a dark cup the lens sits in */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.03]} material={m.carbon}>
          <cylinderGeometry args={[0.095, 0.095, 0.07, 18]} />
        </mesh>
        {/* lens, recessed slightly inside the cup */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.012]} material={m.headlight}>
          <cylinderGeometry args={[0.072, 0.072, 0.02, 18]} />
        </mesh>
        {/* red DRL ring: torus already faces the camera (axis Z), so no rotation */}
        <mesh position={[0, 0, -0.02]} material={m.accent}>
          <torusGeometry args={[0.083, 0.007, 5, 20]} />
        </mesh>
      </group>
      <Hull points={FLYSCREEN} material={m.glassSmoke} symmetric />

      {/* bar-end mirrors */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Limb from={[s * 0.34, 1.04, -0.5]} to={[s * 0.4, 1.17, -0.52]} radius={0.01} material={m.gunmetal} kind="tube" segments={5} />
          <mesh position={[s * 0.42, 1.19, -0.52]} rotation={[0.15, s * -0.3, 0]} material={m.body}>
            <boxGeometry args={[0.1, 0.06, 0.022]} />
          </mesh>
        </group>
      ))}
      {/* small indicators */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[s * 0.12, 0.8, -0.7]} material={m.accent}>
          <boxGeometry args={[0.03, 0.02, 0.02]} />
        </mesh>
      ))}

      {/* ---------------- front end ---------------- */}
      {[FORK_X, -FORK_X].map((x) => (
        <group key={x}>
          <Limb from={fork(x, 0.44)} to={fork(x, 0.79)} radius={0.021} material={m.silver} kind="tube" />
          <Limb from={fork(x, 0)} to={fork(x, 0.5)} radius={0.031} material={m.gunmetal} kind="tube" />
          {/* radial brake caliper, anodised red */}
          <mesh position={[Math.sign(x) * CALIPER[0], CALIPER[1], CALIPER[2]]} rotation={[RAKE, 0, 0]} material={m.accentMatte}>
            <boxGeometry args={[0.035, 0.1, 0.055]} />
          </mesh>
        </group>
      ))}
      <mesh position={fork(0, 0.72)} rotation={[RAKE, 0, 0]} material={m.gunmetal}>
        <boxGeometry args={[0.3, 0.035, 0.1]} />
      </mesh>
      <mesh position={fork(0, 0.56)} rotation={[RAKE, 0, 0]} material={m.gunmetal}>
        <boxGeometry args={[0.28, 0.04, 0.09]} />
      </mesh>
      <mesh position={[0, WHEEL_RADIUS, FRONT_Z]} rotation={[0, 0, Math.PI / 2]} material={m.silver}>
        <cylinderGeometry args={[0.02, 0.02, 0.27, 6]} />
      </mesh>
      {/* wide flat bar + grips (the grips are where the rider's hands go) */}
      <Limb from={[-0.3, 1.03, -0.47]} to={[0.3, 1.03, -0.47]} radius={0.013} material={m.gunmetal} kind="tube" segments={6} />
      <Limb from={fork(0.06, 0.74)} to={[0.06, 1.02, -0.47]} radius={0.016} material={m.gunmetal} kind="tube" segments={6} />
      <Limb from={fork(-0.06, 0.74)} to={[-0.06, 1.02, -0.47]} radius={0.016} material={m.gunmetal} kind="tube" segments={6} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Limb from={[s * 0.28, 1.03, -0.47]} to={[s * 0.38, 1.03, -0.46]} radius={0.024} material={m.glove} kind="tube" segments={6} />
          <Limb from={[s * 0.3, 1.02, -0.5]} to={[s * 0.38, 1.0, -0.58]} radius={0.007} material={m.silver} kind="tube" segments={4} />
        </group>
      ))}
      {/* short sport front fender */}
      <mesh position={[0, WHEEL_RADIUS, FRONT_Z]} rotation={[0, 0, Math.PI / 2]} material={m.fender}>
        <cylinderGeometry args={[0.37, 0.37, 0.15, 12, 1, true, 0.4, 2.1]} />
      </mesh>

      {/* ---------------- rear ---------------- */}
      <mesh position={[0, 0.92, 1.0]} rotation={[0.25, 0, 0]} material={m.taillight}>
        <boxGeometry args={[0.17, 0.035, 0.03]} />
      </mesh>
      {/* exhaust: four-into-one headers curling under the engine, hex muffler up the right side */}
      {[0.05, -0.05, 0.1, -0.1].map((x, i) => (
        <Limb key={x} from={[x, 0.62 - (i % 2) * 0.03, -0.2]} to={[x * 0.8 + 0.04, 0.3, -0.05 + i * 0.03]} radius={0.016} material={m.silver} kind="tube" segments={6} />
      ))}
      <Limb from={[0.08, 0.3, -0.05]} to={[0.21, 0.34, 0.34]} radius={0.036} material={m.gunmetalLight} kind="tube" segments={7} />
      <Limb from={[0.21, 0.34, 0.34]} to={[0.26, 0.48, 0.5]} radius={0.03} material={m.silver} kind="tube" segments={7} />
      <Limb from={[0.25, 0.47, 0.44]} to={[0.27, 0.6, 0.86]} radius={0.05} material={m.silver} kind="tube" segments={6} />
      <Limb from={[0.27, 0.6, 0.86]} to={[0.272, 0.607, 0.88]} radius={0.044} material={m.carbon} kind="tube" segments={6} />

      {/* rear-set foot pegs on hanger plates */}
      {[PEG_R, PEG_L].map((p) => (
        <group key={p[0]}>
          <mesh position={[p[0] * 0.87, p[1] + 0.09, p[2] - 0.02]} material={m.gunmetalLight}>
            <boxGeometry args={[0.02, 0.16, 0.1]} />
          </mesh>
          <mesh position={p} material={m.gunmetalLight}>
            <boxGeometry args={[0.1, 0.028, 0.045]} />
          </mesh>
        </group>
      ))}
    </group>
  );
});

const SPOKE_ANGLES = [0, 1, 2, 3, 4].map((i) => (i / 5) * Math.PI);

interface WheelProps {
  z: number;
  /** Brake discs: twin front discs or a single rear disc on the right. */
  discs: "both" | "right";
  /** Chain sprocket on the left (rear wheel). */
  sprocket?: boolean;
}

/**
 * Wheel with its axle along X (no pre-rotated group), so BikeRig can spin
 * rotation.x directly and the wheel rolls instead of yawing.
 */
const Wheel = forwardRef<THREE.Group, WheelProps>(function Wheel({ z, discs, sprocket = false }, ref) {
  const m = useSharedMaterials();
  const tube = 0.07;
  const rimR = WHEEL_RADIUS - tube - 0.01;
  const discX = discs === "both" ? [0.075, -0.075] : [0.075];
  return (
    <group ref={ref} position={[0, WHEEL_RADIUS, z]}>
      {/* tyre – torus axis Z → X */}
      <mesh rotation={[0, Math.PI / 2, 0]} material={m.tyre}>
        <torusGeometry args={[WHEEL_RADIUS - tube, tube, 10, 28]} />
      </mesh>
      {/* rim lip */}
      <mesh rotation={[0, Math.PI / 2, 0]} material={m.accentMatte}>
        <torusGeometry args={[rimR, 0.02, 6, 28]} />
      </mesh>
      {/* inner rim band – cylinder axis Y → X */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={m.gunmetal}>
        <cylinderGeometry args={[rimR - 0.01, rimR - 0.01, 0.09, 28, 1, true]} />
      </mesh>
      {/* hub */}
      <mesh rotation={[0, 0, Math.PI / 2]} material={m.gunmetalLight}>
        <cylinderGeometry args={[0.065, 0.065, 0.17, 10]} />
      </mesh>
      {/* spokes in the YZ plane */}
      {SPOKE_ANGLES.map((a) => (
        <mesh key={a} rotation={[a, 0, 0]} material={m.gunmetalLight}>
          <boxGeometry args={[0.03, rimR * 2 - 0.02, 0.022]} />
        </mesh>
      ))}
      {/* brake discs */}
      {discX.map((x) => (
        <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.gunmetalLight}>
          <cylinderGeometry args={[0.14, 0.14, 0.008, 24]} />
        </mesh>
      ))}
      {sprocket && (
        <mesh position={[-0.1, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={m.silver}>
          <cylinderGeometry args={[0.11, 0.11, 0.012, 12]} />
        </mesh>
      )}
    </group>
  );
});
