"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useJourney } from "@/store/journey";
import { Title } from "../Title";

interface PanelFrameProps {
  code: string;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  /** Re-run the reveal animation when this changes. */
  animKey: string;
  wide?: boolean;
}

/**
 * Checkpoint card: matte black, a red thread along the top, the stop
 * number ghosted in the corner, and an editorial heading. Desktop: anchored
 * right. Mobile: bottom sheet above the ride controls. The body scrolls;
 * the footer stays put.
 */
export function PanelFrame({ code, title, eyebrow, children, footer, animKey, wide }: PanelFrameProps) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useJourney((s) => s.reducedMotion);

  useLayoutEffect(() => {
    const el = root.current;
    if (!el || reduced) return;
    const items = el.querySelectorAll<HTMLElement>("[data-reveal]");
    const ctx = gsap.context(() => {
      gsap.fromTo(el, { autoAlpha: 0, x: 40, y: 10 }, { autoAlpha: 1, x: 0, y: 0, duration: 0.7, ease: "power3.out" });
      gsap.fromTo(items, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: "power2.out", stagger: 0.06, delay: 0.2 });
    }, el);
    return () => ctx.revert();
  }, [animKey, reduced]);

  // Keyboard / screen-reader users: when a checkpoint panel appears and focus
  // is idle on the document, move it to the panel so Tab reaches the footer
  // and Esc is discoverable. Never steals focus from a control the user is on.
  useEffect(() => {
    const el = root.current;
    const active = document.activeElement;
    if (!el || (active && active !== document.body)) return;
    el.focus({ preventScroll: true });
  }, [animKey]);

  return (
    <section
      ref={root}
      tabIndex={-1}
      className={`card fixed z-20 flex flex-col outline-none
        inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] max-h-[min(64dvh,calc(100dvh-10rem))]
        md:inset-x-auto md:bottom-auto md:right-7 md:top-[6.5rem] md:max-h-[calc(100dvh-9rem)]
        ${wide ? "md:w-[min(660px,50vw)]" : "md:w-[min(540px,44vw)]"}`}
      aria-labelledby={`panel-${code}`}
    >
      <span className="ghost absolute -top-3 right-5 text-[7.5rem] md:text-[9rem]" aria-hidden>
        {code}
      </span>
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="panel-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 pt-7 pb-6 md:px-9 md:pt-9">
          <p className="label eyebrow" data-reveal>
            {eyebrow ?? `Stop ${code} of 06`}
          </p>
          <h2 id={`panel-${code}`} className="mt-2 text-[2.4rem] leading-[0.95] md:text-[3rem]" data-reveal>
            <Title text={title} />
          </h2>
          <div className="mt-6 space-y-6 text-[14.5px] leading-relaxed text-[#cfccc6]">{children}</div>
        </div>
        {footer && (
          <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 border-t hairline px-6 py-4 md:px-9 md:py-5" data-reveal>
            {footer}
          </div>
        )}
      </div>
    </section>
  );
}
