"use client";

import { checkpoints, nextCheckpointAfter } from "@/data/checkpoints";
import { useMotionSnapshot } from "@/hooks/useMotionValue";
import { useJourney } from "@/store/journey";

/** Small roadside readout: where you are, what is next, how far. */
export function Hud() {
  const { distance } = useMotionSnapshot(10);
  const active = useJourney((s) => s.activeCheckpoint);
  const cp = active ? checkpoints.find((c) => c.id === active) : null;
  const next = nextCheckpointAfter(distance);

  return (
    <div className="fixed left-5 top-[4.6rem] z-20 hidden select-none md:block">
      {cp ? (
        <>
          <p className="mono text-accent-soft">
            stop {cp.code} <span className="text-[var(--muted)]">/ 06</span>
          </p>
          <p className="serif-i mt-0.5 text-2xl leading-none text-paper" aria-live="polite">
            {cp.title}
          </p>
        </>
      ) : next ? (
        <>
          <p className="mono text-[var(--muted)]">
            next · {next.code} · <span className="text-paper/80 tabular-nums">{Math.max(0, Math.round(next.distance - distance))} m</span>
          </p>
          <p className="serif-i mt-0.5 text-2xl leading-none text-silver">{next.title}</p>
        </>
      ) : (
        <>
          <p className="mono text-[var(--muted)]">end of the road</p>
          <p className="serif-i mt-0.5 text-2xl leading-none text-paper">that&rsquo;s the ride</p>
        </>
      )}
    </div>
  );
}
