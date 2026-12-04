"use client";

import { useEffect } from "react";
import { BRAKE_DISTANCE, TOTAL_DISTANCE, checkpoints } from "@/data/checkpoints";
import { motion, setTargetDistance } from "@/lib/motion";
import { cancelTravel, distanceToScroll, isTravelling, scrollToDistance } from "@/lib/travel";
import { useJourney } from "@/store/journey";

const CRUISE_SPEED = 46; // m/s while autoplaying
const MIN_APPROACH_SPEED = 6;
/**
 * The goal lookup ignores checkpoints closer than LOOKUP_EPSILON (so resuming
 * from a checkpoint targets the next one despite scroll-pixel rounding), and
 * the stop fires inside STOP_EPSILON. STOP must exceed LOOKUP plus the largest
 * per-frame step at approach speed, or the stop frame is never observed.
 */
const LOOKUP_EPSILON = 1; // metres
const STOP_EPSILON = 2; // metres
/** How long the bike rests at the end of the road before the text version takes over. */
const END_HOLD_MS = 1400;

/**
 * Binds native page scroll to journey distance and runs the autoplay loop.
 * Mount exactly once (in the page).
 */
export function useScrollJourney(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    const stopAutoplay = () => {
      if (useJourney.getState().autoplay) useJourney.getState().setAutoplay(false);
      cancelTravel();
    };
    // Trackpad momentum keeps emitting wheel events after the fingers lift;
    // ignore them for a moment after autoplay starts so "Ride" is not cancelled instantly.
    let autoplayStartedAt = 0;
    const unsubscribe = useJourney.subscribe((s, prev) => {
      if (s.autoplay && !prev.autoplay) autoplayStartedAt = performance.now();
    });
    const onWheel = (e: WheelEvent) => {
      if (performance.now() - autoplayStartedAt < 600 && Math.abs(e.deltaY) < 12) return;
      stopAutoplay();
    };
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(e.key)) stopAutoplay();
    };

    const onScroll = () => {
      // During autoplay / programmatic travel the scroll position is derived
      // from the target; reading it back would only add pixel rounding noise.
      // For user scrolling it is the source of truth.
      if (isTravelling()) return;
      if (useJourney.getState().autoplay) {
        // A big divergence means the user grabbed the scrollbar: hand control over.
        if (Math.abs(window.scrollY - distanceToScroll(motion.target)) > 6) stopAutoplay();
        return;
      }
      setTargetDistance(scrollToDistance(window.scrollY));
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", stopAutoplay, { passive: true });
    window.addEventListener("keydown", onKey);
    onScroll();

    // Autoplay loop ------------------------------------------------------
    let raf = 0;
    let last = performance.now();
    let arrivedAt = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const state = useJourney.getState();

      // End of the road: once the bike (not just the scroll target) has
      // arrived, pause for a beat and hand over to the text version.
      const atEnd = motion.target >= TOTAL_DISTANCE - 1 && motion.distance >= TOTAL_DISTANCE - 3;
      if (atEnd) {
        if (!arrivedAt) arrivedAt = now;
        if (now - arrivedAt >= END_HOLD_MS) {
          arrivedAt = 0;
          cancelTravel();
          // Park the bike at the start so "Ride the 3D version" begins a fresh lap.
          motion.distance = 0;
          motion.speed = 0;
          setTargetDistance(0);
          state.finishRide();
          return;
        }
      } else {
        arrivedAt = 0;
      }

      if (!state.autoplay) return;

      const next = checkpoints.find((c) => c.distance > motion.target + LOOKUP_EPSILON);
      const goal = next ? next.distance : TOTAL_DISTANCE;
      const remaining = goal - motion.target;
      if (remaining <= STOP_EPSILON) {
        setTargetDistance(goal);
        window.scrollTo({ top: distanceToScroll(goal), behavior: "instant" as ScrollBehavior });
        state.setAutoplay(false);
        return;
      }
      // Ease out as we approach the checkpoint.
      const brake = Math.min(1, remaining / BRAKE_DISTANCE);
      const speed = Math.max(MIN_APPROACH_SPEED, CRUISE_SPEED * Math.sqrt(brake));
      const step = Math.min(remaining, speed * dt);
      setTargetDistance(motion.target + step);
      window.scrollTo({ top: distanceToScroll(motion.target), behavior: "instant" as ScrollBehavior });
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      unsubscribe();
      cancelTravel();
      useJourney.getState().setAutoplay(false);
      window.removeEventListener("touchmove", stopAutoplay);
      window.removeEventListener("keydown", onKey);
    };
  }, [enabled]);
}
