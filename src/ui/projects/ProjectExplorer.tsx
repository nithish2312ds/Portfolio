"use client";

import { useEffect, useRef } from "react";
import { getProject } from "@/data/projects";
import { useJourney } from "@/store/journey";
import { ArchitectureDiagram } from "./ArchitectureDiagram";

/**
 * Full-screen destination view for a single project: one scrolling page
 * with the summary, the architecture diagram and the source link. No tabs –
 * everything a reader needs is visible by scrolling.
 */
export function ProjectExplorer() {
  const id = useJourney((s) => s.activeProject);
  const close = useJourney((s) => s.closeProject);
  const project = id ? getProject(id) : null;
  const closeRef = useRef<HTMLButtonElement>(null);
  const scroller = useRef<HTMLDivElement>(null);

  // Focus the Close button on open; on close, return focus to whatever
  // opened the explorer (a project card in the panel or the text version).
  useEffect(() => {
    if (!project) return;
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus({ preventScroll: true });
    scroller.current?.scrollTo({ top: 0 });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    };
  }, [project, close]);

  if (!project) return null;

  const github = project.links.github;
  const repoName = github ? github.replace(/^https?:\/\/(www\.)?github\.com\//, "") : null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-[rgba(10,10,11,0.95)] backdrop-blur-xl" role="dialog" aria-modal="true" aria-labelledby="project-title">
      <header className="flex items-center justify-between gap-4 border-b hairline px-5 py-4 md:px-8">
        <div className="flex min-w-0 items-center gap-4">
          <span className="h-10 w-1 shrink-0" style={{ background: project.accent }} />
          <div className="min-w-0">
            <p className="label">
              Project {project.index} · {project.year} · {project.status}
            </p>
            <h2 id="project-title" className="font-display truncate text-[1.9rem] uppercase leading-none md:text-[2.3rem]">
              {project.name}
            </h2>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {github && (
            <a className="btn btn-primary hidden !py-2 sm:inline-flex" href={github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
          )}
          <button ref={closeRef} className="btn !py-2" onClick={close} aria-label="Close project">
            Close ✕
          </button>
        </div>
      </header>

      <div ref={scroller} className="panel-scroll flex-1 overflow-y-auto px-5 py-8 md:px-8 md:py-10">
        <div className="mx-auto max-w-5xl space-y-14">
          {/* ---- summary ---- */}
          <section aria-labelledby="project-summary" className="grid gap-10 md:grid-cols-[1.4fr_1fr]">
            <div>
              <h3 id="project-summary" className="label eyebrow mb-3">
                Summary
              </h3>
              <p className="serif-i text-[1.7rem] leading-snug text-paper md:text-[2.1rem]">{project.tagline}</p>
              <p className="mt-5 text-[15px] leading-relaxed text-[#c9ced6]">{project.description}</p>
              {github && (
                <a className="btn mt-6 sm:hidden" href={github} target="_blank" rel="noreferrer">
                  GitHub ↗
                </a>
              )}
            </div>
            <div className="space-y-6">
              <div>
                <h3 className="label eyebrow mb-2">Built with</h3>
                <ul className="tags">
                  {project.technologies.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              {project.features.length > 0 && (
                <div>
                  <h3 className="label eyebrow mb-2">What it does</h3>
                  <ul className="strokes text-[14px]">
                    {project.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </section>

          {/* ---- architecture ---- */}
          {project.architecture.nodes.length > 0 && (
            <section aria-labelledby="project-architecture">
              <h3 id="project-architecture" className="label eyebrow mb-3">
                Architecture
              </h3>
              <p className="max-w-3xl text-[15px] leading-relaxed text-[#c9ced6]">{project.architecture.summary}</p>
              <div className="mt-6 border hairline bg-[rgba(255,255,255,0.02)] p-4">
                <ArchitectureDiagram nodes={project.architecture.nodes} edges={project.architecture.edges} accent={project.accent} />
              </div>
            </section>
          )}

          {/* ---- source ---- */}
          <section aria-labelledby="project-source" className="border-t hairline pt-8">
            <h3 id="project-source" className="label eyebrow mb-3">
              Source
            </h3>
            {github ? (
              <a
                className="group flex flex-wrap items-center justify-between gap-4 border hairline bg-[rgba(255,255,255,0.025)] px-5 py-4 transition-colors hover:border-accent"
                href={github}
                target="_blank"
                rel="noreferrer"
              >
                <span className="min-w-0">
                  <span className="label block">GitHub</span>
                  <span className="serif-i mt-1 block truncate text-xl text-paper">{repoName}</span>
                </span>
                <span className="btn btn-primary !py-2">Open repository ↗</span>
              </a>
            ) : (
              <p className="text-[13px] text-[#8e949e]">Repository not published yet.</p>
            )}
            {project.links.live && (
              <a className="btn mt-4" href={project.links.live} target="_blank" rel="noreferrer">
                Live demo ↗
              </a>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
