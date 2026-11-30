// The same cells moved through a droplet experiment: tissue, suspension, droplets, groups.
// The point is that colour (identity) survives and position does not.
import * as THREE from "three";
import { createStage, el } from "./stage.js";

const KINDS = [
  { name: "type A", colour: 0x47d7ff },
  { name: "type B", colour: 0x6ee7a0 },
  { name: "rare type C", colour: 0xffd84a },
];

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function dissociationScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(17);
    const spread = (a) => (rand() - 0.5) * 2 * a;
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(4, 6, 8);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);

    // tissue: a slab with a layer of A on top, B below, and a small nest of C
    const cells = [];
    for (let row = 0; row < 6; row++) {
      for (let col = 0; col < 12; col++) {
        const x = (col - 5.5) * 0.72 + spread(0.12), y = (2.5 - row) * 0.72 + spread(0.12);
        const kind = (x - 1.5) ** 2 + (y + 0.7) ** 2 < 0.85 ? 2 : row < 2 ? 0 : 1;
        cells.push({ kind, home: new THREE.Vector3(x, y, spread(0.35)) });
      }
    }
    const loose = cells.map(() => new THREE.Vector3(spread(4.6), spread(2.8), spread(1.8)));
    // droplets: a grid in a shuffled order, so neighbours in tissue end up apart
    const order = cells.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const drops = cells.map(() => null);
    order.forEach((cell, slot) => { drops[cell] = new THREE.Vector3((slot % 12 - 5.5) * 0.78, (2.5 - Math.floor(slot / 12)) * 0.78, 0); });
    // clusters: grouped by type only
    const count = [0, 0, 0];
    const grouped = cells.map((c) => {
      const n = count[c.kind]++;
      const r = 0.21 * Math.sqrt(n), a = n * 2.4;
      return new THREE.Vector3([-3.1, 0.9, 3.7][c.kind] + Math.cos(a) * r, [0.7, -0.6, 0.9][c.kind] + Math.sin(a) * r, spread(0.2));
    });
    const places = [cells.map((c) => c.home), loose, drops, grouped];

    const ball = new THREE.SphereGeometry(0.29, 20, 14);
    const shell = new THREE.SphereGeometry(0.38, 18, 12);
    const shellMat = new THREE.MeshStandardMaterial({ color: 0xbcd3ff, transparent: true, opacity: 0.16, depthWrite: false });
    const meshes = cells.map((c) => {
      const m = new THREE.Mesh(ball, new THREE.MeshStandardMaterial({ color: KINDS[c.kind].colour, roughness: 0.5 }));
      m.position.copy(c.home);
      m.add(new THREE.Mesh(shell, shellMat));
      const bead = new THREE.Mesh(ball, new THREE.MeshStandardMaterial({ color: 0xffffff }));
      bead.scale.setScalar(0.28);
      bead.position.set(0.24, -0.2, 0.24);
      m.add(bead);
      root.add(m);
      return m;
    });

    const note = el("div", { className: "overlay" });
    view.append(note);
    const totals = KINDS.map((k, i) => `${cells.filter((c) => c.kind === i).length} ${k.name}`);
    const steps = [
      `Cells in place in a tissue: ${totals.join(", ")}. Type A forms an upper layer. The rare cells sit together in one nest.`,
      "Dissociation. Enzymes and force break the tissue into a suspension of loose cells. The arrangement is gone from this moment.",
      "Each cell is enclosed in a droplet with a barcoded bead. The barcode will say which droplet a molecule came from.",
      "Analysis groups cells with similar gene expression. All three types are found, including the rare one.",
      "The tissue again, for comparison. Nothing in the single-cell data says that there was an upper layer or a nest.",
    ];
    const labels = ["tissue", "suspension", "droplets", "clusters (groups by similarity, not by place)", "what was lost"];

    let step = 0, age = 0, clock = 0;
    camera.position.set(0, 0.6, 11);
    camera.lookAt(0, 0, 0);
    return {
      steps,
      period: 4400,
      go(i) { step = i; age = 0; note.textContent = `${labels[i]} · cyan: A · green: B · yellow: rare C`; },
      tick(dt, playing) {
        age += dt;
        const to = places[step % 4];
        meshes.forEach((m, i) => {
          m.position.x = THREE.MathUtils.damp(m.position.x, to[i].x, 3.5, dt);
          m.position.y = THREE.MathUtils.damp(m.position.y, to[i].y, 3.5, dt);
          m.position.z = THREE.MathUtils.damp(m.position.z, to[i].z, 3.5, dt);
          for (const part of m.children) part.visible = step === 2;
        });
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 3) * 0.22; }
        return playing || age < 2.5;
      },
    };
  });
}
