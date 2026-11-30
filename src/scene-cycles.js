// Cyclic immunofluorescence: three antibodies per cycle on one section, then bleaching; the images
// are finally compared side by side, lined up by the nuclear stain. Cells and markers are invented.
import * as THREE from "three";
import { createStage, el } from "./stage.js";

const CHANNELS = [0xffd84a, 0xff6bd0, 0x6ee7a0];
const NUCLEUS = 0x5c7cff;
const W = 6, D = 4;

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function cyclesScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(61);
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.4));
    const root = new THREE.Group();
    scene.add(root);

    const cells = [];
    for (let x = -W / 2 + 0.45; x < W / 2; x += 0.78) {
      for (let z = -D / 2 + 0.45; z < D / 2; z += 0.78) {
        // each cell has a type; each cycle has three markers, and the type decides which are present
        cells.push({ x: x + (rand() - 0.5) * 0.18, z: z + (rand() - 0.5) * 0.18, type: Math.floor(rand() * 3), extra: rand() });
      }
    }
    const expresses = (cell, cycle, channel) => {
      if (cycle === 0) return cell.type === channel;
      if (cycle === 1) return (cell.type + 1) % 3 === channel && cell.extra < 0.7;
      return channel === (cell.extra < 0.33 ? 0 : cell.extra < 0.66 ? 1 : 2) && cell.type !== 2;
    };

    const disc = new THREE.CylinderGeometry(0.34, 0.34, 0.08, 24);
    const nucleus = new THREE.CylinderGeometry(0.15, 0.15, 0.1, 18);
    const basic = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });
    const nuclei = (group) => cells.forEach((c) => {
      const n = new THREE.Mesh(nucleus, basic(NUCLEUS));
      n.position.set(c.x, 0.03, c.z);
      group.add(n);
    });

    // the section itself
    const section = new THREE.Group();
    root.add(section);
    section.add(new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, 0.06, D + 0.3), basic(0x223048)));
    cells.forEach((c) => {
      const m = new THREE.Mesh(disc, basic(0xd9709f, 0.22));
      m.position.set(c.x, 0.02, c.z);
      section.add(m);
    });
    nuclei(section);

    // one layer of signal per cycle
    const layers = [0, 1, 2].map((cycle) => {
      const group = new THREE.Group();
      root.add(group);
      cells.forEach((c) => {
        CHANNELS.forEach((colour, channel) => {
          if (!expresses(c, cycle, channel)) return;
          const ring = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 28), basic(colour));
          ring.rotation.x = Math.PI / 2;
          ring.position.set(c.x, 0.09, c.z);
          group.add(ring);
        });
      });
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(W + 0.3, 0.02, D + 0.3), basic(0x47d7ff, 0.07));
      group.add(sheet);
      nuclei(group);
      return { group, sheet };
    });

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "One tissue section with its nuclei stained (blue). The nuclear stain stays for the whole experiment and is the landmark for lining images up.",
      "Cycle 1: three antibodies, each carrying a different dye, bind their cells. A picture is taken.",
      "The dyes are bleached or the labels stripped off. The signal goes; the tissue and nuclei remain.",
      "Cycle 2: three more antibodies on the same section, in the same three colours, now meaning different proteins.",
      "Cycle 3. Every extra cycle adds three proteins, and also a chance to lose cells or shift the slide.",
      "The three pictures side by side, lined up by their nuclei: nine proteins for every cell. Colour alone no longer says which protein; the cycle does too.",
    ];
    const labels = ["nuclear stain", "cycle 1: image", "signal removed", "cycle 2: image", "cycle 3: image", "all cycles, registered"];

    let step = 0, age = 0, clock = 0;
    camera.position.set(0, 6.6, 7.6);
    camera.lookAt(0, 0.5, 0);
    return {
      steps,
      period: 4400,
      go(i) {
        step = i; age = 0;
        note.textContent = labels[i];
        const shown = { 1: 0, 3: 1, 4: 2 }[i];
        layers.forEach((l, k) => {
          l.group.visible = i === 5 || k === shown;
          l.group.children.forEach((m) => { if (m !== l.sheet && m.geometry === nucleus) m.visible = i === 5; });
          l.sheet.visible = i === 5;
        });
        section.visible = i !== 5;
      },
      tick(dt, playing) {
        age += dt;
        // at the end the three pictures are set side by side, smaller, so none hides another
        layers.forEach((l, k) => {
          const end = step === 5;
          l.group.position.x = THREE.MathUtils.damp(l.group.position.x, end ? (k - 1) * 3.75 : 0, 3, dt);
          l.group.scale.setScalar(THREE.MathUtils.damp(l.group.scale.x, end ? 0.55 : 1, 3, dt));
        });
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 4.2) * 0.2; }
        return playing || age < 3;
      },
    };
  });
}
