"use client";

import { useEffect, useRef } from "react";
import type * as ThreeNS from "three";
import { useLanguage } from "./LanguageProvider";

type V3 = [number, number, number];

// A sculpted 3D Tux after Larry Ewing's original: sitting, pear-shaped body,
// white belly up to the chin, two-part beak, flippers resting on big feet.
// Built from a handful of smooth primitives, so it costs ~30 draw calls and
// no downloaded model. Three.js loads lazily so the hero text paints first.
function buildTux(THREE: typeof ThreeNS) {
  const geos: ThreeNS.BufferGeometry[] = [];
  const keep = <T extends ThreeNS.BufferGeometry>(g: T) => { geos.push(g); return g; };

  const black = new THREE.MeshPhysicalMaterial({ color: 0x0d0f14, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.18, sheen: 0.4, sheenColor: new THREE.Color(0x294172) });
  const bodyMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.34, clearcoat: 0.9, clearcoatRoughness: 0.22, sheen: 0.3, sheenColor: new THREE.Color(0x294172) });
  const yellow = new THREE.MeshPhysicalMaterial({ color: 0xffa800, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3 });
  const yellowDark = new THREE.MeshPhysicalMaterial({ color: 0xd87400, roughness: 0.45, clearcoat: 0.3 });
  const eyeWhite = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.15, clearcoat: 1 });
  const pupilMat = new THREE.MeshPhysicalMaterial({ color: 0x050507, roughness: 0.05, clearcoat: 1 });
  const glint = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const mats = [black, bodyMat, yellow, yellowDark, eyeWhite, pupilMat, glint];

  const sphere = keep(new THREE.SphereGeometry(1, 48, 32));
  const smallSphere = keep(new THREE.SphereGeometry(1, 20, 14));
  const blob = (mat: ThreeNS.Material, s: V3, p: V3, r: V3 = [0, 0, 0], geo = sphere) => {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(...s);
    m.position.set(...p);
    m.rotation.set(...r);
    return m;
  };

  const tux = new THREE.Group();

  // Body and head in one smooth pear-shaped profile (lathe), slightly flattened
  // front to back. No neck: the big head flows straight into the body. The
  // profile is resampled along a spline so the belly edge painted below is smooth.
  const outline = new THREE.SplineCurve([
    [0, -1.42], [0.62, -1.4], [0.98, -1.28], [1.16, -1.02], [1.22, -0.66], [1.18, -0.3],
    [1.06, 0.05], [0.93, 0.38], [0.84, 0.7], [0.8, 1.0], [0.79, 1.25], [0.73, 1.5],
    [0.61, 1.7], [0.41, 1.84], [0.17, 1.9], [0, 1.91],
  ].map(([x, y]) => new THREE.Vector2(x, y)));
  const bodyGeo = keep(new THREE.LatheGeometry(outline.getSpacedPoints(180), 160));

  // Paint the white belly straight onto the body with vertex colours: one
  // seamless surface, soft edge, no overlapping shells.
  const pos = bodyGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const ink = new THREE.Color(0x0d0f14), snow = new THREE.Color(0xeef0f4), c = new THREE.Color();
  const smooth = (e0: number, e1: number, x: number) => { const k = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return k * k * (3 - 2 * k); };
  for (let v = 0; v < pos.count; v++) {
    const x = pos.getX(v), y = pos.getY(v), z = pos.getZ(v);
    const r = Math.hypot(x, z) || 1;
    // Egg-shaped patch: wide and round low down, narrowing up to the chin.
    const halfWidth = 0.93 * Math.sqrt(Math.max(0, 1 - ((y + 0.38) / 1.3) ** 2)) * (y > 0.2 ? 1 - (y - 0.2) * 0.45 : 1);
    const inside = 1 - smooth(halfWidth - 0.07, halfWidth + 0.06, Math.abs(x));
    const front = smooth(0.05, 0.3, z / r);
    const k = inside * front * (y < 1.0 ? 1 : 0) * smooth(-1.5, -1.36, y);
    c.copy(ink).lerp(snow, k);
    colors[v * 3] = c.r; colors[v * 3 + 1] = c.g; colors[v * 3 + 2] = c.b;
  }
  bodyGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.scale.set(1, 1, 0.86);
  tux.add(body);

  // Face: big white eyes, pupils glancing to one side, small glints and a thin lid line.
  for (const side of [-1, 1]) {
    tux.add(blob(eyeWhite, [0.2, 0.28, 0.1], [side * 0.22, 1.36, 0.6], [0, side * 0.3, 0]));
    tux.add(blob(pupilMat, [0.1, 0.15, 0.05], [side * 0.22 + 0.06, 1.33, 0.675], [0, side * 0.3, 0], smallSphere));
    tux.add(blob(glint, [0.026, 0.034, 0.015], [side * 0.22 + 0.09, 1.39, 0.72], [0, 0, 0], smallSphere));
    tux.add(blob(black, [0.21, 0.045, 0.07], [side * 0.22, 1.62, 0.6], [0.25, side * 0.3, side * -0.12], smallSphere));
  }

  // Two-part beak: a wide upper mandible with a rounded tip, over a darker lower one.
  tux.add(blob(yellow, [0.42, 0.13, 0.32], [0, 1.1, 0.66], [0.12, 0, 0]));
  tux.add(blob(yellow, [0.22, 0.09, 0.2], [0, 1.16, 0.8], [0.3, 0, 0], smallSphere));
  tux.add(blob(yellowDark, [0.33, 0.08, 0.25], [0, 0.99, 0.63], [-0.1, 0, 0]));

  // Flippers hang down the sides and rest near the feet; the right one curls in.
  tux.add(blob(black, [0.27, 0.98, 0.42], [-1.07, -0.45, 0.24], [-0.2, 0.2, -0.26]));
  tux.add(blob(black, [0.27, 0.98, 0.42], [1.07, -0.45, 0.24], [-0.2, -0.2, 0.26]));
  tux.add(blob(black, [0.25, 0.3, 0.3], [0.98, -1.14, 0.55], [0.4, 0, 0.5]));

  // Big flat feet, splayed outwards, each with three rounded toes.
  for (const side of [-1, 1]) {
    const foot = new THREE.Group();
    foot.add(blob(yellow, [0.62, 0.17, 0.48], [0, 0, 0]));
    foot.add(blob(yellowDark, [0.58, 0.09, 0.44], [0, -0.08, 0]));
    [-0.34, 0, 0.34].forEach((x, k) => {
      foot.add(blob(yellow, [0.2, 0.14, 0.32], [x, 0.02, 0.36 + (k === 1 ? 0.07 : 0)], [0, x * -0.6, 0], smallSphere));
    });
    foot.position.set(side * 0.8, -1.4, 0.72);
    foot.rotation.y = side * 0.45;
    tux.add(foot);
  }

  return { tux, geos, mats };
}

