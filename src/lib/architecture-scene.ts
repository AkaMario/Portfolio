import type * as ThreeNS from "three";
import type { RoundedBoxGeometry as RoundedBoxType } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { RoomEnvironment as RoomEnvironmentType } from "three/examples/jsm/environments/RoomEnvironment.js";
import { blueprint, diskBand, glassFloor, metalPanel, nameplate, rackFront } from "./procedural-textures";

// The envdb architecture as a building that goes up floor by floor while the
// visitor scrolls. Everything is driven by one number, `p` (0 → 1).

export type NodeId = "pg" | "my" | "sq" | "env" | "guard" | "mcp" | "ext" | "agent";
type Vec3 = [number, number, number];

export const NODES: { id: NodeId; title: [string, string]; sub: string; plate: string; pos: Vec3; at: [number, number] }[] = [
  { id: "pg", title: ["PostgreSQL", "PostgreSQL"], sub: "psycopg", plate: "PG", pos: [-2.4, 0, 0], at: [0.05, 0.15] },
  { id: "my", title: ["MySQL / MariaDB", "MySQL / MariaDB"], sub: "mysql-connector", plate: "MYSQL", pos: [0, 0, 0], at: [0.09, 0.19] },
  { id: "sq", title: ["SQLite", "SQLite"], sub: "*.db · *.sqlite", plate: "SQLITE", pos: [2.4, 0, 0], at: [0.13, 0.23] },
  { id: "env", title: [".env detector", "Detector de .env"], sub: "DATABASE_URL · PG* · DB_*", plate: ".ENV", pos: [-1.6, 1.8, 0], at: [0.26, 0.35] },
  { id: "guard", title: ["Read-only guard", "Guardia de solo lectura"], sub: "SELECT · EXPLAIN · SHOW", plate: "R/O", pos: [1.6, 1.8, 0], at: [0.4, 0.48] },
  { id: "mcp", title: ["envdb MCP server", "Servidor MCP envdb"], sub: "Python · stdio", plate: "MCP", pos: [0, 3.55, 0], at: [0.55, 0.64] },
  { id: "ext", title: ["Zed extension", "Extensión de Zed"], sub: "Rust → WASM", plate: "ZED", pos: [-1.7, 5.0, 0], at: [0.7, 0.77] },
  { id: "agent", title: ["AI agent", "Agente de IA"], sub: "Zed · Claude Code · Cursor", plate: "AGENT", pos: [1.7, 5.0, 0], at: [0.74, 0.81] },
];

const PIPES: [NodeId, NodeId, [number, number]][] = [
  ["env", "pg", [0.32, 0.4]], ["env", "sq", [0.34, 0.42]],
  ["guard", "pg", [0.46, 0.54]], ["guard", "my", [0.47, 0.55]], ["guard", "sq", [0.48, 0.56]],
  ["mcp", "env", [0.62, 0.69]], ["mcp", "guard", [0.63, 0.7]],
  ["ext", "mcp", [0.78, 0.85]], ["agent", "mcp", [0.79, 0.86]],
];

const FLOORS: { y: number; from: number; at: [number, number] }[] = [
  { y: 1.55, from: 0, at: [0.22, 0.28] },
  { y: 3.15, from: 1.55, at: [0.5, 0.56] },
  { y: 4.75, from: 3.15, at: [0.66, 0.71] },
];

