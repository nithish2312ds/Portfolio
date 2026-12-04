import type { ReactNode } from "react";

/**
 * Editorial heading: everything but the last word is set in the condensed
 * display face; the last word drops into the italic serif. "WHERE I'VE
 * worked" reads like a magazine spread rather than a dashboard header.
 */
export function Title({ text, className = "" }: { text: string; className?: string }) {
  const words = text.trim().split(/\s+/);
  const last = words.pop();
  return (
    <span className={className}>
      {words.length > 0 && <span className="font-display uppercase">{words.join(" ")} </span>}
      <span className="serif-i text-accent-soft normal-case tracking-normal">{last}</span>
    </span>
  );
}

/** A word with a hand-drawn red underline. */
export function Hand({ children }: { children: ReactNode }) {
  return (
    <span className="underline-hand">
      {children}
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden>
        <path d="M1.5 6.5 C 18 3.5, 34 9, 52 5.5 S 84 3, 98.5 6" fill="none" stroke="#ff2a3a" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </span>
  );
}
