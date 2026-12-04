"use client";

import { useEffect } from "react";
import { checkpoints } from "@/data/checkpoints";
import { profile } from "@/data/profile";
import { useJourney } from "@/store/journey";
import { AboutSection, ContactSection, EducationSection, ExperienceSection, ProjectsSection, SkillsSection, roleLine } from "./panels/sections";
import { ProjectExplorer } from "./projects/ProjectExplorer";
import { ResumeLink } from "./ResumeLink";
import { Title } from "./Title";

/**
 * The whole portfolio as a long, readable page. Used when WebGL is
 * unavailable, as an accessible alternative to the ride, and as the finale
 * once the rider reaches the end of the road. Same content, same components.
 */
export function TextPortfolio() {
  const tier = useJourney((s) => s.tier);
  const setTextMode = useJourney((s) => s.setTextMode);
  const rideComplete = useJourney((s) => s.rideComplete);
  const openProject = useJourney((s) => s.openProject);

  // The ride may have left the document scrolled; start the document at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const bodies: Record<string, React.ReactNode> = {
    about: <AboutSection hideName />,
    experience: <ExperienceSection />,
    education: <EducationSection />,
    projects: <ProjectsSection onOpen={openProject} />,
    skills: <SkillsSection />,
    contact: <ContactSection />,
  };

  const [first, ...rest] = profile.name.split(" ");

  return (
    <div className="relative min-h-screen bg-[radial-gradient(60%_40%_at_20%_0%,rgba(255,42,58,0.10),transparent_70%),#0a0a0b]">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b hairline bg-[rgba(10,10,11,0.86)] px-5 py-3.5 backdrop-blur md:px-8">
        <a href="#top" className="flex items-baseline gap-2.5">
          <span className="font-display text-[1.7rem] font-black leading-none">{profile.initials}</span>
          <span className="serif-i text-lg leading-none text-silver">the highway</span>
        </a>
        <div className="flex items-center gap-x-5">
          <ResumeLink className="btn btn-link text-[0.84rem]">
            Résumé <span aria-hidden>↓</span>
          </ResumeLink>
          {tier !== "static" && (
            <button className="btn btn-primary !py-2.5" onClick={() => setTextMode(false)}>
              {rideComplete ? "Ride again" : "Ride it in 3D"} <span aria-hidden>→</span>
            </button>
          )}
        </div>
      </header>

      {/* masthead */}
      <div id="top" className="mx-auto max-w-5xl px-5 pt-16 pb-10 md:px-8 md:pt-24">
        <p className="label eyebrow">{rideComplete ? "End of the road" : "The long-form version"}</p>
        <h1 className="font-display mt-4 text-[clamp(3.6rem,10vw,8rem)] font-black uppercase leading-[0.82] text-paper">
          {first}
          <br />
          <span className="text-silver">{rest.join(" ")}</span>
        </h1>
        <p className="serif-i mt-4 max-w-2xl text-[clamp(1.35rem,2.6vw,1.9rem)] leading-snug text-silver">
          {rideComplete
            ? "That was the ride. Here is everything from the six stops, laid out for a slower read."
            : `${roleLine(" and ")} in ${profile.location.split(",")[0]}. Everything from the ride, in one page.`}
        </p>
        {tier === "static" && (
          <p className="label mt-6" role="status">
            Your browser can&rsquo;t run the 3D ride, so you have the words. Nothing is missing.
          </p>
        )}
        <nav aria-label="Sections" className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t hairline pt-5">
          {checkpoints.map((c) => (
            <a key={c.id} href={`#${c.id}`} className="group text-[0.9rem] text-silver transition-colors hover:text-paper">
              <span className="mono mr-1.5 align-super text-[0.58rem] text-accent-soft/80" aria-hidden>
                {c.code}
              </span>
              {c.shortTitle}
            </a>
          ))}
        </nav>
      </div>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-5xl px-5 pb-20 outline-none md:px-8">
        {checkpoints.map((c) => (
          <section
            key={c.id}
            id={c.id}
            className="relative grid scroll-mt-20 gap-6 border-t hairline py-14 md:grid-cols-[7rem_1fr] md:gap-10 md:py-20"
            aria-labelledby={`text-${c.id}`}
          >
            <div className="md:sticky md:top-24 md:self-start">
              <span className="ghost block text-[5rem] md:text-[6.5rem]" aria-hidden>
                {c.code}
              </span>
              <p className="label mt-2 hidden md:block">stop {c.index} of 6</p>
            </div>
            <div className="min-w-0">
              <h2 id={`text-${c.id}`} className="text-[2.6rem] leading-[0.95] md:text-[3.4rem]">
                <Title text={c.title} />
              </h2>
              <div className="mt-7 max-w-2xl space-y-6 text-[15.5px] leading-relaxed text-[#cfccc6]">{bodies[c.id]}</div>
            </div>
          </section>
        ))}
      </main>

      <footer className="mx-auto flex max-w-5xl flex-wrap items-baseline justify-between gap-4 border-t hairline px-5 py-8 md:px-8">
        <p className="label">
          {profile.name} · {profile.location}
        </p>
        <p className="serif-i text-base text-[var(--muted)]">Built in Brisbane with Three.js and too much coffee.</p>
      </footer>
      <ProjectExplorer />
    </div>
  );
}
