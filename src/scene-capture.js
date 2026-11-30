// A tissue section over a capture slide: round spots with gaps, then a continuous grid of squares.
// Molecule positions are invented; the share landing on spots is computed from the drawn geometry,
// which follows the published 55 µm spot diameter and 100 µm centre spacing.
import * as THREE from "three";
import { createStage, el } from "./stage.js";

const PITCH = 1.4;            // 100 µm
const RADIUS = PITCH * 0.275; // 55 µm diameter
const CELLS = 14;             // squares per side in the high-definition view (not to scale)
const W = PITCH * 5, D = PITCH * Math.sqrt(3) / 2 * 5;

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function captureScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(23);
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.3));
    const key = new THREE.DirectionalLight(0xffffff, 1.2);
    key.position.set(3, 8, 5);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);

    const plate = (y, opacity, color) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(W + 0.5, 0.08, D + 0.5), new THREE.MeshStandardMaterial({ color, transparent: true, opacity, depthWrite: false }));
      m.position.y = y;
      root.add(m);
      return m;
    };
    plate(-1.6, 0.55, 0x223048);

    const spots = [];
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 5; col++) {
        const x = -W / 2 + PITCH * (col + 0.25 + (row % 2) * 0.5), z = -D / 2 + (row * D) / 5;
        spots.push(new THREE.Vector2(x, z));
      }
    }
    const spotGroup = new THREE.Group();
    const disc = new THREE.CylinderGeometry(RADIUS, RADIUS, 0.05, 32);
    for (const s of spots) {
      const m = new THREE.Mesh(disc, new THREE.MeshBasicMaterial({ color: 0x47d7ff, transparent: true, opacity: 0.35 }));
      m.position.set(s.x, -1.52, s.y);
      spotGroup.add(m);
    }
    root.add(spotGroup);

    const grid = new THREE.Group();
    const sx = (W + 0.4) / CELLS, sz = (D + 0.4) / CELLS;
    const square = new THREE.BoxGeometry(sx * 0.94, 0.05, sz * 0.94);
    const squares = [];
    for (let i = 0; i < CELLS; i++) {
      for (let j = 0; j < CELLS; j++) {
        const m = new THREE.Mesh(square, new THREE.MeshBasicMaterial({ color: 0x47d7ff, transparent: true, opacity: 0.18 }));
        m.position.set(-(W + 0.4) / 2 + sx * (i + 0.5), -1.52, -(D + 0.4) / 2 + sz * (j + 0.5));
        grid.add(m);
        squares.push(m);
      }
    }
    root.add(grid);

    // the section: cells drawn as flat discs, with a denser patch
    const section = new THREE.Group();
    root.add(section);
    const cellGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 18);
    const skin = new THREE.MeshStandardMaterial({ color: 0xd9709f, transparent: true, opacity: 0.3, depthWrite: false });
    for (let i = 0; i < 90; i++) {
      const m = new THREE.Mesh(cellGeo, skin);
      m.position.set((rand() - 0.5) * W, 0, (rand() - 0.5) * D);
      section.add(m);
    }

    const dot = new THREE.SphereGeometry(0.06, 8, 6);
    const hitMat = new THREE.MeshBasicMaterial({ color: 0xffd84a }), missMat = new THREE.MeshBasicMaterial({ color: 0x6b7688 });
    const plain = new THREE.MeshBasicMaterial({ color: 0xffd84a });
    const molecules = Array.from({ length: 420 }, (_, i) => {
      const patch = i < 150;
      const x = patch ? 1.2 + (rand() - 0.5) * 2 : (rand() - 0.5) * W;
      const z = patch ? 0.6 + (rand() - 0.5) * 2 : (rand() - 0.5) * D;
      // a small sideways drift on the way down
      const dx = (rand() - 0.5) * 0.16, dz = (rand() - 0.5) * 0.16;
      const m = new THREE.Mesh(dot, plain);
      m.position.set(x, 0, z);
      root.add(m);
      const lx = x + dx, lz = z + dz;
      return { m, x, z, lx, lz, onSpot: spots.some((s) => Math.hypot(lx - s.x, lz - s.y) <= RADIUS) };
    });
    // geometry alone, for an unlimited lattice of this pitch and diameter
    const share = Math.round((100 * Math.PI * (RADIUS ** 2)) / ((Math.sqrt(3) / 2) * PITCH ** 2));
    const perSquare = squares.map((s) => molecules.filter((m) => Math.abs(m.lx - s.position.x) <= sx / 2 && Math.abs(m.lz - s.position.z) <= sz / 2).length);
    const most = Math.max(...perSquare);

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "A tissue section on an ordinary glass slide, above a capture slide. Each yellow dot stands for a molecule to be captured.",
      "The instrument brings the two together and releases the molecules, which travel down to the capture slide with a little sideways drift.",
      `Earlier Visium: round spots with gaps. By geometry the spots cover about ${share}% of the area, so molecules arriving between them (grey) are not read.`,
      "Visium HD: a continuous grid of small squares, so there are no gaps by design. Not every molecule that arrives is captured, though.",
      "The data from the grid: each square's brightness is its molecule count. The denser patch shows, and many squares hold little or nothing.",
    ];
    const labels = ["section and capture slide", "release and transfer", "55 µm spots, 100 µm apart (cyan)", "continuous squares (drawn much larger than 2 µm)", "counts per square"];

    let step = 0, age = 0, clock = 0;
    camera.position.set(0, 6.2, 10.2);
    camera.lookAt(0, -0.6, 0);
    return {
      steps,
      period: 4400,
      go(i) {
        step = i; age = 0;
        note.textContent = labels[i];
        spotGroup.visible = i === 2;
        grid.visible = i >= 3 || i <= 1;
        squares.forEach((s, k) => { s.material.opacity = i === 4 ? 0.06 + (0.94 * perSquare[k]) / most : 0.16; });
        for (const mol of molecules) {
          mol.m.material = i === 2 && !mol.onSpot ? missMat : i === 2 ? hitMat : plain;
          mol.m.visible = i !== 4;
        }
        section.visible = i < 2;
      },
      tick(dt, playing) {
        age += dt;
        const down = step >= 1;
        for (const mol of molecules) {
          mol.m.position.y = THREE.MathUtils.damp(mol.m.position.y, down ? -1.45 : 0, 3, dt);
          mol.m.position.x = THREE.MathUtils.damp(mol.m.position.x, down ? mol.lx : mol.x, 3, dt);
          mol.m.position.z = THREE.MathUtils.damp(mol.m.position.z, down ? mol.lz : mol.z, 3, dt);
        }
        section.position.y = THREE.MathUtils.damp(section.position.y, down ? -1.2 : 0, 3, dt);
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 4) * 0.18; }
        return playing || age < 2.5;
      },
    };
  });
}
