"use client";

import type * as THREE from "three";
import { useSharedMaterials } from "@/scene/materials";
import { Hull, type V3 } from "./Hull";
import { Limb } from "./Limb";
import { GRIP_L, GRIP_R, PEG_L, PEG_R } from "./Motorcycle";

/**
 * Joint positions for a sport-bike tuck. Facing -Z, hips over the seat,
 * chest down over the tank, helmet just behind the screen, elbows out,
 * knees tucked into the tank cut-outs. Hands sit on the bike's grips and
 * boots on its pegs, so those come from the Motorcycle module.
 */
/** The upper body sits this far up and back from the old tuck (naked bike = sit up). */
const LIFT: V3 = [0, 0.09, 0.12];

const pose = {
  hips: [0, 0.92, 0.2] as V3,
  chest: [0, 1.21, -0.05] as V3,
  neck: [0, 1.31, -0.15] as V3,
  head: [0, 1.4, -0.22] as V3,
  shoulderL: [-0.21, 1.25, -0.04] as V3,
  shoulderR: [0.21, 1.25, -0.04] as V3,
  elbowL: [-0.4, 1.12, -0.24] as V3,
  elbowR: [0.4, 1.12, -0.24] as V3,
  handL: [GRIP_L[0], GRIP_L[1] + 0.02, GRIP_L[2]] as V3,
  handR: [GRIP_R[0], GRIP_R[1] + 0.02, GRIP_R[2]] as V3,
  hipL: [-0.12, 0.9, 0.18] as V3,
  hipR: [0.12, 0.9, 0.18] as V3,
  kneeL: [-0.24, 0.66, -0.1] as V3,
  kneeR: [0.24, 0.66, -0.1] as V3,
  footL: [PEG_L[0], PEG_L[1] + 0.03, PEG_L[2]] as V3,
  footR: [PEG_R[0], PEG_R[1] + 0.03, PEG_R[2]] as V3,
};

/** Armoured jacket as one faceted shell: shoulders, chest, hump-ready back. */
const TORSO: V3[] = [
  [0.14, 0.87, 0.26],
  [0.15, 0.98, 0.3],
  [0.13, 0.86, 0.1],
  [0.12, 0.96, -0.12],
  [0.1, 1.02, -0.27],
  [0.14, 1.07, -0.32],
  [0, 1.05, -0.35],
  [0.23, 1.17, -0.19],
  [0.23, 1.1, -0.09],
  [0.12, 1.25, -0.12],
  [0, 1.28, -0.08],
  [0, 1.22, 0.1],
  [0.08, 1.22, -0.26],
];

function Joint({
  at,
  r,
  material,
}: {
  at: V3;
  r: number;
  material: THREE.Material;
}) {
  return (
    <mesh position={at} material={material}>
      <sphereGeometry args={[r, 8, 6]} />
    </mesh>
  );
}

/**
 * Fully geared rider: full-face helmet with visor, armoured jacket with
 * aero hump, gloves, riding trousers with knee sliders and boots.
 */
