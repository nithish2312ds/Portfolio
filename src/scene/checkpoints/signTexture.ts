import * as THREE from "three";

/**
 * Renders a checkpoint sign to a canvas texture. Using the document's fonts
 * avoids shipping a separate 3D text library (~150 KB) for six labels.
 */
export function createSignTexture(code: string, title: string, accent = "#ff2a3a") {
  const w = 1024;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const display = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim() || "sans-serif";
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-code").trim() || "monospace";

  // board
  ctx.fillStyle = "#0e1116";
  ctx.fillRect(0, 0, w, h);
  // subtle brushed lines
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = "#ffffff";
  for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 1);
  ctx.globalAlpha = 1;
  // accent bar
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 18, h);
  // frame
  ctx.strokeStyle = "rgba(255,255,255,0.18)";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, w - 4, h - 4);

  // code
  ctx.fillStyle = accent;
  ctx.font = `600 54px ${mono}`;
  ctx.textBaseline = "middle";
  ctx.fillText(`CHECKPOINT ${code}`, 64, 70);

  // title
  ctx.fillStyle = "#f2f4f7";
  ctx.font = `700 118px ${display}`;
  let size = 118;
  while (ctx.measureText(title.toUpperCase()).width > w - 130 && size > 56) {
    size -= 6;
    ctx.font = `700 ${size}px ${display}`;
  }
  ctx.fillText(title.toUpperCase(), 60, 168);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * The finish banner: a strip of paper strung across the road. Set in the
 * display face with the serif sign-off underneath, like something the
 * rider's friends hung up the night before.
 */
export function createBannerTexture(headline: string, signoff: string) {
  const w = 2048;
  const h = 448;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const root = getComputedStyle(document.documentElement);
  const display = root.getPropertyValue("--font-display").trim() || "Impact, sans-serif";
  const serif = root.getPropertyValue("--font-voice").trim() || "Georgia, serif";

  // paper
  ctx.fillStyle = "#e4ddd0";
  ctx.fillRect(0, 0, w, h);
  // a little grain so it is not a flat card
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = i % 2 ? "#000" : "#fff";
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
  ctx.globalAlpha = 1;
  // red tape at the ends
  ctx.fillStyle = "#ff2a3a";
  ctx.fillRect(0, 0, 34, h);
  ctx.fillRect(w - 34, 0, 34, h);
  // headline
  ctx.fillStyle = "#0a0a0b";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = 250;
  ctx.font = `900 ${size}px ${display}`;
  while (ctx.measureText(headline).width > w - 220 && size > 120) {
    size -= 8;
    ctx.font = `900 ${size}px ${display}`;
  }
  ctx.fillText(headline, w / 2, h / 2 - 34);
  // sign-off
  ctx.fillStyle = "#8f0f19";
  ctx.font = `italic 68px ${serif}`;
  ctx.fillText(signoff, w / 2, h - 78);
  // hand-drawn underline under the sign-off
  ctx.strokeStyle = "#ff2a3a";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  const uw = Math.min(ctx.measureText(signoff).width, w - 300);
  ctx.beginPath();
  ctx.moveTo(w / 2 - uw / 2, h - 40);
  ctx.bezierCurveTo(w / 2 - uw / 4, h - 48, w / 2 + uw / 5, h - 32, w / 2 + uw / 2, h - 42);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
