import { TOTAL_DISTANCE } from "@/data/checkpoints";

/**
 * Per-frame journey values. Kept outside React state on purpose: the scene
 * reads them every frame via refs, so nothing re-renders at 60 fps.
 */
export const motion = {
  /** Smoothed distance travelled along the road (m). Drives the whole scene. */
  distance: 0,
  /** Where scroll / autoplay want us to be (m). */
  target: 0,
  /** Smoothed speed (m/s) – positive when moving forward. */
  speed: 0,
  /** 0..1 along the whole road. */
  progress: 0,
  /** Lateral lane position of the bike (m). */
  laneX: 0,
  /** Bike lean in radians (positive = leaning right). */
  lean: 0,
  /** 0 = chase camera, 1 = checkpoint camera preset. */
  cameraBlend: 0,
  /** 0..1 blend into the finale environment. */
  finale: 0,
  /** Wall-clock seconds since the scene mounted. */
  time: 0,
};

export const setTargetDistance = (d: number) => {
  motion.target = Math.min(TOTAL_DISTANCE, Math.max(0, d));
};

/** Deterministic lane drift so the bike never rides a perfectly straight line. */
export const laneAt = (distance: number) =>
  Math.sin(distance * 0.011) * 1.1 + Math.sin(distance * 0.027 + 1.3) * 0.45;
