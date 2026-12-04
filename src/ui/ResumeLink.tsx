"use client";

import type { ReactNode } from "react";
import { profile } from "@/data/profile";
import { withBase } from "@/lib/paths";

/**
 * Resume download link. Renders nothing when `profile.resumePath` is empty /
 * null, so the four places that offer the resume degrade gracefully until
 * the PDF is dropped into /public.
 */
export function ResumeLink({ className = "btn", children }: { className?: string; children: ReactNode }) {
  const path = profile.resumePath;
  if (!path) return null;
  return (
    <a className={className} href={withBase(path)} download>
      {children}
    </a>
  );
}
