// Four kinds of capture surface drawn to one common scale (1 scene unit = 3 µm) under the same
// 10 µm cell outline. Sizes follow the chapter: 10 µm beads, 2 µm squares, sub-micrometre nanoballs
// (drawn 0.5 µm apart) and flow cell clusters about 0.6 µm apart. Exact positions are invented.
import * as THREE from "three";
import { createStage, el } from "./stage.js";

const UNIT = 3;               // micrometres per scene unit
const SIDE = 30 / UNIT;       // a 30 µm patch
const CELL = 5 / UNIT;        // radius of a 10 µm cell
const HUES = [0x47d7ff, 0xffd84a, 0xff6bd0, 0x6ee7a0, 0x9a8ce0];

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function surfacesScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(53);
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.4));
    const key = new THREE.DirectionalLight(0xffffff, 1.2);
    key.position.set(4, 9, 5);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);
    const floor = new THREE.Mesh(new THREE.BoxGeometry(SIDE + 0.3, 0.1, SIDE + 0.3), new THREE.MeshStandardMaterial({ color: 0x223048 }));
    floor.position.y = -0.2;
    root.add(floor);

    // every feature gets its own colour to stand for its own barcode
    const surface = (geometry, points) => {
      const mesh = new THREE.InstancedMesh(geometry, new THREE.MeshStandardMaterial({ roughness: 0.5 }), points.length);
      const m = new THREE.Matrix4(), c = new THREE.Color();
      points.forEach(([x, z], i) => {
        mesh.setMatrixAt(i, m.makeTranslation(x, 0, z));
        mesh.setColorAt(i, c.set(HUES[Math.floor(rand() * HUES.length)]));
      });
      root.add(mesh);
      const under = points.filter(([x, z]) => Math.hypot(x, z) <= CELL).length;
      return { mesh, under };
    };
    const grid = (pitch, offsetRows = false) => {
      const step = pitch / UNIT, n = Math.floor(SIDE / step), out = [];
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) out.push([-SIDE / 2 + step * (i + 0.5 + (offsetRows && j % 2 ? 0.25 : 0)), -SIDE / 2 + step * (j + 0.5)]);
      }
      return out;
    };
    // beads and clusters fall at random but cannot sit on top of each other
    const scattered = (gap) => {
      const min = gap / UNIT, out = [];
      for (let i = 0; i < 60000; i++) {
        const p = [(rand() - 0.5) * (SIDE - min), (rand() - 0.5) * (SIDE - min)];
        if (!out.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < min)) out.push(p);
      }
      return out;
    };

    // beads form a tightly packed single layer, with small irregularities
    const packed = (pitch) => {
      const step = pitch / UNIT, rows = Math.floor(SIDE / (step * 0.866)), out = [];
      for (let j = 0; j < rows; j++) {
        for (let x = -SIDE / 2 + step * (j % 2 ? 1 : 0.5); x <= SIDE / 2 - step * 0.45; x += step) {
          out.push([x + (rand() - 0.5) * 0.12, -SIDE / 2 + step * (0.55 + j * 0.88) + (rand() - 0.5) * 0.12]);
        }
      }
      packed.last = out.filter(([x, z]) => Math.hypot(x, z) < CELL + step / 2).length;
      return out;
    };

    const surfaces = [
      surface(new THREE.SphereGeometry(4.8 / UNIT, 24, 16).scale(1, 0.35, 1), packed(10)),
      surface(new THREE.BoxGeometry(1.88 / UNIT, 0.1, 1.88 / UNIT), grid(2)),
      surface(new THREE.SphereGeometry(0.2 / UNIT, 8, 6), grid(0.5)),
      surface(new THREE.CylinderGeometry(0.25 / UNIT, 0.25 / UNIT, 0.08, 8), scattered(0.55)),
    ];

    // a bead is as large as the cell, so count the beads the cell overlaps rather than bead centres
    surfaces[0].under = packed.last;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(CELL, 0.05, 10, 64), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.7;
    root.add(ring);

    const note = el("div", { className: "overlay" });
    view.append(note);
    const names = ["10 µm beads", "2 µm squares", "DNA nanoballs", "flow cell clusters"];
    const steps = [
      "Beads about 10 µm across, as in Slide-seq, fallen at random. Each colour stands for a barcode, read on the surface afterwards. The white ring is a 10 µm cell.",
      "A continuous grid of 2 µm squares, as in Visium HD. Positions are fixed when the slide is made.",
      "DNA nanoballs in a regular pattern, as in Stereo-seq, far smaller than the cell.",
      "Clusters grown on a sequencing flow cell, as in Seq-Scope, Open-ST and Nova-ST. A first sequencing run records where each barcode is.",
    ];

    let step = 0, clock = 0, dirty = 0;
    camera.position.set(0, 11.5, 9.5);
    camera.lookAt(0, -0.6, 0);
    return {
      steps,
      period: 4600,
      go(i) {
        step = i; dirty = 0;
        surfaces.forEach((s, k) => { s.mesh.visible = k === i; });
        const n = surfaces[step].under;
        note.textContent = i === 0 ? `${names[i]} · the 10 µm cell overlaps ${n} beads` : `${names[i]} · about ${n.toLocaleString("en-GB")} features lie under the 10 µm cell`;
      },
      tick(dt, playing) {
        dirty += dt;
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 4.5) * 0.2; }
        return playing || dirty < 1;
      },
    };
  });
}
