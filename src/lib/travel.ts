import gsap from "gsap";
import { TOTAL_DISTANCE, checkpoints, nextCheckpointAfter, previousCheckpointBefore, type CheckpointId } from "@/data/checkpoints";
import { motion, setTargetDistance } from "@/lib/motion";
import { useJourney } from "@/store/journey";

/**
 * Navigation controller. Everything that moves the rider on purpose – nav
 * links, next/prev buttons, autoplay – goes through here so scroll position
 * and journey distance always stay in sync.
 */

// Mobile browsers change innerHeight as the URL bar collapses; freezing it
// (except on orientation/width changes) keeps scroll ↔ distance stable.
let viewportH = 0;
let lastW = 0;
if (typeof window !== "undefined") {
  viewportH = window.innerHeight;
  lastW = window.innerWidth;
  window.addEventListener("resize", () => {
    if (window.innerWidth !== lastW) {
      lastW = window.innerWidth;
      viewportH = window.innerHeight;
    }
  });
}

export const maxScroll = () =>
  Math.max(1, document.documentElement.scrollHeight - (viewportH || window.innerHeight));

export const distanceToScroll = (d: number) => (d / TOTAL_DISTANCE) * maxScroll();
export const scrollToDistance = (y: number) => (y / maxScroll()) * TOTAL_DISTANCE;

let tween: gsap.core.Tween | null = null;

/** True while a nav/next/prev tween is driving the scroll position. */
export const isTravelling = () => tween !== null;

export const cancelTravel = () => {
  tween?.kill();
  tween = null;
};

/** Smoothly ride to an absolute distance. Scroll follows along. */
export function travelTo(distance: number, opts: { duration?: number } = {}) {
  cancelTravel();
  useJourney.getState().setAutoplay(false);
  const target = Math.min(TOTAL_DISTANCE, Math.max(0, distance));
  const reduced = useJourney.getState().reducedMotion;
  const delta = Math.abs(target - motion.target);
  const duration = reduced ? 0 : opts.duration ?? Math.min(3.2, 0.6 + delta / 650);

  const proxy = { d: motion.target };
  const apply = () => {
    setTargetDistance(proxy.d);
    window.scrollTo({ top: distanceToScroll(proxy.d), behavior: "instant" as ScrollBehavior });
  };
  if (duration === 0) {
    proxy.d = target;
    apply();
    return;
  }
  tween = gsap.to(proxy, {
    d: target,
    duration,
    ease: "power2.inOut",
    onUpdate: apply,
    onComplete: () => {
      tween = null;
    },
  });
}

export const travelToCheckpoint = (id: CheckpointId) => {
  const cp = checkpoints.find((c) => c.id === id);
  if (!cp) return;
  useJourney.setState({ panelDismissed: false });
  travelTo(cp.distance);
};

export const travelNext = () => {
  const next = nextCheckpointAfter(motion.target + 2);
  travelTo(next ? next.distance : TOTAL_DISTANCE);
};

export const travelPrev = () => {
  const prev = previousCheckpointBefore(motion.target - 2);
  travelTo(prev ? prev.distance : 0);
};
