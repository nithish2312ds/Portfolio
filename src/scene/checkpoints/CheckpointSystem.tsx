"use client";

import { checkpoints } from "@/data/checkpoints";
import { CheckpointGate } from "./CheckpointGate";

export function CheckpointSystem() {
  return (
    <group>
      {checkpoints.map((cp) => (
        <CheckpointGate key={cp.id} checkpoint={cp} />
      ))}
    </group>
  );
}
