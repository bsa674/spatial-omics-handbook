// From a block of tissue to a stained section. Profiles are computed from the geometry:
// each section shows the widest part of every sphere that falls inside its thickness.
import * as THREE from "three";
import { createStage, el } from "./stage.js";

const W = 9, H = 5, SLICES = 4, T = 1;           // block width, height, section count and thickness
const ZMIN = -(SLICES * T) / 2;
const KINDS = [
  { name: "epithelial", colour: 0x47d7ff },
  { name: "connective", colour: 0x6ee7a0 },
  { name: "immune", colour: 0xffd84a },
];

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

function makeCells() {
  const rand = rng(11), cells = [];
  const tryAdd = (x, y, z, r, nr, kind) => {
    const p = new THREE.Vector3(x, y, z);
    if (cells.some((c) => c.p.distanceTo(p) < (c.r + r) * 0.9)) return;
    const jitter = () => (rand() - 0.5) * (r - nr) * 1.1;
    cells.push({ p, r, nr, kind, n: p.clone().add(new THREE.Vector3(jitter(), jitter(), jitter())) });
  };
  // an epithelial sheet along the top
  for (let x = -4; x <= 4.01; x += 0.9) for (let z = -1.6; z <= 1.7; z += 0.8) tryAdd(x, 1.8 + (rand() - 0.5) * 0.15, z + (rand() - 0.5) * 0.15, 0.55, 0.24, 0);
  // an immune cluster: small cells, large nuclei
  for (let i = 0; i < 400 && cells.filter((c) => c.kind === 2).length < 26; i++) tryAdd(1.7 + (rand() - 0.5) * 2.4, -0.7 + (rand() - 0.5) * 1.9, (rand() - 0.5) * 3.4, 0.33, 0.24, 2);
  // scattered connective tissue cells
  for (let i = 0; i < 900 && cells.filter((c) => c.kind === 1).length < 34; i++) tryAdd((rand() - 0.5) * 8.2, -2.1 + rand() * 2.9, (rand() - 0.5) * 3.4, 0.5, 0.2, 1);
  return cells;
}

