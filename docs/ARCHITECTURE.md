# Architecture

## One number drives everything

The journey is a single value: **distance along the road in metres**
(`motion.distance`, 0 → 2800). Every system reads it each frame:

- **Scroll** writes `motion.target` from the page scroll position
  (`useScrollJourney`). The page has a tall invisible scroll track; the
  canvas is fixed behind it.
- **Autoplay** advances `motion.target` at cruise speed, braking into each
  checkpoint and stopping there, keeping scroll position in sync.
- **Nav / next / prev** tween `motion.target` with GSAP (`lib/travel.ts`).
- **JourneyDriver** (inside the canvas) smooths `distance` toward `target`,
  derives speed, lane drift, lean, finale blend and the active checkpoint.

Because the per-frame values live in a plain object (`lib/motion.ts`), the
scene never triggers React re-renders. Only discrete state (started,
autoplay, active checkpoint, open project, tier) lives in the Zustand store.

## Treadmill world

The bike rig stays near the origin; the world moves toward it. Instanced
lamps, barrier posts and hills place themselves from `distance` modulo their
spacing. Checkpoint gantries sit at absolute distances and are positioned at
`z = -(checkpoint.distance - distance)` so they approach from the horizon.

The road is one plane with a shader (`world/roadShader.ts`) that computes
asphalt grain, lane paint, red reflectors, streetlight pools, the headlight
cone and the bike's contact shadow analytically from `distance`. That is
why the scene needs only a handful of real lights and no shadow maps.

## Camera

`camera/CameraRig.tsx` blends between a rear chase shot and a per-checkpoint
preset (side, low, high, front-quarter, finale) using `motion.cameraBlend`,
adds speed-based pull-back, lane-follow and hand-held drift, and smooths
everything with frame-rate-independent damping. Portrait screens get a
wider, higher variant.

## Checkpoints

`data/checkpoints.ts` defines order, distance and camera preset. A
checkpoint is active within ±70 m. When active, `CheckpointPanel` renders the
matching section (`ui/panels/sections.tsx`) in a glass panel with a GSAP
reveal. The same section components render the text-only fallback.

## Quality tiers

`hooks/useDeviceProfile.ts` picks `high | medium | low | static` from the
GPU renderer string, device class and memory. `PerformanceMonitor` (drei)
steps the tier down if the frame rate drops. Tiers gate DPR, post-processing
(bloom, vignette, grain, chromatic aberration), the headlight spotlight and
instance counts. `static` (no WebGL) renders the text portfolio.

## Projects

`ui/projects/ProjectExplorer.tsx` is a full-screen destination with
Overview, Architecture (auto-laid-out SVG graph from the data file) and
Source & media tabs. Add `links.live`, screenshots or a video in the data
file and they appear automatically.
