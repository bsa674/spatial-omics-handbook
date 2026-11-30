// From cells to niches: link each cell to its nearest neighbours, describe the neighbourhood by the
// mix of types in it, and group cells with a similar mix. All cells are invented.
import * as THREE from "three";
import { createStage, el } from "./stage.js";

const COLS = 18, ROWS = 12, SPACING = 0.5;
const TYPE = [0x47d7ff, 0xff6bd0, 0xffd84a], NICHE = [0x6ee7a0, 0x9a8ce0, 0xff9d5c], PLAIN = 0x93a0b3;

export default function neighbourhoodScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.6));
    const root = new THREE.Group();
    scene.add(root);

    let seed = 11;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    // three regions side by side, each with its own mix of the three cell types
    const MIX = [[0.8, 0.15, 0.05], [0.15, 0.7, 0.15], [0.1, 0.2, 0.7]];
    const cells = [];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = (c - COLS / 2 + 0.5 + (r % 2) * 0.5 + (random() - 0.5) * 0.4) * SPACING;
        const z = (r - ROWS / 2 + 0.5 + (random() - 0.5) * 0.4) * SPACING;
        const mix = MIX[Math.min(2, Math.floor((c / COLS) * 3))];
        const u = random();
        cells.push({ x, z, type: u < mix[0] ? 0 : u < mix[0] + mix[1] ? 1 : 2 });
      }
    }
    const shuffled = cells.map((c) => c.type);
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    const nearest = (k) => cells.map((a, i) => cells
      .map((b, j) => [j, (a.x - b.x) ** 2 + (a.z - b.z) ** 2])
      .filter(([j]) => j !== i)
      .sort((p, q) => p[1] - q[1])
      .slice(0, k)
      .map(([j]) => j));
    const small = nearest(6), large = nearest(40);

    // share of each type among a cell's neighbours, then three groups by k-means
    const makeUp = (near, types) => near.map((list) => [0, 1, 2].map((t) => list.filter((j) => types[j] === t).length / list.length));
    const group = (rows) => {
      const far = (a, b) => a.reduce((s, v, i) => s + (v - b[i]) ** 2, 0);
      let centres = [0, 1, 2].map((t) => rows.reduce((best, row) => (row[t] > best[t] ? row : best), rows[0]).slice());
      let out = [];
      for (let it = 0; it < 12; it++) {
        out = rows.map((row) => [0, 1, 2].reduce((best, g) => (far(row, centres[g]) < far(row, centres[best]) ? g : best), 0));
        centres = centres.map((centre, g) => {
          const members = rows.filter((_, i) => out[i] === g);
          return members.length ? centre.map((_, d) => members.reduce((s, m) => s + m[d], 0) / members.length) : centre;
        });
      }
      return out;
    };
    const types = cells.map((c) => c.type);
    const found = group(makeUp(small, types)), wide = group(makeUp(large, types)), nothing = group(makeUp(small, shuffled));

    // one shape per type, so that colour is not the only cue
    const shapes = [new THREE.SphereGeometry(0.13, 16, 12), new THREE.BoxGeometry(0.22, 0.22, 0.22), new THREE.ConeGeometry(0.15, 0.3, 12)];
    const meshes = cells.map((c) => {
      const m = new THREE.Mesh(shapes[c.type], new THREE.MeshStandardMaterial({ color: PLAIN }));
      m.position.set(c.x, 0.1, c.z);
      root.add(m);
      return m;
    });

    const linePoints = [];
    small.forEach((list, i) => list.forEach((j) => {
      linePoints.push(new THREE.Vector3(cells[i].x, 0.05, cells[i].z), new THREE.Vector3(cells[j].x, 0.05, cells[j].z));
    }));
    const links = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linePoints),
      new THREE.LineBasicMaterial({ color: 0x3d4a63 }));
    root.add(links);

    const middle = cells.reduce((best, c, i) => (c.x ** 2 + c.z ** 2 < cells[best].x ** 2 + cells[best].z ** 2 ? i : best), 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.025, 8, 64), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cells[middle].x, 0.06, cells[middle].z);
    root.add(ring);

    const note = el("div", { className: "overlay" });
    view.append(note);

    const draw = (step) => {
      const shownTypes = step === 5 ? shuffled : types;
      const colours = step === 3 ? found : step === 4 ? wide : step === 5 ? nothing : null;
      const around = new Set([middle, ...small[middle]]);
      meshes.forEach((m, i) => {
        m.geometry = shapes[shownTypes[i]];
        m.material.color.setHex(colours ? NICHE[colours[i]] : TYPE[shownTypes[i]]);
        m.scale.setScalar(step === 2 ? (around.has(i) ? 1.35 : 0.55) : 1);
      });
      links.visible = step === 1 || step === 2;
      ring.visible = step === 2;
      const counts = [0, 1, 2].map((t) => small[middle].filter((j) => types[j] === t).length);
      note.textContent = step < 2 ? "shape = cell type"
        : step === 2 ? `its 6 neighbours: ${counts[0]} sphere, ${counts[1]} cube, ${counts[2]} cone`
          : step === 3 ? "colour = niche (6 neighbours)"
            : step === 4 ? "colour = niche (40 neighbours)"
              : "types shuffled: colour = \"niche\"";
    };

    const steps = [
      "Cells of three types in a thin section. Their shapes mark the type.",
      "Link each cell to its six nearest neighbours. This graph says who is near whom.",
      "For one cell, count the types among its neighbours. That mix describes its surroundings.",
      "Do this for every cell and group cells with a similar mix. Each group is a niche.",
      "Use forty neighbours instead of six: the regions become smoother and fine detail is lost.",
      "Shuffle the types so that position means nothing. Grouping still returns three groups, now a speckle.",
    ];

    let clock = 0;
    camera.position.set(0, 7.4, 5.4);
    camera.lookAt(0, -0.3, 0);
    return {
      steps,
      period: 4800,
      go: draw,
      tick(dt, playing) {
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 5) * 0.14; }
        return playing;
      },
    };
  });
}