export default function tissueScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const cells = makeCells();
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 6, 8);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);

    // whole cells
    const sphere = new THREE.SphereGeometry(1, 24, 18);
    const whole = new THREE.Group();
    const membrane = new THREE.MeshStandardMaterial({ color: 0x9fb4d6, transparent: true, opacity: 0.24, depthWrite: false });
    const nucleus = new THREE.MeshStandardMaterial({ color: 0x5b6fe0, roughness: 0.6 });
    for (const c of cells) {
      const a = new THREE.Mesh(sphere, membrane); a.position.copy(c.p); a.scale.setScalar(c.r);
      const b = new THREE.Mesh(sphere, nucleus); b.position.copy(c.n); b.scale.setScalar(c.nr);
      whole.add(a, b);
    }
    whole.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, SLICES * T)), new THREE.LineBasicMaterial({ color: 0x93a0b3 })));
    root.add(whole);

    // sections: one flat profile per cell per section it passes through
    const disc = new THREE.CylinderGeometry(1, 1, 1, 32).rotateX(Math.PI / 2);
    const ring = new THREE.RingGeometry(1.08, 1.3, 32);
    const profile = (r, centre, z0) => {
      const d = Math.max(z0 - centre.z, 0, centre.z - (z0 + T));
      return d < r ? Math.sqrt(r * r - d * d) : 0;
    };
    let missing = 0, total = 0;
    const slices = Array.from({ length: SLICES }, (_, i) => {
      const z0 = ZMIN + i * T;
      const g = new THREE.Group();
      const glass = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.06), new THREE.MeshStandardMaterial({ color: 0xbcd3ff, transparent: true, opacity: 0.1, depthWrite: false }));
      g.add(glass);
      const bodies = [], nuclei = [], marks = [];
      for (const c of cells) {
        const r = profile(c.r, c.p, z0);
        if (r < 0.1) continue;
        const body = new THREE.Mesh(disc, new THREE.MeshBasicMaterial());
        body.position.set(c.p.x, c.p.y, 0.08); body.scale.set(r, r, 0.04); body.userData.kind = c.kind;
        g.add(body); bodies.push(body);
        const nr = profile(c.nr, c.n, z0);
        if (nr > 0.06) {
          const n = new THREE.Mesh(disc, new THREE.MeshBasicMaterial());
          n.position.set(c.n.x, c.n.y, 0.14); n.scale.set(nr, nr, 0.04);
          g.add(n); nuclei.push(n);
        } else {
          const m = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ color: 0xff6bd0, side: THREE.DoubleSide }));
          m.userData.body = body;
          m.position.set(c.p.x, c.p.y, 0.24); m.scale.setScalar(r);
          g.add(m); marks.push(m);
        }
      }
      if (i === 1) { total = bodies.length; missing = marks.length; }
      root.add(g);
      return { g, glass, bodies, nuclei, marks, home: z0 + T / 2 };
    });

    const note = el("div", { className: "overlay" });
    view.append(note);

    const steps = [
      "A small block of tissue, drawn as spheres. The tight sheet on top is epithelium. Below it are scattered connective tissue cells and a cluster of small immune cells. Each cell has a nucleus.",
      "Cutting. The block is sliced into thin sections. Here each section is thinner than most cells, so one cell is shared between neighbouring slices.",
      "One section goes onto a glass slide. This flat plane is all that a typical experiment sees.",
      `Look again at the profiles. ${missing} of the ${total} in this section have no nucleus in the plane (ringed), although every cell has one. The circles also differ in size more than the cells do.`,
      "Haematoxylin and eosin staining, in schematic colours: nuclei turn blue-purple, cytoplasm turns pink. Shape and arrangement show, but nothing names a molecule.",
      "The same section coloured by cell type. Spatial omics tries to recover this kind of map from molecules: which types are present and who sits next to whom.",
    ];
    const labels = ["whole block", "cutting", "one section", "profiles without a nucleus", "H&E, schematic", "cyan: epithelial · green: connective · yellow: immune"];

    let step = 0, age = 0;
    const paint = () => {
      slices.forEach((s) => {
        for (const b of s.bodies) b.material.color.set(step === 4 ? 0xd9709f : step === 5 ? KINDS[b.userData.kind].colour : 0x7f93b8);
        for (const n of s.nuclei) n.material.color.set(step === 4 ? 0x4b2a8f : step === 5 ? 0x14202e : 0x2f41a8);
        s.marks.forEach((m) => {
          m.visible = step === 3;
          // on top while highlighted, so a neighbour's nucleus cannot appear to be inside it
          m.userData.body.position.z = step === 3 ? 0.19 : 0.08;
        });
      });
      note.textContent = labels[step];
    };
    camera.position.set(8, 3.5, 11);

    const goal = new THREE.Vector3();
    return {
      steps,
      period: 4200,
      go(i) { step = i; age = 0; paint(); },
      tick(dt, playing) {
        age += dt;
        const flat = step >= 2;
        whole.visible = step === 0;
        goal.set(flat ? 0 : 8, flat ? 0 : 3.5, flat ? 11.5 : 11);
        const k = 1 - Math.exp(-3 * dt);
        if (age < 1.6) { camera.position.lerp(goal, k); camera.lookAt(0, 0, 0); }
        slices.forEach((s, i) => {
          s.g.visible = step > 0 && (!flat || i === 1);
          const z = flat ? 0 : step === 1 ? s.home * 2.6 : s.home;
          s.g.position.z = step === 0 ? s.home : THREE.MathUtils.damp(s.g.position.z, z, 4, dt);
        });
        if (playing && !flat) root.rotation.y = Math.sin(performance.now() / 4000) * 0.2;
        else root.rotation.y = THREE.MathUtils.damp(root.rotation.y, 0, 4, dt);
        return playing || age < 2;
      },
    };
  });
}
