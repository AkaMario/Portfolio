import type * as ThreeNS from "three";

// Procedural textures for the architecture scene. They are drawn once on small
// canvases at load time, so the page downloads no image files for them.

// Deterministic noise so every visit looks the same.
function rng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function canvas(w: number, h = w) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function finish(THREE: typeof ThreeNS, c: HTMLCanvasElement, renderer: ThreeNS.WebGLRenderer, color = true) {
  const tex = new THREE.CanvasTexture(c);
  if (color) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Brushed dark-metal panels with seams, screws and fine grain. */
export function metalPanel(THREE: typeof ThreeNS, renderer: ThreeNS.WebGLRenderer) {
  const S = 512;
  const [c, g] = canvas(S);
  const r = rng(7);
  g.fillStyle = "#1a1f2a";
  g.fillRect(0, 0, S, S);
  // Brushed grain: many faint horizontal strokes.
  for (let i = 0; i < 1400; i++) {
    const y = r() * S;
    g.strokeStyle = `rgba(${r() > 0.5 ? "255,255,255" : "0,0,0"},${0.02 + r() * 0.04})`;
    g.lineWidth = 0.5 + r();
    g.beginPath();
    g.moveTo(r() * S, y);
    g.lineTo(r() * S, y + (r() - 0.5) * 2);
    g.stroke();
  }
  // Panel seams with a light bevel.
  for (let k = 0; k <= 2; k++) {
    const p = (k * S) / 2;
    g.fillStyle = "rgba(0,0,0,0.55)";
    g.fillRect(p - 2, 0, 3, S);
    g.fillRect(0, p - 2, S, 3);
    g.fillStyle = "rgba(255,255,255,0.06)";
    g.fillRect(p + 1, 0, 1, S);
    g.fillRect(0, p + 1, S, 1);
  }
  // Screws near each panel corner.
  for (const x of [14, S / 2 - 14, S / 2 + 14, S - 14]) for (const y of [14, S / 2 - 14, S / 2 + 14, S - 14]) {
    g.fillStyle = "#0b0e14";
    g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,255,255,0.18)";
    g.beginPath(); g.arc(x - 1, y - 1, 1.6, 0, Math.PI * 2); g.fill();
  }
  return finish(THREE, c, renderer);
}

/** Server front: drive bays, vent slots and a status strip. */
export function rackFront(THREE: typeof ThreeNS, renderer: ThreeNS.WebGLRenderer) {
  const W = 512, H = 256;
  const [c, g] = canvas(W, H);
  g.fillStyle = "#151a24";
  g.fillRect(0, 0, W, H);
  // Drive bays.
  for (let i = 0; i < 6; i++) {
    const x = 18 + i * 52;
    g.fillStyle = "#0c1018";
    g.fillRect(x, 26, 44, 120);
    g.fillStyle = "#222a39";
    g.fillRect(x + 4, 30, 36, 112);
    for (let y = 40; y < 132; y += 8) { g.fillStyle = "#0e131c"; g.fillRect(x + 8, y, 28, 3); }
    g.fillStyle = i % 3 === 0 ? "#3ddc97" : "#2f6bff";
    g.fillRect(x + 8, 134, 6, 4);
  }
  // Vent slots.
  for (let y = 168; y < 236; y += 10) for (let x = 18; x < 330; x += 16) {
    g.fillStyle = "#07090e";
    g.fillRect(x, y, 11, 4);
  }
  // Control panel.
  g.fillStyle = "#0c1018";
  g.fillRect(350, 26, 144, 210);
  g.fillStyle = "#2f6bff";
  g.fillRect(360, 40, 124, 3);
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.font = "600 22px ui-monospace, monospace";
  g.fillText("envdb", 362, 78);
  g.fillStyle = "rgba(160,175,200,0.7)";
  g.font = "14px ui-monospace, monospace";
  ["mcp · stdio", "read-only", "rows ≤ 500"].forEach((t, i) => g.fillText(t, 362, 108 + i * 24));
  return finish(THREE, c, renderer);
}

