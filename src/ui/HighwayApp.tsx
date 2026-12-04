"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useDeviceProfile } from "@/hooks/useDeviceProfile";
import { useScrollJourney } from "@/hooks/useScrollJourney";
import { useJourney } from "@/store/journey";
import { motion } from "@/lib/motion";
import { IntroScreen } from "./IntroScreen";
import { Nav } from "./nav/Nav";
import { Hud } from "./Hud";
import { Controls } from "./controls/Controls";
import { CheckpointPanel } from "./panels/CheckpointPanel";
import { ProjectExplorer } from "./projects/ProjectExplorer";
import { TextPortfolio } from "./TextPortfolio";
import { SceneErrorBoundary } from "./SceneErrorBoundary";

const Experience = dynamic(() => import("@/scene/Experience").then((m) => m.Experience), {
  ssr: false,
  loading: () => null,
});

/** Scroll length of the journey – the road is 2.8 km, this is how much page it takes. */
const SCROLL_VH = 900;

export function HighwayApp() {
  useDeviceProfile();
  const started = useJourney((s) => s.started);
  const textMode = useJourney((s) => s.textMode);
  const tier = useJourney((s) => s.tier);
  const activeProject = useJourney((s) => s.activeProject);
  const immersive = tier !== "static" && !textMode;

  useScrollJourney(immersive && started);

  // Dev-only debugging handle: window.__highway.motion / .store
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    (window as unknown as { __highway?: unknown }).__highway = { motion, store: useJourney };
  }, []);

  // Lock the page while a project explorer is open (it has its own scroll).
  useEffect(() => {
    document.body.style.overflow = activeProject ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [activeProject]);

  if (!immersive) return <TextPortfolio />;

  return (
    <>
      <SceneErrorBoundary>
        <Experience />
      </SceneErrorBoundary>
      {/* The scroll track: scrolling this is riding the road. */}
      <div className="scroll-track" style={{ height: `${SCROLL_VH}vh` }} aria-hidden />

      <div className="overlay-layer fixed inset-0 z-10">
        <Nav />
        {started && <Hud />}
        {started && <Controls />}
        {started && <CheckpointPanel />}
        <ProjectExplorer />
        <IntroScreen />
      </div>
    </>
  );
}
