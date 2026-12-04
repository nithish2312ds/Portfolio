"use client";

import { useEffect, useRef } from "react";
import { checkpoints } from "@/data/checkpoints";
import { profile } from "@/data/profile";
import { travelToCheckpoint } from "@/lib/travel";
import { useJourney } from "@/store/journey";
import { ResumeLink } from "../ResumeLink";

/**
 * Persistent navigation. Recruiters can jump straight to any checkpoint;
 * the ride animates there (or snaps, under reduced motion).
 */
export function Nav() {
  const active = useJourney((s) => s.activeCheckpoint);
  const started = useJourney((s) => s.started);
  const start = useJourney((s) => s.start);
  const menuOpen = useJourney((s) => s.menuOpen);
  const setMenuOpen = useJourney((s) => s.setMenuOpen);
  const setTextMode = useJourney((s) => s.setTextMode);
  const closeProject = useJourney((s) => s.closeProject);
  const menuButton = useRef<HTMLButtonElement>(null);

  const go = (id: (typeof checkpoints)[number]["id"]) => {
    if (!started) start();
    closeProject();
    setMenuOpen(false);
    // let the intro fade before moving
    setTimeout(() => travelToCheckpoint(id), started ? 0 : 150);
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, setMenuOpen]);

  // Keyboard users: close the menu and return to the toggle button.
  const closeMenu = () => {
    setMenuOpen(false);
    menuButton.current?.focus({ preventScroll: true });
  };

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[45] flex items-center justify-between px-5 py-4 md:px-7">
        <button className="flex items-baseline gap-2.5 text-left" onClick={() => go("about")} aria-label="Go to start">
          <span className="font-display text-[1.7rem] font-black leading-none text-paper">{profile.initials}</span>
          <span className="serif-i hidden text-lg leading-none text-silver sm:inline">the highway</span>
        </button>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Checkpoints">
          {checkpoints.map((c) => {
            const on = active === c.id;
            return (
              <button
                key={c.id}
                onClick={() => go(c.id)}
                className={`group relative py-2 text-[0.84rem] transition-colors ${on ? "text-paper" : "text-silver hover:text-paper"}`}
                aria-current={on ? "true" : undefined}
              >
                <span className="mono mr-1 align-super text-[0.58rem] text-accent-soft/80">{c.code}</span>
                {c.shortTitle}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-accent transition-transform duration-300 ${on ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                />
              </button>
            );
          })}
          <span className="h-4 w-px bg-[var(--rule)]" aria-hidden />
          <button className="btn btn-link text-[0.84rem]" onClick={() => setTextMode(true)} title="Plain-document version">
            Just the words
          </button>
          <ResumeLink className="btn !py-2.5">
            Résumé <span aria-hidden>↓</span>
          </ResumeLink>
        </nav>

        <button
          ref={menuButton}
          className="btn !py-2.5 lg:hidden"
          onClick={() => (menuOpen ? closeMenu() : setMenuOpen(true))}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          {menuOpen ? "Close" : "Stops"}
        </button>
      </header>

      {menuOpen && (
        <div id="mobile-menu" className="fixed inset-0 z-[44] flex flex-col bg-[rgba(10,10,11,0.96)] px-6 pt-24 pb-10" role="dialog" aria-label="Navigation">
          <p className="label eyebrow mb-5">Six stops on the road</p>
          <ul>
            {checkpoints.map((c) => (
              <li key={c.id}>
                <button
                  onClick={() => go(c.id)}
                  className={`flex w-full items-baseline gap-4 border-b hairline py-3.5 text-left ${active === c.id ? "text-paper" : "text-silver"}`}
                >
                  <span className="mono w-7 text-accent-soft">{c.code}</span>
                  <span className="font-display text-[2rem] uppercase leading-none">{c.shortTitle}</span>
                  <span className="serif-i ml-auto text-base text-[var(--muted)]">{c.title}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-3">
            <ResumeLink className="btn btn-primary">
              Résumé <span aria-hidden>↓</span>
            </ResumeLink>
            <button className="btn btn-link" onClick={() => setTextMode(true)}>
              Just the words, no 3D
            </button>
          </div>
        </div>
      )}
    </>
  );
}
