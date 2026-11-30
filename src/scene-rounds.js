// Hero scene: molecules in one cell blink across 16 imaging rounds; their on/off history is the barcode.
import * as THREE from "three";
import { createStage, dotTexture, el } from "./stage.js";
import { mhd4Codebook, decode, bitString, N } from "./code.js";

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function roundsScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(7);
    const book = mhd4Codebook();
    const genes = [3, 17, 29, 44, 58, 71, 90, 112].map((w, i) => ({ word: book[w], index: w, name: `Gene ${"ABCDEFGH"[i]}` }));
    const colours = [0x47d7ff, 0xffd84a, 0xff6bd0, 0x6ee7a0, 0xff9f5a, 0xb69cff, 0xffffff, 0x7fa8ff];
    camera.position.set(0, 1.6, 11.5);

    const cell = new THREE.Group();
    scene.add(cell);
    const shell = (rx, ry, rz, colour, opacity, x = 0) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 4),
        new THREE.MeshBasicMaterial({ color: colour, wireframe: true, transparent: true, opacity }));
      m.scale.set(rx, ry, rz);
      m.position.x = x;
      cell.add(m);
    };
    shell(5.2, 3.1, 3.4, 0x6b83a6, 0.09);
    shell(1.5, 1.2, 1.3, 0x3a5cff, 0.3, -1.1);

    // Molecules in the cytoplasm
    const COUNT = 70;
    const mol = [];
    while (mol.length < COUNT) {
      const p = new THREE.Vector3((rand() - 0.5) * 9.6, (rand() - 0.5) * 5.4, (rand() - 0.5) * 6);
      const inCell = (p.x / 4.9) ** 2 + (p.y / 2.8) ** 2 + (p.z / 3.1) ** 2 < 1;
      const inNucleus = ((p.x + 1.1) / 1.6) ** 2 + (p.y / 1.3) ** 2 + (p.z / 1.4) ** 2 < 1;
      if (!inCell || inNucleus || mol.some((m) => m.p.distanceTo(p) < 0.55)) continue;
      mol.push({ p, gene: Math.floor(rand() * genes.length), flip: -1 });
    }
    // The tracked molecule (index 0) misses one of its four signals, to show error correction.
    mol[0].p.set(2.1, 0.5, 2.0);
    const ones = [...bitString(genes[mol[0].gene].word)].flatMap((b, i) => (b === "1" ? [i] : []));
    mol[0].flip = ones[2];
    const measured = (m) => genes[m.gene].word ^ (m.flip >= 0 ? 1 << m.flip : 0);

    const tex = dotTexture();
    const sprites = mol.map((m) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      s.position.copy(m.p);
      cell.add(s);
      return s;
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 8, 40), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    ring.position.copy(mol[0].p);
    cell.add(ring);

    const readout = el("div", { className: "overlay" });
    view.append(readout);

    const steps = [
      "Before imaging. Each dot is one RNA molecule fixed in place inside a cell. Under a normal microscope they are invisible and anonymous. The ring marks one molecule we will follow.",
    ];
    for (let r = 0; r < N; r++) {
      const lit = (measured(mol[0]) >> r) & 1;
      const note = r === mol[0].flip ? " It should have lit here but did not: a read-out error." : "";
      steps.push(`Round ${r + 1} of ${N}. Fluorescent molecules light every RNA whose barcode has a 1 in position ${r + 1}. The ringed molecule is ${lit ? "on" : "off"}.${note}`);
    }
    const result = decode(measured(mol[0]), book);
    steps.push(`Decoding. The ringed molecule read ${bitString(measured(mol[0]))}. No gene has exactly that word, but ${genes[mol[0].gene].name} differs by one bit only, so it is corrected and called. Every spot now takes its gene's colour.`);

    let step = 0, glow = 0;
    const paint = () => {
      const r = step - 1;
      const decoding = step === N + 1;
      mol.forEach((m, i) => {
        const on = !decoding && r >= 0 && (measured(m) >> r) & 1;
        const mat = sprites[i].material;
        mat.color.set(decoding ? colours[m.gene] : on ? 0xffd84a : 0x5b6b85);
        mat.opacity = decoding || on ? 1 : 0.5;
        sprites[i].userData.size = decoding ? 0.55 : on ? 0.85 : i === 0 ? 0.5 : 0.24;
      });
      const seen = Math.max(0, Math.min(step, N));
      const word = [...bitString(measured(mol[0]))].map((b, i) => (i < seen ? b : "·")).join("");
      readout.textContent = `ringed molecule: ${word}` + (decoding ? `  →  ${genes[mol[0].gene].name} (${result.kind}, 1 bit)` : "");
    };

    return {
      steps,
      period: 1500,
      go(i) { step = i; glow = 0; paint(); },
      tick(dt, playing) {
        glow = Math.min(1, glow + dt * 4);
        sprites.forEach((s) => {
          const target = s.userData.size ?? 0.24;
          s.scale.setScalar(THREE.MathUtils.damp(s.scale.x, target, 12, dt));
        });
        if (playing) cell.rotation.y = Math.sin((performance.now() / 1000) * 0.25) * 0.22;
        ring.quaternion.copy(camera.quaternion).premultiply(cell.quaternion.clone().invert());
        return playing || glow < 1;
      },
    };
  });
}
