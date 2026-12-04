import { create } from "zustand";
import type { CheckpointId } from "@/data/checkpoints";

export type QualityTier = "high" | "medium" | "low" | "static";

interface JourneyState {
  /** Intro dismissed – the ride has begun. */
  started: boolean;
  /** Bike advances by itself toward the next checkpoint. */
  autoplay: boolean;
  activeCheckpoint: CheckpointId | null;
  /** User dismissed the panel for the current checkpoint. */
  panelDismissed: boolean;
  activeProject: string | null;
  menuOpen: boolean;
  /** Plain-document version of the portfolio (accessibility / fallback). */
  textMode: boolean;
  /** The rider reached the end of the road; the text version is shown as the finale. */
  rideComplete: boolean;
  tier: QualityTier;
  reducedMotion: boolean;
  isTouch: boolean;
  /** Set once WebGL has produced its first frame. */
  sceneReady: boolean;

  start: () => void;
  setAutoplay: (v: boolean) => void;
  setActiveCheckpoint: (id: CheckpointId | null) => void;
  dismissPanel: () => void;
  openProject: (id: string) => void;
  closeProject: () => void;
  setMenuOpen: (v: boolean) => void;
  setTextMode: (v: boolean) => void;
  /** End of the road: hand over to the text version. */
  finishRide: () => void;
  setTier: (t: QualityTier) => void;
  setReducedMotion: (v: boolean) => void;
  setIsTouch: (v: boolean) => void;
  setSceneReady: (v: boolean) => void;
}

export const useJourney = create<JourneyState>((set) => ({
  started: false,
  autoplay: false,
  activeCheckpoint: null,
  panelDismissed: false,
  activeProject: null,
  menuOpen: false,
  textMode: false,
  rideComplete: false,
  tier: "high",
  reducedMotion: false,
  isTouch: false,
  sceneReady: false,

  start: () => set({ started: true }),
  setAutoplay: (autoplay) => set({ autoplay }),
  setActiveCheckpoint: (id) =>
    set((s) => (s.activeCheckpoint === id ? s : { activeCheckpoint: id, panelDismissed: false })),
  dismissPanel: () => set({ panelDismissed: true }),
  openProject: (id) => set({ activeProject: id, autoplay: false }),
  closeProject: () => set({ activeProject: null }),
  setMenuOpen: (menuOpen) => set({ menuOpen }),
  setTextMode: (textMode) => set(textMode ? { textMode } : { textMode, rideComplete: false }),
  finishRide: () => set({ textMode: true, rideComplete: true, autoplay: false, activeCheckpoint: null, panelDismissed: false, activeProject: null, menuOpen: false }),
  setTier: (tier) => set({ tier }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setIsTouch: (isTouch) => set({ isTouch }),
  setSceneReady: (sceneReady) => set({ sceneReady }),
}));
