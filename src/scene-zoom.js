// Organ to molecule in five levels, then back to cells as data. Each level has its own group;
// moving between levels, one grows past the viewer while the next grows into place.
import * as THREE from "three";
import { createStage, dotTexture, el } from "./stage.js";

const CYAN = 0x47d7ff, YELLOW = 0xffd84a, MAGENTA = 0xff6bd0, GREEN = 0x6ee7a0;
const TYPES = [CYAN, GREEN, YELLOW];

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function zoomScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(31);
    const spread = (a) => (rand() - 0.5) * 2 * a;
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.3));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 5, 8);
    scene.add(key);

    const ball = new THREE.SphereGeometry(1, 18, 12);
    const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...extra });
    const add = (group, geo, material, x = 0, y = 0, z = 0, s = 1) => {
      const m = new THREE.Mesh(geo, material);
      m.position.set(x, y, z);
      m.scale.setScalar(s);
      group.add(m);
      return m;
    };
    const marker = (group, x, y, z, size) => {
      const b = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(size, size, size)), new THREE.LineBasicMaterial({ color: 0xffffff }));
      b.position.set(x, y, z);
      group.add(b);
    };
    const tube = (group, points, radius, material) =>
      add(group, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), points.length * 10, radius, 10), material);

    // 0: an organ
    const organ = new THREE.Group();
    const lump = new THREE.IcosahedronGeometry(2.6, 24);
    const p = lump.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const k = 1 + 0.09 * Math.sin(v.x * 2.3) * Math.sin(v.y * 3.1) + 0.06 * Math.sin(v.z * 4 + v.x * 2);
      p.setXYZ(i, v.x * 1.35 * k, v.y * 0.9 * k, v.z * k);
    }
    lump.computeVertexNormals();
    add(organ, lump, std(0xc46a8a));
    marker(organ, 0.6, 0.2, 2.5, 0.8);

    // 1: a section through it, with two regions
    const section = new THREE.Group();
    const dotGeo = new THREE.CircleGeometry(0.085, 10);
    const inA = new THREE.MeshBasicMaterial({ color: 0xd9709f }), inB = new THREE.MeshBasicMaterial({ color: 0x8c5fc4 });
    for (let i = 0; i < 2200; i++) {
      const x = spread(3.9), y = spread(2.7);
      if ((x / 3.8) ** 2 + (y / 2.6) ** 2 > 1 + 0.08 * Math.sin(x * 3) * Math.cos(y * 4)) continue;
      add(section, dotGeo, (x - 0.8) ** 2 + (y - 0.2) ** 2 < 1.5 ? inB : inA, x, y, spread(0.03));
    }
    marker(section, 0.2, -0.2, 0, 0.8);

    // 2: cells in that spot
    const cells = [];
    for (let row = -3; row <= 3; row++) {
      for (let col = -4; col <= 4; col++) {
        const x = col * 0.9 + (row % 2) * 0.45 + spread(0.1), y = row * 0.8 + spread(0.1);
        cells.push({ x, y, kind: y > 1 ? 0 : (x - 1.2) ** 2 + (y + 0.6) ** 2 < 1.6 ? 2 : 1 });
      }
    }
    const field = new THREE.Group();
    const skin = std(0x9fb4d6, { transparent: true, opacity: 0.28, depthWrite: false });
    const nucleus = std(0x5b6fe0);
    for (const c of cells) {
      add(field, ball, skin, c.x, c.y, 0, 0.42);
      add(field, ball, nucleus, c.x + spread(0.08), c.y + spread(0.08), 0, 0.18);
    }
    marker(field, cells[31].x, cells[31].y, 0, 0.95);

    // 3: one cell
    const one = new THREE.Group();
    add(one, ball, std(0x9fb4d6, { transparent: true, opacity: 0.16, depthWrite: false }), 0, 0, 0, 2.9);
    add(one, ball, std(0x5b6fe0, { transparent: true, opacity: 0.55 }), -0.8, 0.3, -0.3, 1.1);
    const rna = std(YELLOW, { emissive: 0x332a08 });
    for (let i = 0; i < 28; i++) {
      const c = new THREE.Vector3(spread(2.2), spread(2.2), spread(1.4));
      if (c.length() > 2.4 || c.distanceTo(new THREE.Vector3(-0.8, 0.3, -0.3)) < 1.2) continue;
      tube(one, Array.from({ length: 5 }, (_, k) => new THREE.Vector3(c.x + (k - 2) * 0.1, c.y + Math.sin(k * 2) * 0.07, c.z)), 0.028, rna);
    }
    marker(one, 1.3, -0.6, 0.6, 0.65);

    // 4: one RNA with a probe on it
    const molecule = new THREE.Group();
    const wave = (x) => new THREE.Vector3(x, Math.sin(x * 1.6) * 0.5, Math.cos(x * 1.6) * 0.3);
    tube(molecule, Array.from({ length: 30 }, (_, i) => wave(-4 + i * (8 / 29))), 0.1, rna);
    const probe = Array.from({ length: 12 }, (_, i) => wave(-1.2 + i * 0.2).add(new THREE.Vector3(0, 0.34, 0)));
    tube(molecule, probe, 0.1, std(0xffffff, { emissive: 0x555555 }));
    for (let i = 0; i < 12; i += 1) add(molecule, ball, std(0x93a0b3), probe[i].x, probe[i].y - 0.17, probe[i].z, 0.045);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: GREEN, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    glow.position.copy(probe[11]).y += 0.25;
    glow.scale.setScalar(1.3);
    molecule.add(glow);

    // 5: the same field of cells as data
    const data = new THREE.Group();
    const speck = new THREE.CircleGeometry(0.045, 8);
    const mats = TYPES.map((c) => new THREE.MeshBasicMaterial({ color: c }));
    const other = new THREE.MeshBasicMaterial({ color: MAGENTA });
    for (const c of cells) {
      for (let i = 0; i < 22; i++) {
        const a = rand() * Math.PI * 2, r = Math.sqrt(rand()) * 0.36;
        add(data, speck, rand() < 0.8 ? mats[c.kind] : other, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, spread(0.05));
      }
    }

    const levels = [organ, section, field, one, molecule, data];
    levels.forEach((g) => scene.add(g));

    const note = el("div", { className: "overlay" });
    view.append(note);
    const labels = [
      "organ · centimetres",
      "tissue section · millimetres across, micrometres thick",
      "cells · tens of micrometres",
      "one cell · about ten micrometres or more",
      "one RNA with a probe · nanometres",
      "the data · each dot: one molecule at one position",
    ];
    const steps = [
      "Start with an organ. The box marks the piece that will be looked at.",
      "A thin section is cut from it. Even by eye, regions differ. The box marks a small area.",
      "Under the microscope the area is made of cells packed together, each with a nucleus.",
      "Inside one cell are many RNA molecules, among everything else.",
      "A single RNA. A probe with a matching sequence pairs with it and carries a label.",
      "What comes back: which molecules were found and where. Dot colour stands for gene; the pattern shows which kind of cell is where.",
    ];

    camera.position.set(0, 0.4, 11);
    camera.lookAt(0, 0, 0);
    let step = 0, age = 0, clock = 0;
    const size = levels.map(() => 0.001);
    return {
      steps,
      period: 4600,
      go(i) { step = i; age = 0; note.textContent = labels[i]; },
      tick(dt, playing) {
        age += dt;
        if (playing) clock += dt;
        levels.forEach((g, i) => {
          // the data view replaces the picture directly; zoom levels grow past or shrink away
          const goal = i === step ? 1 : step === 5 ? 0.001 : i < step ? 3.2 : 0.001;
          size[i] = THREE.MathUtils.damp(size[i], goal, 4.5, dt);
          g.visible = Math.abs(size[i] - 1) < 0.45;
          g.scale.setScalar(size[i]);
          g.rotation.y = Math.sin(clock / 3.5) * (i === 0 || i === 3 || i === 4 ? 0.35 : 0.12);
        });
        return playing || age < 2;
      },
    };
  });
}
