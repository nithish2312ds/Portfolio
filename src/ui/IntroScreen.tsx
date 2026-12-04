"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { profile } from "@/data/profile";
import { useJourney } from "@/store/journey";
import { Hand } from "./Title";

export function IntroScreen() {
  const started = useJourney((s) => s.started);
  const sceneReady = useJourney((s) => s.sceneReady);
  const reduced = useJourney((s) => s.reducedMotion);
  const start = useJourney((s) => s.start);
  const setAutoplay = useJourney((s) => s.setAutoplay);
  const setTextMode = useJourney((s) => s.setTextMode);
  const root = useRef<HTMLDivElement>(null);
  const primary = useRef<HTMLButtonElement>(null);
  const [gone, setGone] = useState(() => useJourney.getState().started);

  // `autoFocus` on a disabled button does nothing; focus once the engine is ready.
  useEffect(() => {
    if (sceneReady && !started) primary.current?.focus({ preventScroll: true });
  }, [sceneReady, started]);

  useEffect(() => {
    if (!started || reduced || !root.current) return;
    const tween = gsap.to(root.current, { opacity: 0, duration: 0.9, ease: "power2.inOut", onComplete: () => setGone(true) });
    return () => {
      tween.kill();
    };
  }, [started, reduced]);

  if (gone || (started && reduced)) return null;

  const begin = (auto: boolean) => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    start();
    setAutoplay(auto && !reduced);
  };

  return (
    <div
      ref={root}
      className="fixed inset-0 z-40 flex flex-col bg-[linear-gradient(100deg,rgba(10,10,11,0.88)_0%,rgba(10,10,11,0.6)_45%,rgba(10,10,11,0.25)_100%)] px-6 pt-24 pb-8 md:px-12 md:pt-28 lg:px-20"
      role="dialog"
      aria-label="Welcome"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
        {/* headline */}
        <div className="mt-auto mb-auto py-10">
          <h1 className="font-display fade-up-2 text-[clamp(4.2rem,15vw,12.5rem)] font-black uppercase leading-[0.82] tracking-tight text-paper">
            The
            <br />
            Highway
          </h1>
          <p className="serif-i fade-up-2 mt-3 text-[clamp(1.5rem,3.2vw,2.6rem)] leading-tight text-silver md:ml-1">
            {profile.intro.sub}
          </p>
          <p className="fade-up-3 mt-7 max-w-md text-[15.5px] leading-relaxed text-[#cfccc6]">
            {profile.intro.lede.split("Scroll to ride")[0]}
            <Hand>Scroll to ride</Hand>
            {profile.intro.lede.split("Scroll to ride")[1]}
          </p>

          <div className="fade-up-3 mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <button ref={primary} className="btn btn-primary" onClick={() => begin(true)} disabled={!sceneReady}>
              {sceneReady ? (reduced ? "Start the ride" : "Start the ride") : "Warming up…"}
              <span aria-hidden>→</span>
            </button>
            {!reduced && (
              <button className="btn btn-link" onClick={() => begin(false)} disabled={!sceneReady}>
                I&rsquo;ll scroll myself
              </button>
            )}
            <button className="btn btn-link" onClick={() => setTextMode(true)}>
              Just the words, no 3D
            </button>
          </div>
        </div>

        {/* bottom line: hints */}
        <div className="fade-up-3 flex items-end justify-between gap-6 border-t hairline pt-4">
          <p className="label sm:hidden">Swipe to ride · menu for the stops</p>
          <p className="label hidden sm:block">
            <span className="mono text-paper/80">scroll</span> to ride &nbsp;·&nbsp; <span className="mono text-paper/80">← →</span> jump between stops
            {!reduced && (
              <>
                &nbsp;·&nbsp; <span className="mono text-paper/80">space</span> pause
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
