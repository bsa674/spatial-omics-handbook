// Giving molecules to cells: touching cells in a thin slice, only some of whose nuclei are in it.
// Molecules are assigned by the nucleus alone, by growing each nucleus, or by the true borders,
// and the counts in the corner are computed from what is drawn. Cells and molecules are invented.
import * as THREE from "three";
import { createStage, el } from "./stage.js";

// cell centres (x, z) and type; cell 6 has its nucleus outside the slice
const CELLS = [
  [-3.1, -2.1, 0], [-1.0, -2.4, 1], [1.2, -2.0, 0], [3.2, -2.2, 2],
  [-2.4, -0.2, 2], [-0.4, -0.4, 0], [1.4, 0.1, 1], [3.1, -0.1, 0],
  [-3.0, 2.0, 1], [-0.9, 1.9, 2], [1.0, 2.2, 0], [2.9, 1.9, 1],
];
const MISSING = 6, HALF_X = 4.1, HALF_Z = 3.2, NUC = 0.42;
const TYPE = [0x47d7ff, 0xff6bd0, 0x6ee7a0], WRONG = new THREE.Color(0xffd84a), NONE = new THREE.Color(0x56606f);

// nuclei are seldom in the middle of their cell
const OFFSET = [[0.3, 0.2], [-0.35, 0.1], [0.25, -0.3], [-0.2, 0.3], [0.4, 0], [-0.3, -0.25],
  [0, 0], [0.1, 0.4], [0.3, -0.3], [-0.4, -0.1], [0.2, 0.35], [-0.3, 0.2]];
const nucleusAt = (i) => [CELLS[i][0] + OFFSET[i][0], CELLS[i][1] + OFFSET[i][1]];

// the part of the slice nearer to this centre than to any other (clipped by half-planes)
function territory(i) {
  let poly = [[-HALF_X, -HALF_Z], [HALF_X, -HALF_Z], [HALF_X, HALF_Z], [-HALF_X, HALF_Z]];
  const [ax, az] = CELLS[i];
  CELLS.forEach(([bx, bz], j) => {
    if (j === i) return;
    const nx = bx - ax, nz = bz - az, c = (bx * bx + bz * bz - ax * ax - az * az) / 2;
    const side = ([x, z]) => x * nx + z * nz - c;
    const out = [];
    poly.forEach((p, k) => {
      const q = poly[(k + 1) % poly.length], sp = side(p), sq = side(q);
      if (sp <= 0) out.push(p);
      if (sp * sq < 0) {
        const t = sp / (sp - sq);
        out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);
      }
    });
    poly = out;
  });
  return poly;
}

const inside = (poly, x, z) => poly.every((p, k) => {
  const q = poly[(k + 1) % poly.length];
  return (q[0] - p[0]) * (z - p[1]) - (q[1] - p[1]) * (x - p[0]) >= 0;
});