/** Bands for the database disks: brushed metal with ticks. */
export function diskBand(THREE: typeof ThreeNS, renderer: ThreeNS.WebGLRenderer) {
  const W = 1024, H = 128;
  const [c, g] = canvas(W, H);
  const r = rng(3);
  g.fillStyle = "#1b2030";
  g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = `rgba(255,255,255,${r() * 0.05})`;
    g.fillRect(r() * W, r() * H, 1 + r() * 30, 1);
  }
  for (let x = 0; x < W; x += 32) {
    g.fillStyle = "rgba(0,0,0,0.5)";
    g.fillRect(x, H - 18, 2, 10);
  }
  g.fillStyle = "rgba(255,255,255,0.08)";
  g.fillRect(0, 6, W, 2);
  return finish(THREE, c, renderer);
}

/** Blueprint ground: minor and major grid lines, faded at the edges via alpha. */
export function blueprint(THREE: typeof ThreeNS, renderer: ThreeNS.WebGLRenderer) {
  const S = 1024;
  const [c, g] = canvas(S);
  g.clearRect(0, 0, S, S);
  const cell = S / 32;
  for (let i = 0; i <= 32; i++) {
    const major = i % 4 === 0;
    g.strokeStyle = major ? "rgba(47,107,255,0.55)" : "rgba(47,107,255,0.16)";
    g.lineWidth = major ? 2 : 1;
    g.beginPath(); g.moveTo(i * cell, 0); g.lineTo(i * cell, S); g.stroke();
    g.beginPath(); g.moveTo(0, i * cell); g.lineTo(S, i * cell); g.stroke();
  }
  // Footprint of the building with dimension ticks, drawn like a plan.
  g.strokeStyle = "rgba(120,160,255,0.9)";
  g.setLineDash([10, 6]);
  g.lineWidth = 2;
  g.strokeRect(S / 2 - 7.4 * cell, S / 2 - 3.6 * cell, 14.8 * cell, 7.2 * cell);
  g.setLineDash([]);
  g.fillStyle = "rgba(150,180,255,0.7)";
  g.font = "9px ui-monospace, monospace";
  g.fillText("ENVDB · PLAN 00", S / 2 - 7.2 * cell, S / 2 + 4.2 * cell);
  g.fillText("7.20", S / 2 - 0.3 * cell, S / 2 - 3.85 * cell);
  // Radial fade so the plane has no hard edge.
  g.globalCompositeOperation = "destination-in";
  const fade = g.createRadialGradient(S / 2, S / 2, S * 0.12, S / 2, S / 2, S * 0.5);
  fade.addColorStop(0, "rgba(0,0,0,1)");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = fade;
  g.fillRect(0, 0, S, S);
  const tex = finish(THREE, c, renderer);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/** Frosted glass floor with an engraved grid. */
export function glassFloor(THREE: typeof ThreeNS, renderer: ThreeNS.WebGLRenderer) {
  const W = 512, H = 256;
  const [c, g] = canvas(W, H);
  g.fillStyle = "rgba(40,60,110,0.55)";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = "rgba(140,170,255,0.35)";
  g.lineWidth = 1;
  for (let x = 0; x <= W; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
  for (let y = 0; y <= H; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = "rgba(160,190,255,0.8)";
  g.lineWidth = 6;
  g.strokeRect(3, 3, W - 6, H - 6);
  const tex = finish(THREE, c, renderer);
  tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

/** A small engraved nameplate with glowing text. */
export function nameplate(THREE: typeof ThreeNS, renderer: ThreeNS.WebGLRenderer, text: string, accent: string) {
  const W = 256, H = 64;
  const [c, g] = canvas(W, H);
  g.fillStyle = "#0a0d14";
  g.fillRect(0, 0, W, H);
  g.strokeStyle = accent;
  g.lineWidth = 3;
  g.strokeRect(2, 2, W - 4, H - 4);
  g.fillStyle = accent;
  g.fillRect(12, 22, 8, 20);
  g.fillStyle = "#e8ecf6";
  g.font = "700 30px ui-monospace, monospace";
  g.textBaseline = "middle";
  g.fillText(text, 32, H / 2 + 1);
  return finish(THREE, c, renderer);
}