// "Tux" by Andy Cuccaro (sketchfab.com/andycuccaro), CC BY 4.0. Compressed
// with meshopt so it stays small; the procedural Tux above is the fallback.
const MODEL_URL = "/models/tux.glb";

async function loadTux(THREE: typeof ThreeNS) {
  const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
    import("three/examples/jsm/loaders/GLTFLoader.js"),
    import("three/examples/jsm/libs/meshopt_decoder.module.js"),
  ]);
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const gltf = await loader.loadAsync(MODEL_URL);

  // Our own materials so the colours match Larry Ewing's Tux and the hero lighting.
  const black = new THREE.MeshPhysicalMaterial({ color: 0x0d0f14, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.2, sheen: 0.4, sheenColor: new THREE.Color(0x294172) });
  const white = new THREE.MeshPhysicalMaterial({ color: 0xeef0f4, roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.35, sheen: 0.3, sheenColor: new THREE.Color(0xffffff) });
  const yellow = new THREE.MeshPhysicalMaterial({ color: 0xffb300, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.3 });
  const mats: ThreeNS.Material[] = [black, white, yellow];
  const geos: ThreeNS.BufferGeometry[] = [];
  const hsl = { h: 0, s: 0, l: 0 };
  const pick = (m: ThreeNS.Material) => {
    // The model names its materials black / white / orange; fall back to the colour.
    if (/orange|yellow/i.test(m.name)) return yellow;
    if (/white/i.test(m.name)) return white;
    if (/black/i.test(m.name)) return black;
    const color = (m as ThreeNS.MeshStandardMaterial).color;
    if (!color) return black;
    color.getHSL(hsl);
    if (hsl.s > 0.35 && hsl.h < 0.2 && hsl.l > 0.2) return yellow;
    return hsl.l > 0.45 ? white : black;
  };

  const model = gltf.scene;
  model.traverse((o) => {
    const mesh = o as ThreeNS.Mesh;
    if (!mesh.isMesh) return;
    geos.push(mesh.geometry);
    const old = mesh.material as ThreeNS.Material;
    mesh.material = pick(old);
    old.dispose();
  });

  // Fit it to the hero frame: 3.55 units tall, feet resting on the shadow at y = -1.5.
  const box = new THREE.Box3().setFromObject(model);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const k = 3.55 / size.y;
  model.scale.setScalar(k);
  model.position.set(-center.x * k, -box.min.y * k - 1.5, -center.z * k);

  const tux = new THREE.Group();
  tux.add(model);
  return { tux, geos, mats };
}