export default function segmentationScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.4));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(3, 8, 5);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);

    // fixed seed, so the picture and its counts are the same every time
    let seed = 7;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const polys = CELLS.map((_, i) => territory(i));
    const walls = new THREE.Group();
    const wallMaterial = new THREE.LineBasicMaterial({ color: 0xbcd0ee });
    polys.forEach((poly) => {
      for (const y of [0, 0.55]) {
        const pts = poly.map(([x, z]) => new THREE.Vector3(x, y, z));
        walls.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), wallMaterial));
      }
      poly.forEach(([x, z]) => walls.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 0.55, z)]), wallMaterial)));
    });
    root.add(walls);

    const slab = new THREE.Mesh(new THREE.BoxGeometry(HALF_X * 2, 0.08, HALF_Z * 2),
      new THREE.MeshStandardMaterial({ color: 0x1c2433 }));
    slab.position.y = -0.08;
    root.add(slab);

    const nuclei = new THREE.Group(), reach = new THREE.Group();
    const nucleus = new THREE.SphereGeometry(NUC, 28, 18);
    CELLS.forEach((_, i) => {
      if (i === MISSING) return;
      const [x, z] = nucleusAt(i);
      const m = new THREE.Mesh(nucleus, new THREE.MeshStandardMaterial({ color: 0x5568c9, transparent: true, opacity: 0.75, depthWrite: false }));
      m.position.set(x, 0.24, z);
      m.scale.y = 0.55;
      nuclei.add(m);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 64), new THREE.MeshBasicMaterial({ color: 0x93a0b3 }));
      ring.rotation.x = Math.PI / 2;
      ring.position.set(x, 0.02, z);
      reach.add(ring);
    });
    root.add(nuclei, reach);

    // molecules, each made by one cell
    const molecules = [];
    polys.forEach((poly, i) => {
      for (let n = 0; n < 26;) {
        const x = (random() * 2 - 1) * HALF_X, z = (random() * 2 - 1) * HALF_Z;
        if (!inside(poly, x, z)) continue;
        molecules.push({ x, z, y: 0.08 + random() * 0.4, cell: i });
        n++;
      }
    });
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.065, 10, 8), new THREE.MeshBasicMaterial(), molecules.length);
    root.add(dots);

    const note = el("div", { className: "overlay" });
    view.append(note);
    const dummy = new THREE.Object3D();

    // which cell does each rule give a molecule to? -1 means left out
    const nearestNucleus = (m, limit) => {
      let best = -1, d = limit;
      CELLS.forEach((_, i) => {
        if (i === MISSING) return;
        const [x, z] = nucleusAt(i);
        const here = Math.hypot(m.x - x, m.z - z);
        if (here <= d) { d = here; best = i; }
      });
      return best;
    };
    const rules = [null, null, (m) => nearestNucleus(m, NUC), (m) => nearestNucleus(m, 0.95), (m) => nearestNucleus(m, 1.8), (m) => m.cell];
    const radii = [0, 0, NUC, 0.95, 1.8, 0];

    const draw = (step) => {
      const rule = rules[step];
      let given = 0, wrong = 0;
      molecules.forEach((m, k) => {
        const to = rule ? rule(m) : m.cell;
        const bad = rule && to >= 0 && to !== m.cell;
        if (rule && to >= 0) given++;
        if (bad) wrong++;
        dummy.position.set(m.x, m.y, m.z);
        dummy.scale.setScalar(step === 1 ? 0.8 : bad ? 1.5 : 1);
        dummy.updateMatrix();
        dots.setMatrixAt(k, dummy.matrix);
        dots.setColorAt(k, step === 1 || to < 0 ? NONE : bad ? WRONG : new THREE.Color(TYPE[CELLS[to][2]]));
      });
      dots.instanceMatrix.needsUpdate = true;
      dots.instanceColor.needsUpdate = true;
      walls.visible = step === 0 || step === 5;
      nuclei.visible = step > 0;
      reach.visible = step === 3 || step === 4;
      reach.children.forEach((r) => r.scale.setScalar(radii[step] || 1));
      note.textContent = step === 0 ? "colour = type of the cell that made it"
        : step === 1 ? `${CELLS.length} cells, ${CELLS.length - 1} nuclei in the slice`
          : `given to a cell: ${given} of ${molecules.length}; wrong: ${wrong}`;
    };

    const steps = [
      "A thin slice of tissue. Cells touch each other, and each holds its own RNA molecules.",
      "A DNA stain shows nuclei, not cell borders. One cell's nucleus lies outside the slice.",
      "Rule 1: count only molecules over a nucleus. Most molecules are left out (grey).",
      "Rule 2: grow each nucleus a little. More molecules are counted; some now go to the wrong cell (yellow).",
      "Rule 3: grow much further; where two meet, the nearer nucleus wins. Nearly all are counted, but the cell without a nucleus is shared out among its neighbours.",
      "The ideal: borders known exactly, as a perfect membrane stain would give. Real stains and software fall short of this.",
    ];

    let clock = 0;
    camera.position.set(0, 8.2, 5.8);
    camera.lookAt(0, -0.4, 0);
    return {
      steps,
      period: 4800,
      go: draw,
      tick(dt, playing) {
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 5) * 0.18; }
        return playing;
      },
    };
  });
}
