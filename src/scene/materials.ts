import * as THREE from "three";

/**
 * Shared palette + materials for the stylised (Road Rash-inspired) look.
 * Flat shading gives the faceted retro feel; PBR values keep it premium.
 *
 * There is no environment map in the scene, so metalness is kept moderate:
 * a fully metallic surface would only reflect black sky and vanish at night.
 */
export const palette = {
  matteBlack: "#0b0c0f",
  charcoal: "#1a1d22",
  gunmetal: "#2b3038",
  gunmetalLight: "#3a4049",
  silver: "#b7bcc5",
  chrome: "#d8dce2",
  white: "#f2f4f7",
  accent: "#ff2a3a",
  accentGlow: "#ff6b76",
  red: "#ff2a3a",
  tyre: "#121316",
  asphalt: "#14161a",
  visor: "#0a0d14",
};

const std = (opts: THREE.MeshStandardMaterialParameters) =>
  new THREE.MeshStandardMaterial({ flatShading: true, ...opts });

/** Created lazily so it is only built client side. */
let cache: ReturnType<typeof build> | null = null;

function build() {
  return {
    /* ---- bike bodywork ---- */
    body: std({ color: "#1a1c22", roughness: 0.3, metalness: 0.3 }),
    /** Red trellis frame / swing-arm / valve cover – lacquer, barely glowing. */
    frame: std({ color: "#d1202f", roughness: 0.38, metalness: 0.35, emissive: "#ff2a3a", emissiveIntensity: 0.18 }),
    engine: std({ color: "#1b1e24", roughness: 0.5, metalness: 0.6 }),
    bodyPanel: std({ color: "#15171c", roughness: 0.4, metalness: 0.4 }),
    /** Same finish as `body`, double sided for open shells (fenders). */
    fender: std({ color: "#1a1c22", roughness: 0.3, metalness: 0.3, side: THREE.DoubleSide }),
    carbon: std({ color: "#121419", roughness: 0.6, metalness: 0.3 }),
    seat: std({ color: "#15171b", roughness: 0.92, metalness: 0.05 }),
    gunmetal: std({ color: palette.gunmetal, roughness: 0.45, metalness: 0.55 }),
    gunmetalLight: std({ color: palette.gunmetalLight, roughness: 0.5, metalness: 0.5 }),
    silver: std({ color: palette.silver, roughness: 0.35, metalness: 0.55 }),
    chrome: std({ color: palette.chrome, roughness: 0.25, metalness: 0.7 }),
    tyre: std({ color: palette.tyre, roughness: 0.95, metalness: 0 }),
    visor: new THREE.MeshStandardMaterial({ color: palette.visor, roughness: 0.1, metalness: 0.9 }),
    glassSmoke: new THREE.MeshStandardMaterial({
      color: "#d8dce2",
      roughness: 0.1,
      metalness: 0.2,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
    }),
    /* ---- rider gear ---- */
    jacket: std({ color: "#1a1d22", roughness: 0.7, metalness: 0.15 }),
    jacketPanel: std({ color: "#2f343c", roughness: 0.65, metalness: 0.2 }),
    glove: std({ color: "#111317", roughness: 0.9 }),
    boot: std({ color: "#0d0f12", roughness: 0.7, metalness: 0.2 }),
    /* ---- accents + lights ---- */
    accent: std({ color: palette.accent, roughness: 0.4, metalness: 0.4, emissive: palette.accent, emissiveIntensity: 0.6 }),
    /** Anodised red (brake calipers, yoke bolts) – an accent that does not glow. */
    accentMatte: std({ color: palette.accent, roughness: 0.5, metalness: 0.35, emissive: palette.accent, emissiveIntensity: 0.12 }),
    headlight: new THREE.MeshStandardMaterial({
      color: "#ffffff",
      emissive: "#dbe9ff",
      emissiveIntensity: 2.4,
      roughness: 0.2,
    }),
    taillight: new THREE.MeshStandardMaterial({
      color: palette.red,
      emissive: palette.red,
      emissiveIntensity: 2.2,
      roughness: 0.3,
    }),
    /* ---- world ---- */
    lampHead: new THREE.MeshStandardMaterial({
      color: "#ffffff",
      emissive: "#e9f1ff",
      emissiveIntensity: 3.5,
    }),
    pole: std({ color: "#1f2328", roughness: 0.7, metalness: 0.6 }),
    rail: std({ color: "#454b55", roughness: 0.5, metalness: 0.8 }),
    post: std({ color: "#2a2f36", roughness: 0.7, metalness: 0.6 }),
    reflector: new THREE.MeshStandardMaterial({
      color: palette.accent,
      emissive: palette.accent,
      emissiveIntensity: 2.5,
    }),
    hill: std({ color: "#090b0f", roughness: 1, metalness: 0 }),
    gantry: std({ color: "#262b32", roughness: 0.6, metalness: 0.7 }),
  };
}

export function useSharedMaterials() {
  if (!cache) cache = build();
  return cache;
}
