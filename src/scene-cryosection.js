// Cutting two neighbouring sections from a frozen block. Which cells appear in each section, and
// how large they look, is computed from where each sphere meets the slab. Sizes are schematic.
import * as THREE from "three";
import { createStage, el } from "./stage.js";

const SIDE = 2.6, HIGH = 2.4, T = 0.34, R = 0.27;
const TOP = HIGH / 2;
const PINK = 0xd9709f, CYAN = 0x47d7ff, YELLOW = 0xffd84a, VIOLET = 0x7a6cc4;

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function cryosectionScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(17);
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.3));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 8, 6);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);
    const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...extra });
    const glass = (color, opacity) => std(color, { transparent: true, opacity, depthWrite: false });

    const cells = [];
    for (let i = 0; i < 2000 && cells.length < 70; i++) {
      const p = new THREE.Vector3((rand() - 0.5) * (SIDE - 2 * R), TOP - rand() * 1.5, (rand() - 0.5) * (SIDE - 2 * R));
      p.y += R * 0.8; // the trimmed face already cuts through some cells
      if (cells.some((c) => c.distanceTo(p) < 2 * R)) continue;
      cells.push(p);
    }
    // radius of the widest part of a sphere that falls inside slab n (0 is cut first)
    const profile = (p, n) => {
      const hi = TOP - n * T, lo = hi - T;
      const gap = p.y > hi ? p.y - hi : p.y < lo ? lo - p.y : 0;
      return gap < R ? Math.sqrt(R * R - gap * gap) : 0;
    };
    const both = cells.filter((p) => profile(p, 0) && profile(p, 1)).length;
    const onlyFirst = cells.filter((p) => profile(p, 0) && !profile(p, 1)).length;
    const onlySecond = cells.filter((p) => !profile(p, 0) && profile(p, 1)).length;

    // block: holder, embedding medium, tissue still uncut
    const blockX = -2.4;
    const block = new THREE.Group();
    block.position.x = blockX;
    root.add(block);
    const holder = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.35, 40), std(0x8d97a8, { metalness: 0.6, roughness: 0.35 }));
    holder.position.y = -TOP - 0.2;
    block.add(holder);
    const slab = (height, color, opacity, side) => new THREE.Mesh(new THREE.BoxGeometry(side, height, side), glass(color, opacity));
    const medium = slab(1, 0xdfeaff, 0.12, SIDE + 0.7), tissue = slab(1, PINK, 0.2, SIDE);
    block.add(medium, tissue);
    const sphere = new THREE.SphereGeometry(R, 18, 12);
    // cells are clipped at the cut face, and each cut one is capped with its profile there
    const face = new THREE.Plane(new THREE.Vector3(0, -1, 0), TOP);
    const clipped = std(VIOLET, { clippingPlanes: [face] });
    const inBlock = cells.map((p) => {
      const m = new THREE.Mesh(sphere, clipped);
      m.position.copy(p);
      const cap = new THREE.Mesh(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2), std(0x9a8ce0));
      block.add(m, cap);
      return { m, cap };
    });
    const trim = (height) => {
      face.constant = height;
      inBlock.forEach(({ m, cap }, k) => {
        const p = cells[k], d = height - p.y;
        m.visible = d > -R;
        cap.visible = Math.abs(d) < R;
        if (cap.visible) {
          const r = Math.sqrt(R * R - d * d);
          cap.position.set(p.x, height, p.z);
          cap.scale.set(r, 1, r);
        }
      });
    };

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, SIDE + 1.3), std(0xdfe6f2, { metalness: 0.85, roughness: 0.2 }));
    block.add(blade);

    // glass slide and the two sections that end up on it
    const slide = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.07, 6.3), glass(0x9fd8ff, 0.18));
    slide.position.set(2.5, -TOP + 0.2, 0);
    root.add(slide);
    const flat = new THREE.CylinderGeometry(1, 1, 0.1, 22);
    const sections = [0, 1].map((n) => {
      const g = new THREE.Group();
      const sheet = slab(0.06, PINK, 0.3, SIDE);
      g.add(sheet);
      const discs = [];
      for (const p of cells) {
        const r = profile(p, n);
        if (!r) continue;
        const m = new THREE.Mesh(flat, std(VIOLET));
        m.position.set(p.x, 0.07 + discs.length * 0.002, p.z); // staggered so overlaps do not flicker
        m.scale.set(r, 1, r);
        g.add(m);
        discs.push({ m, shared: Boolean(profile(p, 1 - n)) });
      }
      root.add(g);
      return { g, discs, home: new THREE.Vector3(2.5, -TOP + 0.3, n === 0 ? -1.5 : 1.5), source: new THREE.Vector3(blockX, TOP - n * T - T / 2, 0) };
    });

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "A piece of tissue frozen in embedding medium on a metal holder, inside the cold chamber of a cryostat. The spheres stand for cells.",
      "The blade passes through the block and takes off one thin slice.",
      "The slice is picked up on a glass slide. Cells now show as flat profiles, many of them only part of a cell.",
      "The next cut gives the neighbouring, or serial, section. It sits beside the first.",
      `Compare them: ${both} cells appear in both sections (cyan), ${onlyFirst + onlySecond} in only one (yellow). Neighbouring sections are not copies.`,
    ];
    const labels = ["frozen block", "first cut", "section 1 on the slide", "section 2, the neighbour", "cyan: in both. yellow: in one only"];

    let step = 0, age = 0, clock = 0;
    camera.position.set(1.2, 5.2, 9.8);
    camera.lookAt(0.1, -0.35, 0);
    const resize = (mesh, bottom, top) => { mesh.scale.y = top - bottom; mesh.position.y = (top + bottom) / 2; };
    const state = () => ({ removed: step === 0 ? 0 : step < 3 ? 1 : 2 });
    return {
      steps,
      period: 4600,
      go(i) {
        step = i; age = 0;
        note.textContent = labels[i];
        const { removed } = state();
        const height = TOP - removed * T;
        resize(tissue, -TOP, height);
        resize(medium, -TOP, height);
        trim(height);
        sections[0].g.visible = i >= 1;
        sections[1].g.visible = i >= 3;
        sections.forEach((s) => s.discs.forEach((d) => d.m.material.color.set(i === 4 ? (d.shared ? CYAN : YELLOW) : VIOLET)));
        // reset each section to where it starts in this step, so stepping backwards works
        sections.forEach((s, n) => s.g.position.copy((n === 0 && i >= 2 && i !== 2) || (n === 1 && i === 4) ? s.home : s.source));
      },
      tick(dt, playing) {
        age += dt;
        const { removed } = state();
        const cutting = step === 1 || step === 3;
        const sweep = cutting ? Math.min(1, age / 1.6) : 1;
        blade.visible = cutting;
        blade.position.set(THREE.MathUtils.lerp(-2.2, 2.0, sweep), TOP - removed * T, 0);
        const cut = step === 1 ? 0 : step === 3 ? 1 : -1;
        sections.forEach((s, n) => {
          let to = s.home;
          if (n === cut && age < 1.8) to = s.source.clone().add(new THREE.Vector3(0, 0.55 * sweep, 0));
          else if (n === 0 && step === 1) to = s.source.clone().add(new THREE.Vector3(0, 0.9, 0));
          s.g.position.x = THREE.MathUtils.damp(s.g.position.x, to.x, 3.2, dt);
          s.g.position.y = THREE.MathUtils.damp(s.g.position.y, to.y, 3.2, dt);
          s.g.position.z = THREE.MathUtils.damp(s.g.position.z, to.z, 3.2, dt);
        });
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 4.2) * 0.14; }
        return playing || age < 3.5;
      },
    };
  });
}