export type TuxAccessory = "hardhat" | "shield" | "briefcase" | "envelope";

// Props for the scroll guide: a miner's hard hat with a lamp, a shield with a
// padlock, a leather briefcase and a sealed letter. Built from primitives and
// parented to Tux so they turn with him; each one has its own small idle motion.
type RoundedBoxCtor = new (w: number, h: number, d: number, segments?: number, radius?: number) => ThreeNS.BufferGeometry;

function buildAccessories(THREE: typeof ThreeNS, RoundedBox: RoundedBoxCtor) {
  const geos: ThreeNS.BufferGeometry[] = [];
  const keep = <T extends ThreeNS.BufferGeometry>(g: T) => { geos.push(g); return g; };
  const physical = (o: ThreeNS.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(o);
  const amber = physical({ color: 0xffb224, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.15 });
  const brass = physical({ color: 0xe0a93a, roughness: 0.22, metalness: 0.9 });
  const steel = physical({ color: 0x9aa6b8, roughness: 0.25, metalness: 0.85 });
  const blue = physical({ color: 0x51a2da, roughness: 0.22, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.1 });
  const navy = physical({ color: 0x14263d, roughness: 0.35, metalness: 0.3, clearcoat: 0.8 });
  const rubber = physical({ color: 0x1a1d24, roughness: 0.7 });
  const leather = physical({ color: 0x6b4127, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.5, sheenColor: new THREE.Color(0xc08a5a) });
  const leatherDark = physical({ color: 0x3e2414, roughness: 0.6, clearcoat: 0.2 });
  const paper = physical({ color: 0xf3f1ea, roughness: 0.75, sheen: 0.4, sheenColor: new THREE.Color(0xffffff) });
  const fold = physical({ color: 0xd9d4c6, roughness: 0.8 });
  const wax = physical({ color: 0xc8473d, roughness: 0.35, clearcoat: 0.9 });
  const lens = new THREE.MeshStandardMaterial({ color: 0xfff6d8, emissive: 0xfff0c0, emissiveIntensity: 2.2 });
  const mats = [amber, brass, steel, blue, navy, rubber, leather, leatherDark, paper, fold, wax, lens];
  const mesh = (geo: ThreeNS.BufferGeometry, mat: ThreeNS.Material, p: [number, number, number] = [0, 0, 0], r: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) => {
    const m = new THREE.Mesh(keep(geo), mat);
    m.position.set(...p); m.rotation.set(...r); m.scale.set(...s);
    return m;
  };
  const groups = {} as Record<TuxAccessory, ThreeNS.Group>;

  // Hard hat: ribbed dome, rolled brim with a front peak, inner band and a lamp.
  const hat = new THREE.Group();
  hat.add(mesh(new THREE.SphereGeometry(0.74, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), amber, [0, 0, 0], [0, 0, 0], [1, 0.82, 1.02]));
  for (const x of [-0.17, 0.17]) hat.add(mesh(new THREE.TorusGeometry(0.73, 0.045, 10, 48, Math.PI), amber, [x, 0, 0], [0, Math.PI / 2, 0], [1, 0.84, 1.03]));
  hat.add(mesh(new THREE.TorusGeometry(0.86, 0.045, 10, 64), amber, [0, 0.02, 0.05], [Math.PI / 2, 0, 0], [1, 1.04, 1]));
  hat.add(mesh(new THREE.CylinderGeometry(0.86, 0.88, 0.04, 64), amber, [0, 0.01, 0.05]));
  hat.add(mesh(new THREE.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), amber, [0, 0.02, 0.62], [0, 0, 0], [0.5, 0.06, 0.34]));
  hat.add(mesh(new THREE.CylinderGeometry(0.745, 0.745, 0.1, 48, 1, true), rubber, [0, 0.03, 0]));
  const lamp = new THREE.Group();
  lamp.add(mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.12, 28), rubber, [0, 0, 0], [Math.PI / 2, 0, 0]));
  lamp.add(mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 28), steel, [0, 0, 0.065]));
  lamp.add(mesh(new THREE.CircleGeometry(0.105, 28), lens, [0, 0, 0.062]));
  lamp.position.set(0, 0.36, 0.66);
  lamp.rotation.x = -0.35;
  hat.add(lamp);
  hat.position.set(0, 1.62, -0.04);
  hat.rotation.x = -0.1;
  hat.scale.setScalar(0.9);
  hat.userData.size = 0.9;
  hat.userData.tick = (t: number) => { lens.emissiveIntensity = 2 + Math.sin(t * 3) * 0.6; };
  groups.hardhat = hat;

  // Shield: metal body with a bevelled rim, a dark inset and a brass padlock.
  const shieldPath = (k: number) => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.46 * k);
    s.quadraticCurveTo(0.22 * k, 0.38 * k, 0.38 * k, 0.42 * k);
    s.quadraticCurveTo(0.42 * k, -0.08 * k, 0, -0.5 * k);
    s.quadraticCurveTo(-0.42 * k, -0.08 * k, -0.38 * k, 0.42 * k);
    s.quadraticCurveTo(-0.22 * k, 0.38 * k, 0, 0.46 * k);
    return s;
  };
  const shield = new THREE.Group();
  shield.add(mesh(new THREE.ExtrudeGeometry(shieldPath(1), { depth: 0.08, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.035, bevelSegments: 4, curveSegments: 32 }), blue));
  shield.add(mesh(new THREE.ExtrudeGeometry(shieldPath(0.8), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.012, bevelSegments: 2, curveSegments: 32 }), navy, [0, -0.01, 0.11]));
  const lock = new THREE.Group();
  lock.add(mesh(new RoundedBox(0.24, 0.19, 0.06, 3, 0.03), brass, [0, -0.06, 0]));
  lock.add(mesh(new THREE.TorusGeometry(0.075, 0.022, 10, 24, Math.PI), steel, [0, 0.035, 0]));
  lock.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16), navy, [0, -0.04, 0.032], [Math.PI / 2, 0, 0]));
  lock.add(mesh(new THREE.BoxGeometry(0.016, 0.05, 0.02), navy, [0, -0.075, 0.032]));
  lock.position.set(0, 0.02, 0.17);
  shield.add(lock);
  shield.position.set(1.1, -0.3, 0.78);
  shield.rotation.set(0, -0.35, -0.08);
  shield.scale.setScalar(1.15);
  shield.userData.size = 1.15;
  shield.userData.tick = (t: number) => { shield.rotation.z = -0.08 + Math.sin(t * 1.6) * 0.04; };
  groups.shield = shield;

  // Briefcase: rounded leather body, lid seam, straps, brass latches, a handle and two stickers.
  const bag = new THREE.Group();
  bag.add(mesh(new RoundedBox(0.92, 0.64, 0.3, 4, 0.06), leather));
  bag.add(mesh(new RoundedBox(0.93, 0.025, 0.31, 2, 0.01), leatherDark, [0, 0.13, 0]));
  for (const x of [-0.26, 0.26]) {
    bag.add(mesh(new THREE.BoxGeometry(0.07, 0.5, 0.012), leatherDark, [x, -0.06, 0.155]));
    bag.add(mesh(new RoundedBox(0.1, 0.07, 0.03, 2, 0.012), brass, [x, 0.13, 0.165]));
    bag.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.06, 12), brass, [x * 0.45, 0.335, 0]));
  }
  bag.add(mesh(new THREE.TorusGeometry(0.13, 0.035, 12, 28, Math.PI), leatherDark, [0, 0.35, 0]));
  bag.add(mesh(new THREE.CircleGeometry(0.07, 24), blue, [0.02, -0.14, 0.152]));
  bag.add(mesh(new THREE.CircleGeometry(0.045, 24), amber, [-0.1, -0.2, 0.152]));
  bag.position.set(-1.2, -1.12, 1.0);
  bag.rotation.y = 0.35;
  groups.briefcase = bag;

  // Letter: paper envelope with folds, a stamp and a wax seal, held up in front.
  const letter = new THREE.Group();
  letter.add(mesh(new RoundedBox(0.86, 0.56, 0.035, 2, 0.014), paper));
  const flap = new THREE.Shape();
  flap.moveTo(-0.42, 0.27); flap.lineTo(0.42, 0.27); flap.lineTo(0, -0.03); flap.closePath();
  letter.add(mesh(new THREE.ShapeGeometry(flap), fold, [0, 0, 0.019]));
  for (const side of [-1, 1]) letter.add(mesh(new THREE.BoxGeometry(0.5, 0.008, 0.004), fold, [side * 0.21, -0.12, 0.02], [0, 0, side * 0.56]));
  letter.add(mesh(new THREE.BoxGeometry(0.15, 0.18, 0.006), blue, [0.32, 0.17, -0.02]));
  letter.add(mesh(new THREE.BoxGeometry(0.11, 0.14, 0.004), paper, [0.32, 0.17, -0.025]));
  letter.add(mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.025, 28), wax, [0, -0.03, 0.03], [Math.PI / 2, 0, 0]));
  letter.add(mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 28), wax, [0, -0.03, 0.035]));
  letter.position.set(0.95, -0.28, 0.98);
  letter.rotation.set(-0.1, -0.3, -0.22);
  letter.userData.tick = (t: number) => { letter.rotation.z = -0.22 + Math.sin(t * 2.2) * 0.06; letter.position.y = -0.28 + Math.sin(t * 2.2 + 1) * 0.025; };
  groups.envelope = letter;

  for (const g of Object.values(groups)) { g.userData.size ??= 1; g.userData.v = 0; g.userData.s = 0; g.scale.setScalar(0.001); g.visible = false; }
  return { groups, geos, mats };
}

