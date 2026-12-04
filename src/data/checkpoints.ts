/**
 * The road is measured in metres. Each checkpoint sits at a fixed distance;
 * scroll position / autoplay move the rider along this axis.
 */
export type CheckpointId =
  | "about"
  | "experience"
  | "education"
  | "projects"
  | "skills"
  | "contact";

export type CameraPreset =
  | "rear"
  | "side-right"
  | "side-left-low"
  | "high-rear"
  | "front-quarter"
  | "side-left"
  | "finale";

export interface Checkpoint {
  id: CheckpointId;
  index: number; // 1-based
  code: string; // "01"
  title: string;
  shortTitle: string;
  distance: number; // metres along the road
  camera: CameraPreset;
}

export const TOTAL_DISTANCE = 2800;
/** Within this radius a checkpoint is "active" and its panel can show. */
export const CHECKPOINT_ZONE = 70;
/** Autoplay begins braking this far before a checkpoint. */
export const BRAKE_DISTANCE = 180;
/** Distance from which the finale environment starts blending in. */
export const FINALE_START = 2250;

export const checkpoints: Checkpoint[] = [
  { id: "about", index: 1, code: "01", title: "Who's riding", shortTitle: "About", distance: 380, camera: "side-right" },
  { id: "experience", index: 2, code: "02", title: "Where I've worked", shortTitle: "Experience", distance: 780, camera: "side-left-low" },
  { id: "education", index: 3, code: "03", title: "Where I studied", shortTitle: "Education", distance: 1180, camera: "high-rear" },
  { id: "projects", index: 4, code: "04", title: "What I've built", shortTitle: "Projects", distance: 1580, camera: "front-quarter" },
  { id: "skills", index: 5, code: "05", title: "What I work with", shortTitle: "Skills", distance: 1980, camera: "side-left" },
  { id: "contact", index: 6, code: "06", title: "Say hello", shortTitle: "Contact", distance: 2520, camera: "finale" },
];

export const getCheckpoint = (id: CheckpointId) => checkpoints.find((c) => c.id === id)!;

export function checkpointAt(distance: number): Checkpoint | null {
  for (const c of checkpoints) {
    if (Math.abs(distance - c.distance) <= CHECKPOINT_ZONE) return c;
  }
  return null;
}

export function nextCheckpointAfter(distance: number): Checkpoint | null {
  return checkpoints.find((c) => c.distance > distance + 1) ?? null;
}

export function previousCheckpointBefore(distance: number): Checkpoint | null {
  const before = checkpoints.filter((c) => c.distance < distance - 1);
  return before.length ? before[before.length - 1] : null;
}