const LABEL_LIFT: Partial<Record<NodeId, number>> = { agent: 1.5, guard: 0.75, ext: 0.6, mcp: 0.12 };
const ACCENT: Record<NodeId, number> = { pg: 0x4f8cff, my: 0xf29111, sq: 0x44c2e0, env: 0x9fb4ff, guard: 0x3ddc97, mcp: 0x2f6bff, ext: 0xdea584, agent: 0x3ddc97 };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// Where the top of the construction is (world y) at each point of the scroll.
const BUILD_FRONT: [number, number][] = [
  [0, -0.3], [0.05, 0], [0.23, 1.0], [0.28, 1.55], [0.48, 2.1], [0.56, 3.15], [0.64, 4.0], [0.71, 4.75], [0.86, 5.5],
];
function piecewise(p: number, pts: [number, number][]) {
  if (p <= pts[0][0]) return pts[0][1];
  for (let k = 1; k < pts.length; k++) {
    if (p <= pts[k][0]) {
      const [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
      return y0 + ((p - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return pts[pts.length - 1][1];
}
const ease = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const windowed = (p: number, [a, b]: [number, number]) => clamp01((p - a) / (b - a));
const hex = (n: number) => `#${n.toString(16).padStart(6, "0")}`;

type Deps = {
  THREE: typeof ThreeNS;
  RoundedBoxGeometry: typeof RoundedBoxType;
  RoomEnvironment: typeof RoomEnvironmentType;
};

export function createArchitectureScene({ THREE, RoundedBoxGeometry, RoomEnvironment }: Deps, canvasClass: string) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  const maxDpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.5 : 1.75);
  renderer.setPixelRatio(maxDpr);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = canvasClass;
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07080b, 18, 38);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTexture;
  scene.environmentIntensity = 0.6;

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xbfd3ff, 0x07080b, 0.5));
  const sun = new THREE.DirectionalLight(0xffffff, 1.7);
  sun.position.set(5, 10, 6);
  scene.add(sun);
  const back = new THREE.DirectionalLight(0x2f6bff, 0.9);
  back.position.set(-6, 4, -6);
  scene.add(back);
  const coreLight = new THREE.PointLight(0x2f6bff, 0, 10);
  coreLight.position.set(0, 3.6, 1.6);
  scene.add(coreLight);

  // Everything created here is disposed on cleanup.
  const trash: { dispose: () => void }[] = [];
  const keep = <T extends { dispose: () => void }>(x: T) => { trash.push(x); return x; };

  const metalTex = keep(metalPanel(THREE, renderer));
  const rackTex = keep(rackFront(THREE, renderer));
  const diskTex = keep(diskBand(THREE, renderer));
  const groundTex = keep(blueprint(THREE, renderer));
  const glassTex = keep(glassFloor(THREE, renderer));

  const BLUE = 0x2f6bff;

  // Ground: blueprint plan with the building's footprint, plus a soft contact shadow.
  const ground = new THREE.Mesh(keep(new THREE.PlaneGeometry(26, 26)), keep(new THREE.MeshBasicMaterial({ map: groundTex, transparent: true, depthWrite: false })));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.3;
  scene.add(ground);

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const sg = shadowCanvas.getContext("2d")!;
  const sgr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
  sgr.addColorStop(0, "rgba(0,0,0,0.75)");
  sgr.addColorStop(1, "rgba(0,0,0,0)");
  sg.fillStyle = sgr;
  sg.fillRect(0, 0, 128, 128);
  const shadowMat = keep(new THREE.MeshBasicMaterial({ map: keep(new THREE.CanvasTexture(shadowCanvas)), transparent: true, depthWrite: false, opacity: 0 }));
  const contact = new THREE.Mesh(keep(new THREE.PlaneGeometry(10, 5.5)), shadowMat);
  contact.rotation.x = -Math.PI / 2;
  contact.position.y = -0.29;
  scene.add(contact);

  // Shared geometries.
  const ledGeo = keep(new THREE.BoxGeometry(0.07, 0.035, 0.02));
  const plateGeo = keep(new THREE.PlaneGeometry(0.8, 0.2));
  const metalMat = () => keep(new THREE.MeshStandardMaterial({ map: metalTex, bumpMap: metalTex, bumpScale: 0.6, metalness: 0.65, roughness: 0.42, transparent: true }));
  const edgeMat = () => keep(new THREE.LineBasicMaterial({ color: BLUE, transparent: true }));

  type Piece = {
    id: NodeId; group: ThreeNS.Group; solids: ThreeNS.Material[]; edges: ThreeNS.LineBasicMaterial[];
    at: [number, number]; base: number; leds?: ThreeNS.InstancedMesh; extra?: (k: number, time: number) => void;
  };
  const pieces: Piece[] = [];
  const nodeTop: Partial<Record<NodeId, number>> = {};
  const nodeBottom: Partial<Record<NodeId, number>> = {};

  // A row of status LEDs on a front face: one instanced mesh per piece.
  const ledColors = [new THREE.Color(0x3ddc97), new THREE.Color(0x2f6bff), new THREE.Color(0xffb547), new THREE.Color(0x10141c)];
  const ledRow = (count: number, origin: Vec3, solids: ThreeNS.Material[]) => {
    const mat = keep(new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, toneMapped: false }));
    const leds = new THREE.InstancedMesh(ledGeo, mat, count);
    const m = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      m.makeTranslation(origin[0] + i * 0.11, origin[1], origin[2]);
      leds.setMatrixAt(i, m);
      leds.setColorAt(i, ledColors[i % 2]);
    }
    solids.push(mat);
    return leds;
  };

  const addPlate = (group: ThreeNS.Group, text: string, accent: number, at: Vec3, solids: ThreeNS.Material[], ry = 0) => {
    const mat = keep(new THREE.MeshBasicMaterial({ map: keep(nameplate(THREE, renderer, text, hex(accent))), transparent: true, toneMapped: false }));
    const plate = new THREE.Mesh(plateGeo, mat);
    plate.position.set(...at);
    plate.rotation.y = ry;
    group.add(plate);
    solids.push(mat);
  };

  const block = (size: Vec3) => {
    const mat = metalMat();
    const mesh = new THREE.Mesh(keep(new RoundedBoxGeometry(size[0], size[1], size[2], 4, 0.1)), mat);
    const em = edgeMat();
    const edges = new THREE.LineSegments(keep(new THREE.EdgesGeometry(keep(new THREE.BoxGeometry(...size)))), em);
    return { mesh, edges, mat, em };
  };

  for (const n of NODES) {
    const group = new THREE.Group();
    group.position.set(...n.pos);
    const solids: ThreeNS.Material[] = [];
    const edges: ThreeNS.LineBasicMaterial[] = [];
    let extra: Piece["extra"];
    let leds: ThreeNS.InstancedMesh | undefined;
    const accent = ACCENT[n.id];

    if (n.id === "pg" || n.id === "my" || n.id === "sq") {
      // A database: three stacked platters with textured sides and glowing seams.
      const disk = keep(new THREE.CylinderGeometry(0.75, 0.75, 0.32, 64));
      const seam = keep(new THREE.CylinderGeometry(0.765, 0.765, 0.045, 64));
      const lid = keep(new THREE.TorusGeometry(0.5, 0.025, 8, 64));
      const seamMat = keep(new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 1.6, transparent: true }));
      const diskMat = keep(new THREE.MeshStandardMaterial({ map: diskTex, metalness: 0.7, roughness: 0.38, transparent: true }));
      for (let k = 0; k < 3; k++) {
        const d = new THREE.Mesh(disk, diskMat);
        d.position.y = k * 0.38;
        group.add(d);
        if (k < 2) {
          const s = new THREE.Mesh(seam, seamMat);
          s.position.y = k * 0.38 + 0.19;
          group.add(s);
        }
      }
      const top = new THREE.Mesh(lid, seamMat);
      top.rotation.x = Math.PI / 2;
      top.position.y = 0.93;
      group.add(top);
      solids.push(diskMat, seamMat);
      const ring = new THREE.LineSegments(keep(new THREE.EdgesGeometry(keep(new THREE.CylinderGeometry(0.75, 0.75, 1.1, 24, 1)))), edgeMat());
      ring.position.y = 0.38;
      edges.push(ring.material as ThreeNS.LineBasicMaterial);
      group.add(ring);
      addPlate(group, n.plate, accent, [0, 0.38, 0.77], solids);
      leds = ledRow(3, [-0.11, 0.06, 0.765], solids);
      group.add(leds);
      nodeTop[n.id] = n.pos[1] + 0.95;
      nodeBottom[n.id] = n.pos[1] - 0.16;
    } else if (n.id === "mcp") {
      // The core: a textured server with a rack front, side fans and a glowing heart.
      const size: Vec3 = [3.4, 0.8, 2];
      const shell = block(size);
      shell.mat.userData.max = 0.92;
      group.add(shell.mesh, shell.edges);
      solids.push(shell.mat);
      edges.push(shell.em);
      const frontMat = keep(new THREE.MeshStandardMaterial({ map: rackTex, emissiveMap: rackTex, emissive: 0xffffff, emissiveIntensity: 0.35, metalness: 0.5, roughness: 0.4, transparent: true }));
      const front = new THREE.Mesh(keep(new THREE.PlaneGeometry(3.1, 0.66)), frontMat);
      front.position.z = size[2] / 2 + 0.006;
      group.add(front);
      solids.push(frontMat);
      const heartMat = keep(new THREE.MeshStandardMaterial({ color: BLUE, emissive: BLUE, emissiveIntensity: 2.5, transparent: true }));
      const heart = new THREE.Mesh(keep(new RoundedBoxGeometry(2.6, 0.08, 1.6, 2, 0.03)), heartMat);
      heart.position.y = 0.43;
      group.add(heart);
      solids.push(heartMat);
      // Fans on both sides.
      const fanMat = keep(new THREE.MeshStandardMaterial({ color: 0x9aa3b5, metalness: 0.8, roughness: 0.3, transparent: true }));
      const bladeGeo = keep(new THREE.BoxGeometry(0.02, 0.5, 0.09));
      const hubGeo = keep(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 20));
      const fans: ThreeNS.Group[] = [];
      for (const side of [-1, 1]) {
        const fan = new THREE.Group();
        const hub = new THREE.Mesh(hubGeo, fanMat);
        hub.rotation.z = Math.PI / 2;
        fan.add(hub);
        for (let b = 0; b < 5; b++) {
          const blade = new THREE.Mesh(bladeGeo, fanMat);
          blade.rotation.x = (b / 5) * Math.PI * 2;
          blade.position.set(0, Math.cos((b / 5) * Math.PI * 2) * 0.13, Math.sin((b / 5) * Math.PI * 2) * 0.13);
          blade.rotation.y = 0.4;
          fan.add(blade);
        }
        fan.position.set(side * (size[0] / 2 + 0.02), 0, 0.35);
        group.add(fan);
        fans.push(fan);
      }
      solids.push(fanMat);
      leds = ledRow(8, [-1.45, -0.3, size[2] / 2 + 0.02], solids);
      group.add(leds);
      extra = (k, time) => {
        heartMat.emissiveIntensity = (0.75 + Math.sin(time * 3) * 0.3) * k;
        coreLight.intensity = 28 * k;
        fans.forEach((f) => { f.rotation.x = time * 9; });
      };
      nodeTop[n.id] = n.pos[1] + 0.48;
      nodeBottom[n.id] = n.pos[1] - 0.4;
    } else {
      const size: Vec3 = n.id === "env" || n.id === "guard" ? [2.8, 0.5, 1.7] : [2.5, 0.5, 1.5];
      const b = block(size);
      group.add(b.mesh, b.edges);
      solids.push(b.mat);
      edges.push(b.em);
      addPlate(group, n.plate, accent, [-size[0] / 2 + 0.55, 0, size[2] / 2 + 0.006], solids);
      leds = ledRow(5, [size[0] / 2 - 0.65, 0, size[2] / 2 + 0.02], solids);
      group.add(leds);

      if (n.id === "guard") {
        // A shield ring hovering over the guard, with a scanning beam.
        const ringMat = keep(new THREE.MeshStandardMaterial({ color: 0x3ddc97, emissive: 0x3ddc97, emissiveIntensity: 1.3, transparent: true }));
        const ring = new THREE.Mesh(keep(new THREE.TorusGeometry(0.42, 0.045, 16, 72)), ringMat);
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.48;
        const beamMat = keep(new THREE.MeshBasicMaterial({ color: 0x3ddc97, transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false }));
        const beam = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.38, 0.42, 0.5, 40, 1, true)), beamMat);
        beam.position.y = 0.48;
        group.add(ring, beam);
        solids.push(ringMat);
        extra = (k, time) => {
          ring.rotation.z = time * 0.8;
          ring.position.y = 0.48 + Math.sin(time * 2) * 0.05;
          beamMat.opacity = 0.18 * k * (0.6 + 0.4 * Math.sin(time * 4));
        };
      }
      if (n.id === "env") {
        // A small stack of "files" the detector reads.
        const fileMat = keep(new THREE.MeshStandardMaterial({ color: 0xc9d4ff, emissive: 0x6f8cff, emissiveIntensity: 0.35, roughness: 0.6, transparent: true }));
        const fileGeo = keep(new THREE.BoxGeometry(0.42, 0.02, 0.56));
        const files: ThreeNS.Mesh[] = [];
        for (let f = 0; f < 3; f++) {
          const file = new THREE.Mesh(fileGeo, fileMat);
          file.position.set(0.55, 0.27 + f * 0.04, 0);
          file.rotation.y = f * 0.12;
          group.add(file);
          files.push(file);
        }
        solids.push(fileMat);
        extra = (k, time) => { files[2].position.y = 0.35 + Math.max(0, Math.sin(time * 1.5)) * 0.18 * k; };
      }
      if (n.id === "agent") {
        const brainMat = keep(new THREE.MeshStandardMaterial({ color: 0x3ddc97, emissive: 0x3ddc97, emissiveIntensity: 1.2, flatShading: true, transparent: true }));
        const brain = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(0.36, 1)), brainMat);
        brain.position.y = 0.9;
        const orbitMat = keep(new THREE.MeshBasicMaterial({ color: 0x9fffd0, transparent: true }));
        const orbit = new THREE.Mesh(keep(new THREE.TorusGeometry(0.55, 0.012, 8, 96)), orbitMat);
        orbit.position.y = 0.9;
        const mast = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.03, 0.05, 0.45, 12)), b.mat);
        mast.position.y = 0.45;
        group.add(brain, orbit, mast);
        solids.push(brainMat, orbitMat);
        extra = (k, time) => {
          brain.rotation.y = time * 0.7;
          brain.rotation.x = time * 0.4;
          brain.position.y = 0.92 + Math.sin(time * 1.8) * 0.07;
          orbit.rotation.set(Math.PI / 2 + Math.sin(time) * 0.4, time * 1.2, 0);
        };
      }
      if (n.id === "ext") {
        const chipMat = keep(new THREE.MeshStandardMaterial({ color: 0xdea584, emissive: 0xdea584, emissiveIntensity: 0.55, metalness: 0.6, roughness: 0.3, transparent: true }));
        const chip = new THREE.Mesh(keep(new RoundedBoxGeometry(0.7, 0.14, 0.7, 2, 0.04)), chipMat);
        chip.position.set(0.3, 0.32, 0);
        const pinGeo = keep(new THREE.BoxGeometry(0.04, 0.04, 0.12));
        group.add(chip);
        for (let pin = 0; pin < 5; pin++) for (const side of [-1, 1]) {
          const pinMesh = new THREE.Mesh(pinGeo, b.mat);
          pinMesh.position.set(0.3 - 0.24 + pin * 0.12, 0.28, side * 0.41);
          group.add(pinMesh);
        }
        solids.push(chipMat);
      }
      nodeTop[n.id] = n.pos[1] + size[1] / 2;
      nodeBottom[n.id] = n.pos[1] - size[1] / 2;
    }
    scene.add(group);
    pieces.push({ id: n.id, group, solids, edges, at: n.at, base: n.pos[1], leds, extra });
  }

  // Structure: glass floors on steel beams, corner columns and cross bracing.
  const steelMat = keep(new THREE.MeshStandardMaterial({ map: metalTex, color: 0x8a96b3, metalness: 0.85, roughness: 0.35, transparent: true }));
  const beamX = keep(new THREE.BoxGeometry(7.3, 0.12, 0.12));
  const beamZ = keep(new THREE.BoxGeometry(0.12, 0.12, 3.4));
  const column = keep(new THREE.BoxGeometry(0.16, 1, 0.16));
  const braceGeo = keep(new THREE.BoxGeometry(0.05, 1, 0.05));
  const floors = FLOORS.map((f) => {
    const group = new THREE.Group();
    const plateMat = keep(new THREE.MeshPhysicalMaterial({ map: glassTex, color: 0xffffff, metalness: 0.1, roughness: 0.12, transparent: true, opacity: 0, depthWrite: false }));
    const plate = new THREE.Mesh(keep(new THREE.BoxGeometry(7.2, 0.05, 3.4)), plateMat);
    plate.position.y = f.y;
    const em = edgeMat();
    const outline = new THREE.LineSegments(keep(new THREE.EdgesGeometry(plate.geometry)), em);
    outline.position.y = f.y;
    group.add(plate, outline);
    const beams = new THREE.Group();
    for (const z of [-1.7, 1.7]) { const b = new THREE.Mesh(beamX, steelMat); b.position.set(0, f.y - 0.09, z); beams.add(b); }
    for (const x of [-3.6, -1.2, 1.2, 3.6]) { const b = new THREE.Mesh(beamZ, steelMat); b.position.set(x, f.y - 0.09, 0); beams.add(b); }
    group.add(beams);
    const columns: ThreeNS.Mesh[] = [];
    for (const x of [-3.6, 3.6]) for (const z of [-1.7, 1.7]) {
      const c = new THREE.Mesh(column, steelMat);
      c.position.set(x, f.from, z);
      columns.push(c);
      group.add(c);
    }
    // X bracing on the back face between the two back columns.
    const rise = f.y - f.from;
    const span = 7.2;
    const len = Math.hypot(span, rise);
    const angle = Math.atan2(rise, span);
    const braces: ThreeNS.Mesh[] = [];
    for (const dir of [-1, 1]) {
      const b = new THREE.Mesh(braceGeo, steelMat);
      b.scale.y = len;
      b.rotation.z = Math.PI / 2 - dir * angle;
      b.position.set(0, f.from + rise / 2, -1.7);
      braces.push(b);
      group.add(b);
    }
    scene.add(group);
    return { f, plateMat, em, columns, beams, braces };
  });

  // Cable bundle up the back corner: grows with the building.
  const cableColors = [0x2f6bff, 0x3ddc97, 0xffb547];
  const cables = cableColors.map((col, i) => {
    const pts: ThreeNS.Vector3[] = [];
    for (let k = 0; k <= 24; k++) {
      const y = -0.25 + (k / 24) * 5.4;
      pts.push(new THREE.Vector3(3.35 + i * 0.07 + Math.sin(k * 0.9 + i) * 0.015, y, -1.45 - i * 0.06));
    }
    const geo = keep(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.025, 6, false));
    const mesh = new THREE.Mesh(geo, keep(new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.35, roughness: 0.5 })));
    scene.add(mesh);
    return { geo, total: geo.index!.count };
  });

  // The construction scanner: a glowing plane that rides the top of the build.
  const scanMat = keep(new THREE.MeshBasicMaterial({ color: BLUE, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  const scanner = new THREE.Mesh(keep(new THREE.PlaneGeometry(7.8, 3.9)), scanMat);
  scanner.rotation.x = -Math.PI / 2;
  scene.add(scanner);
  const scanEdgeMat = keep(new THREE.LineBasicMaterial({ color: 0x9fc0ff, transparent: true, opacity: 0 }));
  const scanEdge = new THREE.LineSegments(keep(new THREE.EdgesGeometry(scanner.geometry)), scanEdgeMat);
  scanEdge.rotation.x = -Math.PI / 2;
  scene.add(scanEdge);

  // Pipes routed like building services, with flanges at both ends and data pulses.
  const nodePos = Object.fromEntries(NODES.map((n) => [n.id, new THREE.Vector3(...n.pos)])) as Record<NodeId, ThreeNS.Vector3>;
  const pipeMat = keep(new THREE.MeshStandardMaterial({ color: BLUE, emissive: BLUE, emissiveIntensity: 0.8, metalness: 0.5, roughness: 0.3 }));
  const flangeGeo = keep(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 20));
  const pulseGeo = keep(new THREE.SphereGeometry(0.1, 16, 12));
  const haloGeo = keep(new THREE.SphereGeometry(0.22, 16, 12));
  const downMat = keep(new THREE.MeshBasicMaterial({ color: 0xbcd2ff, transparent: true, toneMapped: false }));
  const upMat = keep(new THREE.MeshBasicMaterial({ color: 0x3ddc97, transparent: true, toneMapped: false }));
  const haloMat = keep(new THREE.MeshBasicMaterial({ color: 0x2f6bff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
  const RADIAL = 10;
  const pipes = PIPES.map(([from, to, at], idx) => {
    const a = nodePos[from], b = nodePos[to];
    const z = 0.35 - (idx % 3) * 0.35;
    const start = new THREE.Vector3(a.x * 0.85 + b.x * 0.15, nodeBottom[from]!, z);
    const end = new THREE.Vector3(b.x * 0.85 + a.x * 0.15, nodeTop[to]!, z);
    const midY = (start.y + end.y) / 2;
    const curve = new THREE.CatmullRomCurve3([
      start, new THREE.Vector3(start.x, midY + 0.15, z), new THREE.Vector3((start.x + end.x) / 2, midY, z),
      new THREE.Vector3(end.x, midY - 0.15, z), end,
    ], false, "catmullrom", 0.2);
    const geo = keep(new THREE.TubeGeometry(curve, 72, 0.05, RADIAL, false));
    const mesh = new THREE.Mesh(geo, pipeMat);
    scene.add(mesh);
    const flanges = [start, end].map((pt) => {
      const fl = new THREE.Mesh(flangeGeo, steelMat);
      fl.position.copy(pt);
      fl.visible = false;
      scene.add(fl);
      return fl;
    });
    const pulses = Array.from({ length: 3 }, (_, k) => {
      const m = new THREE.Mesh(pulseGeo, k % 2 ? upMat : downMat);
      const halo = new THREE.Mesh(haloGeo, haloMat);
      m.add(halo);
      m.visible = false;
      scene.add(m);
      return { m, offset: k / 3, up: k % 2 === 1 };
    });
    return { curve, geo, mesh, at, pulses, flanges, total: geo.index!.count };
  });

  const projected = new THREE.Vector3();
  let ledClock = -1;
  let ledSeed = 11;
  const nextRand = () => (ledSeed = (ledSeed * 16807) % 2147483647) / 2147483647;

  function resize(width: number, height: number) {
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    if (width > 900) camera.setViewOffset(width, height, width * 0.14, 0, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  function frameAt(p: number, time: number, pointerX: number, labels: Partial<Record<NodeId, HTMLElement | null>>, width: number, height: number) {
    const narrow = camera.aspect < 0.6 ? 1.85 : camera.aspect < 0.9 ? 1.55 : 1;
    const theta = -0.75 + p * 1.25 + pointerX * 0.15;
    const radius = (11.5 + p * 3.5) * narrow;
    const lookY = 0.6 + p * 2.3;
    camera.position.set(Math.sin(theta) * radius, lookY + 3.2 + p * 1.6, Math.cos(theta) * radius);
    camera.lookAt(0, lookY, 0);

    (ground.material as ThreeNS.MeshBasicMaterial).opacity = 0.35 + 0.65 * ease(p / 0.06);
    shadowMat.opacity = 0.8 * ease(p / 0.2);

    for (const piece of pieces) {
      const k = windowed(p, piece.at);
      const e = ease(k);
      piece.group.visible = k > 0;
      piece.group.position.y = piece.base + (1 - e) * 2.2;
      piece.group.scale.setScalar(0.85 + 0.15 * e);
      piece.edges.forEach((m) => { m.opacity = Math.min(1, k * 4) * (1 - 0.6 * e); });
      piece.solids.forEach((m) => {
        const max = m.userData.max ?? 1;
        m.opacity = clamp01((k - 0.2) / 0.8) * max;
        const glassy = max < 1 || m.opacity < 0.99;
        if (m.transparent !== glassy) { m.transparent = glassy; m.needsUpdate = true; }
      });
      piece.extra?.(e, time);
    }

    // LEDs blink in a random but repeatable pattern, ~8 times a second.
    const tick = Math.floor(time * 8);
    if (tick !== ledClock) {
      ledClock = tick;
      for (const piece of pieces) {
        if (!piece.leds || !piece.group.visible) continue;
        for (let i = 0; i < piece.leds.count; i++) {
          const r = nextRand();
          piece.leds.setColorAt(i, ledColors[r < 0.55 ? 0 : r < 0.8 ? 1 : r < 0.9 ? 2 : 3]);
        }
        piece.leds.instanceColor!.needsUpdate = true;
      }
    }

    for (const fl of floors) {
      const k = windowed(p, fl.f.at);
      const e = ease(k);
      const rise = fl.f.y - fl.f.from;
      fl.columns.forEach((c) => {
        c.visible = k > 0;
        c.scale.y = Math.max(0.001, rise * e);
        c.position.y = fl.f.from + (rise * e) / 2;
      });
      const b = clamp01((k - 0.3) / 0.4);
      fl.braces.forEach((br) => { br.visible = b > 0; br.scale.set(1, Math.max(0.001, Math.hypot(7.2, rise) * b), 1); });
      fl.beams.visible = k > 0.35;
      fl.beams.scale.x = ease((k - 0.35) / 0.4) || 0.001;
      fl.em.opacity = clamp01((k - 0.4) / 0.6) * 0.75;
      fl.plateMat.opacity = clamp01((k - 0.6) / 0.4) * 0.55;
    }
    steelMat.opacity = 1;

    // Height of the build front, for the cables and the scanner.
    const buildTop = piecewise(p, BUILD_FRONT);
    for (const c of cables) {
      const unit = 6 * 6;
      c.geo.setDrawRange(0, Math.floor((c.total / unit) * clamp01((buildTop + 0.25) / 5.4)) * unit);
    }
    const scanning = p > 0.03 && p < 0.88;
    scanner.visible = scanEdge.visible = scanning;
    if (scanning) {
      scanner.position.y = scanEdge.position.y = buildTop + 0.05;
      const pulse = 0.5 + 0.5 * Math.sin(time * 5);
      scanMat.opacity = 0.05 + 0.04 * pulse;
      scanEdgeMat.opacity = 0.45 + 0.3 * pulse;
    }

    const live = clamp01((p - 0.86) / 0.08);
    haloMat.opacity = 0.35 * live;
    for (const pipe of pipes) {
      const k = ease(windowed(p, pipe.at));
      const unit = RADIAL * 6;
      pipe.geo.setDrawRange(0, Math.floor((pipe.total / unit) * k) * unit);
      pipe.mesh.visible = k > 0;
      pipe.flanges[0].visible = k > 0.02;
      pipe.flanges[1].visible = k > 0.98;
      for (const pulse of pipe.pulses) {
        pulse.m.visible = live > 0;
        if (!pulse.m.visible) continue;
        let u = (time * 0.32 + pulse.offset) % 1;
        if (pulse.up) u = 1 - u;
        pulse.m.position.copy(pipe.curve.getPointAt(u));
        (pulse.m.material as ThreeNS.MeshBasicMaterial).opacity = live;
      }
    }

    for (const n of NODES) {
      const el = labels[n.id];
      if (!el) continue;
      const k = windowed(p, n.at);
      projected.set(n.pos[0], (nodeTop[n.id] ?? n.pos[1]) + (LABEL_LIFT[n.id] ?? 0.35), n.pos[2]).project(camera);
      el.style.transform = `translate(-50%, -100%) translate(${((projected.x + 1) / 2) * width}px, ${((1 - projected.y) / 2) * height}px)`;
      el.style.opacity = String(clamp01((k - 0.5) * 2));
    }

    renderer.render(scene, camera);
  }

  function dispose() {
    trash.forEach((d) => d.dispose());
    envTexture.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }

  return { renderer, resize, frameAt, dispose, maxDpr };
}
