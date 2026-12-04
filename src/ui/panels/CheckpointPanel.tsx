"use client";

import { useEffect } from "react";
import { TOTAL_DISTANCE, checkpoints } from "@/data/checkpoints";
import { travelNext, travelTo } from "@/lib/travel";
import { useJourney } from "@/store/journey";
import { PanelFrame } from "./PanelFrame";
import { AboutSection, ContactSection, EducationSection, ExperienceSection, ProjectsSection, SkillsSection } from "./sections";

/** Picks the right section for the active checkpoint and animates it in. */
export function CheckpointPanel() {
  const active = useJourney((s) => s.activeCheckpoint);
  const dismissed = useJourney((s) => s.panelDismissed);
  const dismiss = useJourney((s) => s.dismissPanel);
  const activeProject = useJourney((s) => s.activeProject);
  const openProject = useJourney((s) => s.openProject);
  const menuOpen = useJourney((s) => s.menuOpen);

  const visible = !!active && !dismissed && !activeProject && !menuOpen;

  useEffect(() => {
    if (!visible) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && dismiss();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, dismiss]);

  if (!visible || !active) return null;
  const cp = checkpoints.find((c) => c.id === active)!;
  const isLast = cp.id === "contact";

  const footer = (
    <>
      {!isLast ? (
        <button
          className="btn btn-primary"
          onClick={() => {
            dismiss();
            travelNext();
          }}
        >
          Keep riding <span aria-hidden>→</span>
        </button>
      ) : (
        <>
          <button
            className="btn btn-primary"
            onClick={() => {
              dismiss();
              travelTo(TOTAL_DISTANCE, { duration: 3.5 });
            }}
          >
            Finish the ride <span aria-hidden>→</span>
          </button>
          <button className="btn btn-link" onClick={() => travelTo(0, { duration: 4 })}>
            Back to the start
          </button>
        </>
      )}
      <button className="btn btn-link ml-auto" onClick={dismiss}>
        Close
      </button>
    </>
  );

  const body = {
    about: <AboutSection />,
    experience: <ExperienceSection />,
    education: <EducationSection />,
    projects: <ProjectsSection onOpen={openProject} />,
    skills: <SkillsSection />,
    contact: <ContactSection />,
  }[cp.id];

  return (
    <PanelFrame code={cp.code} title={cp.title} animKey={cp.id} footer={footer} wide={cp.id === "experience" || cp.id === "projects"}>
      {body}
    </PanelFrame>
  );
}