export default function Tux3D({ accessory = null }: { accessory?: TuxAccessory | null }) {
  const { t } = useLanguage();
  const stageRef = useRef<HTMLDivElement>(null);
  const accessoryRef = useRef<TuxAccessory | null>(accessory);
  useEffect(() => { accessoryRef.current = accessory; }, [accessory]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE: typeof ThreeNS = await import("three");
      const [{ RoomEnvironment }, { RoundedBoxGeometry }] = await Promise.all([
        import("three/examples/jsm/environments/RoomEnvironment.js"),
        import("three/examples/jsm/geometries/RoundedBoxGeometry.js"),
      ]);
      if (disposed) return;

      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.toneMapping = THREE.NeutralToneMapping;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.domElement.className = "absolute inset-0 h-full w-full opacity-0 transition-opacity duration-700";
      renderer.domElement.setAttribute("aria-hidden", "true");
      stage.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTexture;
      scene.environmentIntensity = 0.55;

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      camera.position.set(0, 0.35, 9.4);
      camera.lookAt(0, 0.2, 0);

      scene.add(new THREE.HemisphereLight(0xc9d8ff, 0x0a0d18, 0.6));
      const key = new THREE.DirectionalLight(0xffffff, 2.4);
      key.position.set(-3, 5, 6);
      scene.add(key);
      const fill = new THREE.DirectionalLight(0xffe2b8, 0.6);
      fill.position.set(4, 1, 3);
      scene.add(fill);
      const rim = new THREE.PointLight(0x51a2da, 40, 12);
      rim.position.set(2.5, 2.5, -2.5);
      scene.add(rim);

      const { tux, geos, mats } = await loadTux(THREE).catch(() => buildTux(THREE));
      if (disposed) { geos.forEach((g) => g.dispose()); mats.forEach((m) => m.dispose()); envTexture.dispose(); pmrem.dispose(); renderer.dispose(); renderer.domElement.remove(); return; }
      tux.position.y = 0.05;
      scene.add(tux);
      const props = buildAccessories(THREE, RoundedBoxGeometry);
      for (const g of Object.values(props.groups)) tux.add(g);

      // Soft contact shadow under the feet.
      const shadowCanvas = document.createElement("canvas");
      shadowCanvas.width = shadowCanvas.height = 128;
      const sctx = shadowCanvas.getContext("2d")!;
      const grad = sctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, "rgba(0,0,0,0.7)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      sctx.fillStyle = grad;
      sctx.fillRect(0, 0, 128, 128);
      const shadowTex = new THREE.CanvasTexture(shadowCanvas);
      const shadowGeo = new THREE.PlaneGeometry(3.6, 1.6);
      const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(0, -1.5, 0.3);
      scene.add(shadow);

      let targetYaw = 0, targetPitch = 0, lastMove = -10, frame = 0, visible = true;
      const resize = () => {
        const { width, height } = stage.getBoundingClientRect();
        if (!width || !height) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        if (still) renderer.render(scene, camera);
      };
      const ro = new ResizeObserver(resize);
      ro.observe(stage);
      resize();

      // Tux watches the pointer anywhere on the page, not only over his window:
      // he turns toward it, and goes back to idling a few seconds after it stops.
      const clock = new THREE.Clock();
      const onMove = (e: PointerEvent) => {
        if (e.pointerType === "touch") return;
        const r = stage.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
        const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
        lastMove = clock.getElapsedTime();
        targetYaw = Math.max(-0.9, Math.min(0.9, dx * 2.2));
        targetPitch = Math.max(-0.3, Math.min(0.35, dy * 0.8));
      };

      const loop = () => {
        const time = clock.getElapsedTime();
        if (time - lastMove > 3) { targetYaw = Math.sin(time * 0.45) * 0.4; targetPitch = 0; }
        for (const [name, g] of Object.entries(props.groups)) {
          // Springy pop: a little overshoot when a prop appears.
          const on = accessoryRef.current === name;
          const u = g.userData;
          u.v = (u.v + ((on ? 1 : 0) - u.s) * 0.12) * 0.78;
          u.s = Math.max(0, u.s + u.v);
          g.scale.setScalar(Math.max(0.001, u.s * u.size));
          g.visible = u.s > 0.01;
          if (g.visible) u.tick?.(time);
        }
        tux.rotation.y += (targetYaw - tux.rotation.y) * 0.06;
        tux.rotation.x += (targetPitch - tux.rotation.x) * 0.06;
        // A gentle breathing motion: the body swells a little, the feet stay put.
        const breath = 1 + Math.sin(time * 1.8) * 0.012;
        tux.scale.set(breath, 1 / breath, breath);
        renderer.render(scene, camera);
        if (visible) frame = requestAnimationFrame(loop);
      };

      // The model may take a moment to arrive: fade it in once it is drawn.
      requestAnimationFrame(() => renderer.domElement.classList.remove("opacity-0"));

      let io: IntersectionObserver | null = null;
      if (still) {
        tux.rotation.y = -0.25;
        renderer.render(scene, camera);
      } else {
        window.addEventListener("pointermove", onMove, { passive: true });
        io = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          cancelAnimationFrame(frame);
          if (visible) frame = requestAnimationFrame(loop);
        });
        io.observe(stage);
      }

      cleanup = () => {
        cancelAnimationFrame(frame);
        io?.disconnect();
        ro.disconnect();
        window.removeEventListener("pointermove", onMove);
        [...geos, ...props.geos].forEach((g) => g.dispose());
        [...mats, ...props.mats].forEach((m) => m.dispose());
        shadowGeo.dispose();
        shadowMat.dispose();
        shadowTex.dispose();
        envTexture.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      role="img"
      aria-label={t("Tux, the Linux penguin, in 3D", "Tux, el pingüino de Linux, en 3D")}
      className="relative size-full"
    >
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(circle,rgb(81_162_218/0.14)_0%,transparent_62%)]" />
    </div>
  );
}
