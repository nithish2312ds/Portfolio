"use client";

import { useEffect } from "react";
import { TOTAL_DISTANCE } from "@/data/checkpoints";
import { motion } from "@/lib/motion";
import { travelNext, travelPrev, cancelTravel } from "@/lib/travel";
import { useJourney } from "@/store/journey";

const Icon = {
  prev: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M6 5h2v14H6zM20 5v14L9 12z" />
    </svg>
  ),
  next: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M16 5h2v14h-2zM4 5v14l11-7z" />
    </svg>
  ),
  play: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M7 4v16l13-8z" />
    </svg>
  ),
  pause: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M6 4h4v16H6zM14 4h4v16h-4z" />
    </svg>
  ),
};

export function Controls() {
  const autoplay = useJourney((s) => s.autoplay);
  const setAutoplay = useJourney((s) => s.setAutoplay);
  const reduced = useJourney((s) => s.reducedMotion);
  const activeProject = useJourney((s) => s.activeProject);
  const menuOpen = useJourney((s) => s.menuOpen);

  const toggle = () => {
    if (reduced) return;
    if (autoplay) {
      setAutoplay(false);
      return;
    }
    cancelTravel();
    if (motion.target >= TOTAL_DISTANCE - 1) return;
    setAutoplay(true);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (activeProject || menuOpen) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(tag)) return;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "n") {
        e.preventDefault();
        travelNext();
      } else if (e.key === "ArrowLeft" || e.key.toLowerCase() === "p") {
        e.preventDefault();
        travelPrev();
      } else if (e.key === " ") {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, activeProject, menuOpen, reduced]);

  return (
    <div
      className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))] left-1/2 z-20 flex -translate-x-1/2 items-center gap-0.5 rounded-full glass px-1.5 py-1"
      role="group"
      aria-label="Ride controls"
    >
      <button className="btn btn-ghost !px-3 !py-2" onClick={travelPrev} aria-label="Previous checkpoint" title="Previous checkpoint (←)">
        {Icon.prev}
      </button>
      <button
        className="btn !border-transparent !bg-transparent !px-4 !py-2 hover:!bg-[rgba(242,239,233,0.08)]"
        onClick={toggle}
        aria-label={autoplay ? "Pause ride" : "Resume ride"}
        title={reduced ? "Autoplay disabled by reduced-motion preference" : autoplay ? "Pause (Space)" : "Ride (Space)"}
        disabled={reduced}
      >
        {autoplay ? Icon.pause : Icon.play}
        <span className="serif-i hidden text-base sm:inline">{autoplay ? "pause" : "ride"}</span>
      </button>
      <button className="btn btn-ghost !px-3 !py-2" onClick={travelNext} aria-label="Next checkpoint" title="Next checkpoint (→)">
        {Icon.next}
      </button>
    </div>
  );
}