export function Rider() {
  const m = useSharedMaterials();
  return (
    <group>
      {/* torso shell + chest plate + shoulder armour */}
      <group position={LIFT}>
        <Hull points={TORSO} material={m.jacket} symmetric />
        <mesh
          position={[0, 1.05, -0.22]}
          rotation={[0.55, 0, 0]}
          material={m.jacketPanel}
        >
          <boxGeometry args={[0.3, 0.05, 0.3]} />
        </mesh>
        <Joint at={[-0.235, 1.18, -0.18]} r={0.08} material={m.jacketPanel} />
        <Joint at={[0.235, 1.18, -0.18]} r={0.08} material={m.jacketPanel} />
        {/* aero hump + spine stripe */}
        <mesh
          position={[0, 1.28, -0.02]}
          rotation={[0.5, 0, 0]}
          scale={[1, 0.75, 1.4]}
          material={m.jacketPanel}
        >
          <sphereGeometry args={[0.1, 10, 7]} />
        </mesh>
        <mesh
          position={[0, 1.26, 0.12]}
          rotation={[0.55, 0, 0]}
          material={m.accent}
        >
          <boxGeometry args={[0.035, 0.012, 0.22]} />
        </mesh>
      </group>

      {/* neck + helmet (slightly elongated, with visor, chin bar and stripe) */}
      <Limb
        from={pose.chest}
        to={pose.neck}
        radius={0.065}
        material={m.jacket}
      />
      <group position={pose.head} rotation={[0.12, 0, 0]}>
        <mesh scale={[1, 1.06, 1.14]} material={m.body}>
          <sphereGeometry args={[0.165, 14, 10]} />
        </mesh>
        {/* visor */}
        <mesh
          position={[0, 0.02, -0.16]}
          rotation={[-0.15, 0, 0]}
          material={m.visor}
        >
          <boxGeometry args={[0.22, 0.085, 0.05]} />
        </mesh>
        {/* chin bar */}
        <mesh
          position={[0, -0.07, -0.13]}
          rotation={[-0.25, 0, 0]}
          material={m.bodyPanel}
        >
          <boxGeometry args={[0.2, 0.07, 0.09]} />
        </mesh>
        {/* vents + stripe */}
        <mesh
          position={[0, 0.16, -0.02]}
          rotation={[-0.2, 0, 0]}
          material={m.accent}
        >
          <boxGeometry args={[0.03, 0.025, 0.24]} />
        </mesh>
        <mesh position={[0, 0.09, 0.14]} material={m.bodyPanel}>
          <boxGeometry args={[0.12, 0.04, 0.06]} />
        </mesh>
      </group>

      {/* arms with elbow joints and sleeve stripes */}
      <Limb
        from={pose.shoulderL}
        to={pose.elbowL}
        radius={0.06}
        material={m.jacket}
      />
      <Limb
        from={pose.shoulderR}
        to={pose.elbowR}
        radius={0.06}
        material={m.jacket}
      />
      <Joint at={pose.elbowL} r={0.062} material={m.jacketPanel} />
      <Joint at={pose.elbowR} r={0.062} material={m.jacketPanel} />
      <Limb
        from={pose.elbowL}
        to={pose.handL}
        radius={0.05}
        material={m.jacket}
      />
      <Limb
        from={pose.elbowR}
        to={pose.handR}
        radius={0.05}
        material={m.jacket}
      />
      <mesh
        position={[-0.33, 1.14, -0.15]}
        rotation={[0.8, 0, -0.75]}
        material={m.accent}
      >
        <boxGeometry args={[0.02, 0.012, 0.1]} />
      </mesh>
      <mesh
        position={[0.33, 1.14, -0.15]}
        rotation={[0.8, 0, 0.75]}
        material={m.accent}
      >
        <boxGeometry args={[0.02, 0.012, 0.1]} />
      </mesh>
      {/* gloves wrapped around the grips */}
      <mesh position={pose.handL} scale={[1.1, 0.85, 1.25]} material={m.glove}>
        <sphereGeometry args={[0.056, 8, 6]} />
      </mesh>
      <mesh position={pose.handR} scale={[1.1, 0.85, 1.25]} material={m.glove}>
        <sphereGeometry args={[0.056, 8, 6]} />
      </mesh>

      {/* legs with knee joints, sliders and boots */}
      <Limb
        from={pose.hipL}
        to={pose.kneeL}
        radius={0.085}
        material={m.jacket}
        segments={10}
      />
      <Limb
        from={pose.hipR}
        to={pose.kneeR}
        radius={0.085}
        material={m.jacket}
        segments={10}
      />
      <Joint at={pose.kneeL} r={0.075} material={m.jacketPanel} />
      <Joint at={pose.kneeR} r={0.075} material={m.jacketPanel} />
      <Limb
        from={pose.kneeL}
        to={pose.footL}
        radius={0.065}
        material={m.jacket}
      />
      <Limb
        from={pose.kneeR}
        to={pose.footR}
        radius={0.065}
        material={m.jacket}
      />
      <mesh position={[-0.315, 0.66, -0.1]} material={m.gunmetalLight}>
        <boxGeometry args={[0.035, 0.09, 0.1]} />
      </mesh>
      <mesh position={[0.315, 0.66, -0.1]} material={m.gunmetalLight}>
        <boxGeometry args={[0.035, 0.09, 0.1]} />
      </mesh>
      {/* boots: shaft + toe box, toes forward on the pegs */}
      {[pose.footL, pose.footR].map((f) => (
        <group key={f[0]}>
          <mesh position={[f[0], f[1] + 0.04, f[2] - 0.03]} material={m.boot}>
            <boxGeometry args={[0.11, 0.16, 0.16]} />
          </mesh>
          <mesh position={[f[0], f[1] - 0.015, f[2] - 0.13]} material={m.boot}>
            <boxGeometry args={[0.1, 0.07, 0.17]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
