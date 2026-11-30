// A sharp boundary between two tissue territories, captured with no drift, some drift, a lot of
// drift, and in large squares. Positions and distances are invented; one scene unit stands for 10 µm.
// The bars at the back are counted from the molecules as drawn.
import * as THREE from "three";
import { createStage, el } from "./stage.js";

const W = 8, D = 4, COLS = 20, BIN = 1.6;
const YELLOW = 0xffd84a, CYAN = 0x47d7ff;

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function diffusionScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(31);
    const normal = () => Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand());
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.4));
    const key = new THREE.DirectionalLight(0xffffff, 1.1);
    key.position.set(3, 8, 6);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);

    const floor = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, 0.08, D + 0.4), new THREE.MeshStandardMaterial({ color: 0x223048 }));
    floor.position.y = -1.6;
    root.add(floor);

    // the section: cells of one kind left of the boundary, another kind right of it
    const section = new THREE.Group();
    root.add(section);
    const cellGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.1, 18);
    const skin = [YELLOW, CYAN].map((c) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: 0.32, depthWrite: false }));
    for (let x = -W / 2 + 0.3; x < W / 2; x += 0.55) {
      for (let z = -D / 2 + 0.3; z < D / 2; z += 0.55) {
        const m = new THREE.Mesh(cellGeo, skin[x < 0 ? 0 : 1]);
        m.position.set(x + (rand() - 0.5) * 0.1, 0.55, z + (rand() - 0.5) * 0.1);
        section.add(m);
      }
    }

    // two genes, told apart by shape as well as colour
    const shapes = [new THREE.SphereGeometry(0.055, 8, 6), new THREE.BoxGeometry(0.09, 0.09, 0.09)];
    const mats = [YELLOW, CYAN].map((c) => new THREE.MeshBasicMaterial({ color: c }));
    const molecules = Array.from({ length: 900 }, (_, i) => {
      const kind = i % 2;
      const x = (kind ? 1 : -1) * rand() * (W / 2), z = (rand() - 0.5) * D;
      const m = new THREE.Mesh(shapes[kind], mats[kind]);
      m.position.set(x, 0.55, z);
      root.add(m);
      return { m, kind, x, z, gx: normal(), gz: normal() };
    });
    const clamp = (v, h) => Math.max(-h, Math.min(h, v));
    const landing = (mol, drift) => [clamp(mol.x + mol.gx * drift, W / 2), clamp(mol.z + mol.gz * drift, D / 2)];

    // large squares, coloured by the mix of what falls in them
    const squares = new THREE.Group();
    root.add(squares);
    for (let i = 0; i < W / BIN; i++) {
      const lo = -W / 2 + i * BIN;
      const inside = molecules.filter((mol) => mol.x >= lo && mol.x < lo + BIN);
      const share = inside.filter((mol) => mol.kind === 0).length / Math.max(1, inside.length);
      const colour = new THREE.Color(CYAN).lerp(new THREE.Color(YELLOW), share);
      for (let j = 0; j < 3; j++) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(BIN * 0.95, 0.06, (D / 3) * 0.95), new THREE.MeshBasicMaterial({ color: colour, transparent: true, opacity: 0.85 }));
        m.position.set(lo + BIN / 2, -1.5, -D / 2 + (D / 3) * (j + 0.5));
        squares.add(m);
      }
    }

    // profile on the back edge: share of the left-hand gene in each narrow column
    const bars = new THREE.Group();
    root.add(bars);
    const barGeo = new THREE.BoxGeometry((W / COLS) * 0.8, 1, 0.08).translate(0, 0.5, 0);
    const barMat = new THREE.MeshStandardMaterial({ color: YELLOW, emissive: YELLOW, emissiveIntensity: 0.25 });
    const columns = Array.from({ length: COLS }, (_, i) => {
      const m = new THREE.Mesh(barGeo, barMat);
      m.position.set(-W / 2 + (W / COLS) * (i + 0.5), -1.56, -D / 2 - 0.35);
      m.scale.y = 0.01;
      bars.add(m);
      return m;
    });
    const profile = (points, width) => columns.map((_, i) => {
      const centre = -W / 2 + (W / COLS) * (i + 0.5);
      const lo = -W / 2 + Math.floor((centre + W / 2) / width) * width;
      const inside = points.filter((p) => p.x >= lo && p.x < lo + width);
      return inside.length ? inside.filter((p) => p.kind === 0).length / inside.length : 0;
    });

    const drifts = [0, 0, 0.15, 0.7, 0];
    const heights = drifts.map((drift, i) => profile(molecules.map((mol) => ({ kind: mol.kind, x: landing(mol, drift)[0] })), i === 4 ? BIN : W / COLS));

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "A section with two territories that meet at a sharp line. The left cells make one gene (yellow spheres), the right cells another (cyan cubes).",
      "An ideal capture: every molecule drops straight down. The bars at the back show the yellow share across the slide, a clean step.",
      "A little sideways drift, about 1.5 µm in this invented example. The step softens only close to the line.",
      "More drift, about 7 µm. Each molecule is still recorded precisely, but no longer where it started, so the line is smeared.",
      "No drift, but read in squares 16 µm wide. The square lying across the line mixes both genes. Coarse pixels blur an edge too.",
    ];
    const labels = ["sharp boundary in the tissue", "no drift", "drift about 1.5 µm", "drift about 7 µm", "no drift, 16 µm squares"];

    let step = 0, age = 0, clock = 0;
    camera.position.set(0, 5.4, 9.6);
    camera.lookAt(0, -0.7, 0);
    return {
      steps,
      period: 4600,
      go(i) {
        step = i; age = 0;
        note.textContent = labels[i];
        bars.visible = i >= 1;
        squares.visible = i === 4;
        for (const mol of molecules) mol.m.visible = i !== 4;
      },
      tick(dt, playing) {
        age += dt;
        const down = step >= 1;
        for (const mol of molecules) {
          const [x, z] = down ? landing(mol, drifts[step]) : [mol.x, mol.z];
          mol.m.position.x = THREE.MathUtils.damp(mol.m.position.x, x, 3, dt);
          mol.m.position.y = THREE.MathUtils.damp(mol.m.position.y, down ? -1.5 : 0.62, 3, dt);
          mol.m.position.z = THREE.MathUtils.damp(mol.m.position.z, z, 3, dt);
        }
        columns.forEach((c, i) => { c.scale.y = THREE.MathUtils.damp(c.scale.y, Math.max(0.01, heights[step][i] * 1.5), 4, dt); });
        section.visible = step === 0;
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 4) * 0.16; }
        return playing || age < 2.5;
      },
    };
  });
}
