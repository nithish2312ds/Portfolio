"use client";

import { useState } from "react";
import { education } from "@/data/education";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";
import { skillCategories } from "@/data/skills";
import { ResumeLink } from "../ResumeLink";
import { Hand } from "../Title";

/**
 * Section bodies. They are shared by the 3D checkpoint panels and the
 * text-only version so the content is rendered exactly once in code.
 */

/** "AI Engineer | Software Engineer" → "AI engineer · software engineer". */
export const roleLine = (sep = " · ") => profile.title.replace(" | ", sep).replace(/Engineer/g, "engineer");

export function AboutSection({ hideName = false }: { hideName?: boolean }) {
  const [first, ...rest] = profile.name.split(" ");
  return (
    <>
      {!hideName && (
        <div data-reveal>
          <p className="font-display text-[3.2rem] font-black uppercase leading-[0.85] text-paper">
            {first}
            <br />
            <span className="text-silver">{rest.join(" ")}</span>
          </p>
          <p className="serif-i mt-2 text-xl text-accent-soft">{roleLine()}</p>
        </div>
      )}
      <p data-reveal className="text-[15px]">
        {profile.summary}
      </p>
      <div data-reveal className="grid gap-5 sm:grid-cols-[auto_1fr] sm:gap-8">
        <p className="label eyebrow self-start">Interested in</p>
        <ul className="tags">
          {profile.interests.map((i) => (
            <li key={i}>{i}</li>
          ))}
        </ul>
      </div>
      <p data-reveal className="serif-i text-[1.55rem] leading-snug text-paper">
        {profile.tagline.split(" honest")[0]} <Hand>honest</Hand>
        {profile.tagline.split(" honest")[1]}
      </p>
    </>
  );
}

export function ExperienceSection() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <ol className="space-y-8">
      {experience.map((role, i) => {
        const expanded = open === role.id;
        return (
          <li key={role.id} data-reveal className={i > 0 ? "border-t hairline pt-7" : ""}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-display text-[1.9rem] uppercase leading-none text-paper">{role.company}</h3>
              <p className="mono text-[var(--muted)]">{role.period}</p>
            </div>
            <p className="serif-i mt-1 text-lg text-accent-soft">
              {role.title}
              <span className="text-[var(--muted)]"> · {role.location}</span>
            </p>
            <p className="mt-3">{role.summary}</p>
            <ul className="strokes mt-3">
              {role.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
            {expanded && (
              <ul id={`${role.id}-details`} className="strokes muted mt-2 text-[#b5b2ac]">
                {role.details.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <ul className="tags text-[0.82rem]">
                {role.stack.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
              {role.details.length > 0 && (
                <button
                  className="btn btn-link text-[0.82rem]"
                  onClick={() => setOpen(expanded ? null : role.id)}
                  aria-expanded={expanded}
                  aria-controls={`${role.id}-details`}
                >
                  {expanded ? "Fewer details" : "More details"}
                </button>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function EducationSection() {
  return (
    <ol className="space-y-7">
      {education.map((c, i) => {
        const current = c.status === "in-progress";
        return (
          <li key={c.id} data-reveal className={i > 0 ? "border-t hairline pt-6" : ""}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <h3 className="font-display text-[1.9rem] uppercase leading-none text-paper">{c.degree}</h3>
              <p className="mono text-[var(--muted)]">{c.period}</p>
            </div>
            <p className="serif-i mt-1 text-lg text-accent-soft">
              {c.institution}
              <span className="text-[var(--muted)]"> · {c.location}</span>
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-3">
              <span>{c.field}</span>
              <span className={`chip ${current ? "border-accent/60 text-accent-soft" : ""}`}>{current ? "in progress" : "completed"}</span>
            </p>
            {c.notes?.length ? (
              <ul className="strokes mt-3">
                {c.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}

export function ProjectsSection({ onOpen }: { onOpen: (id: string) => void }) {
  return (
    <div>
      <p data-reveal className="serif-i text-lg text-silver">
        Five things I&rsquo;ve built lately. Open one for the architecture and the code.
      </p>
      <ol className="mt-4 border-t hairline">
        {projects.map((p) => (
          <li key={p.id} data-reveal className="border-b hairline">
            <button
              onClick={() => onOpen(p.id)}
              className="group grid w-full grid-cols-[2.2rem_1fr_auto] items-baseline gap-x-3 py-4 text-left transition-colors hover:bg-[rgba(242,239,233,0.03)] focus-visible:bg-[rgba(242,239,233,0.03)]"
            >
              <span className="mono text-accent-soft">{p.index}</span>
              <span className="min-w-0">
                <span className="font-display block text-[1.7rem] uppercase leading-none text-paper">{p.name}</span>
                <span className="serif-i mt-1 block text-[1.05rem] leading-snug text-silver">{p.tagline}</span>
                <span className="tags mt-2 text-[0.8rem] text-[var(--muted)]">
                  {p.technologies.slice(0, 4).map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>
              </span>
              <span className="mono self-center text-[var(--muted)] transition-transform group-hover:translate-x-1 group-hover:text-paper" aria-hidden>
                →
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function SkillsSection() {
  return (
    <div className="space-y-5">
      <p data-reveal className="serif-i text-lg text-silver">
        Only things I&rsquo;ve shipped with and could talk about for an hour.
      </p>
      <dl className="divide-y hairline border-y hairline">
        {skillCategories.map((cat) => (
          <div key={cat.id} data-reveal className="grid gap-1.5 py-4 sm:grid-cols-[9.5rem_1fr] sm:gap-6">
            <dt className="label eyebrow self-start pt-0.5">{cat.label}</dt>
            <dd>
              <ul className="tags">
                {cat.skills.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function ContactSection() {
  const { links } = profile;
  const rows = [
    { label: "Email", href: `mailto:${links.email}`, text: links.email, external: false },
    { label: "LinkedIn", href: links.linkedin, text: links.linkedin.replace(/^https?:\/\/(www\.)?/, ""), external: true },
    { label: "GitHub", href: links.github, text: links.github.replace(/^https?:\/\/(www\.)?/, ""), external: true },
    { label: "Phone", href: `tel:${links.phone.replace(/\s+/g, "")}`, text: links.phone, external: false },
  ];
  return (
    <>
      <div data-reveal>
        <p className="font-display text-[2.6rem] font-black uppercase leading-[0.9] text-paper">{profile.closing.headline[0]}</p>
        <p className="serif-i mt-2 text-[1.45rem] leading-snug text-silver">{profile.closing.headline[1]}</p>
      </div>
      <ul data-reveal className="divide-y hairline border-y hairline">
        {rows.map((r) => (
          <li key={r.label}>
            <a
              className="group flex items-baseline justify-between gap-4 py-3 transition-colors hover:text-accent-soft"
              href={r.href}
              target={r.external ? "_blank" : undefined}
              rel={r.external ? "noreferrer" : undefined}
            >
              <span className="label">{r.label}</span>
              <span className="truncate text-[14px] underline decoration-[rgba(242,239,233,0.2)] underline-offset-4 group-hover:decoration-accent">{r.text}</span>
            </a>
          </li>
        ))}
      </ul>
      <div data-reveal className="flex flex-wrap items-center gap-x-6 gap-y-3">
        {profile.resumePath && (
          <ResumeLink className="btn btn-primary">
            Résumé, one page <span aria-hidden>↓</span>
          </ResumeLink>
        )}
        <p className="serif-i text-lg text-[var(--muted)]">
          — {profile.closing.signature}, {profile.location.split(",")[0]}
        </p>
      </div>
    </>
  );
}
