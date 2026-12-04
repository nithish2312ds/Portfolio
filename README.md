# The Highway — Nithish Kumar's cinematic 3D portfolio

A geared-up rider travels an endless night highway in red and black. Six
checkpoints along the road reveal the portfolio: About, Experience, Education,
Projects, Skills and Contact. Scroll to ride, or let autoplay carry you;
recruiters can jump to any section from the persistent menu. When the rider
reaches the end of the road the site hands over to the plain text version, so
every visitor finishes on a page they can read, search and print.

Built with Next.js 16 (static export), React Three Fiber, drei, GSAP,
Zustand and Tailwind 4. The motorcycle, rider and world are procedural
low-poly geometry (Road Rash-inspired), so the site ships **no 3D model
downloads** and deploys anywhere as static files.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in ./out
npm run lint
```

Node 22 LTS recommended (`.nvmrc`).

## Edit your content

Everything recruiter-facing lives in `src/data/`:

| File | What |
|---|---|
| `profile.ts` | name, title, tagline, interests, links, resume path |
| `experience.ts` | roles, highlights, hidden details, stack |
| `education.ts` | credentials (dates are editable strings) |
| `projects.ts` | project catalogue incl. architecture graphs and media; copy the template block for new projects |
| `skills.ts` | skill categories |
| `checkpoints.ts` | checkpoint order, distance along the road, camera preset |

The resume is served from `public/resume/Nithish-Kumar-Resume.pdf`
(`profile.resumePath`); replace the file to update it everywhere.

Type: Big Shoulders (display), Archivo (body), Space Mono (labels), loaded
through `next/font` in `src/app/layout.tsx`. Colour tokens (`--color-accent`,
`--color-accent-soft`, …) live at the top of `src/app/globals.css`; the 3D
palette is `palette` in `src/scene/materials.ts`.

## Deploy

**Vercel / Netlify / Cloudflare Pages:** import the repo, framework Next.js,
build `npm run build`, output `out`. No environment variables needed.

**GitHub Pages:** push to `main`. The workflow in
`.github/workflows/deploy-pages.yml` builds with the correct base path and
publishes. In the repository settings choose *Pages → Source: GitHub Actions*.

The workflow also sets `NEXT_PUBLIC_SITE_URL` so the canonical URL, social
preview image (`src/app/opengraph-image.png`), `robots.txt` and `sitemap.xml`
carry absolute links. Set it yourself on other hosts.

For any other host that serves from a sub-path, build with
`NEXT_PUBLIC_BASE_PATH=/sub-path npm run build`.

## Structure

```
src/
  app/            layout, page, global styles
  data/           all portfolio content (edit here)
  store/          journey state (zustand)
  lib/            motion values, travel controller, math
  hooks/          scroll ↔ journey binding, device tier
  scene/          R3F: world, rider, camera, checkpoints, fx
  ui/             intro, nav, HUD, controls, panels, project explorer
docs/             architecture + asset notes
```

See `docs/ARCHITECTURE.md` for how the journey, camera and checkpoints fit
together, and `docs/ASSETS.md` for optional higher-fidelity model upgrades.

## Accessibility & fallbacks

- Reduced-motion preference: no autoplay, instant transitions.
- "Text version" renders the full portfolio as a plain document; it is also
  used automatically when WebGL is unavailable.
- Keyboard: `←`/`→` previous/next checkpoint, `Space` pause/ride, `Esc` close.
