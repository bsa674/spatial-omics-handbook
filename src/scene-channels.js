// Microfluidic barcoding in tissue: channels in one direction deliver barcodes A, crossing channels
// deliver barcodes B, and each crossing ends up with its own pair.
// Drawn with 8 channels each way for legibility; the published devices had 50 (later 100).
import * as THREE from "three";
import { createStage, el } from "./stage.js";

const N = 8, PITCH = 0.7, HALF = (N * PITCH) / 2;
const at = (i) => -HALF + PITCH * (i + 0.5);

export default function channelsScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.3));
    const key = new THREE.DirectionalLight(0xffffff, 1.2);
    key.position.set(3, 8, 5);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);

    const section = new THREE.Mesh(new THREE.BoxGeometry(N * PITCH + 1, 0.12, N * PITCH + 1),
      new THREE.MeshStandardMaterial({ color: 0x6a3b58 }));
    section.position.y = -0.12;
    root.add(section);

    // one set of channels: translucent strips with a coloured liquid that fills along each one
    const length = N * PITCH + 1.4;
    const channels = (alongX, color) => {
      const group = new THREE.Group(), liquid = [];
      for (let i = 0; i < N; i++) {
        const shade = new THREE.Color(color).offsetHSL(0, 0, (i / (N - 1) - 0.5) * 0.34);
        const wall = new THREE.Mesh(new THREE.BoxGeometry(length, 0.22, PITCH * 0.6),
          new THREE.MeshStandardMaterial({ color: 0xbcd0ee, transparent: true, opacity: 0.16, depthWrite: false }));
        const fill = new THREE.Mesh(new THREE.BoxGeometry(length, 0.1, PITCH * 0.5),
          new THREE.MeshBasicMaterial({ color: shade, transparent: true, opacity: 0.6, depthWrite: false }));
        for (const m of [wall, fill]) {
          m.position.set(alongX ? 0 : at(i), 0.1, alongX ? at(i) : 0);
          if (!alongX) m.rotation.y = -Math.PI / 2;
          group.add(m);
        }
        liquid.push(fill);
      }
      root.add(group);
      return { group, liquid, alongX };
    };
    const a = channels(true, 0x47d7ff), b = channels(false, 0xff6bd0);

    // what stays behind in the tissue: stripes of A, stripes of B, then one square per crossing
    const mark = (w, d, color, y) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, d), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 }));
      m.position.y = y;
      root.add(m);
      return m;
    };
    const stripes = Array.from({ length: N }, (_, i) => {
      const m = mark(N * PITCH, PITCH * 0.5, new THREE.Color(0x47d7ff).offsetHSL(0, 0, (i / (N - 1) - 0.5) * 0.34), -0.04);
      m.position.z = at(i);
      return m;
    });
    const pixels = [];
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const m = mark(PITCH * 0.5, PITCH * 0.5, new THREE.Color().setHSL(0.52 + 0.4 * (j / N), 0.8, 0.35 + 0.35 * (i / N)), -0.02);
        m.position.x = at(j);
        m.position.z = at(i);
        m.material.opacity = 1;
        pixels.push(m);
      }
    }
    const chosen = pixels[2 * N + 5];
    const ring = new THREE.Mesh(new THREE.TorusGeometry(PITCH * 0.45, 0.04, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffd84a }));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(chosen.position.x, 0.06, chosen.position.z);
    root.add(ring);

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "A tissue section on a slide. Inside its cells, an enzyme has already cut open DNA and added a short handle to the cut ends.",
      "A chip with parallel channels is clamped on. Each channel carries a different barcode A, which is joined to the handles under it.",
      "The first chip is removed. The tissue now carries stripes: each stripe has one barcode A.",
      "A second chip is clamped with its channels at right angles, each carrying a different barcode B.",
      "Where the two directions crossed, molecules carry both barcodes. Each square is one pixel with its own pair.",
      "After the DNA is collected and sequenced, a read carrying A3 and B6 is placed back at that one crossing (ringed).",
    ];
    const labels = ["section on a slide", "barcodes A (cyan) flow", "stripes of barcode A", "barcodes B (magenta) flow across", "one A and B pair per pixel", "pixel A3, B6"];

    let step = 0, age = 0, clock = 0;
    camera.position.set(0, 7.6, 7.6);
    camera.lookAt(0, -0.3, 0);
    return {
      steps,
      period: 4200,
      go(i) {
        step = i; age = 0;
        note.textContent = labels[i];
        a.group.visible = i === 1;
        b.group.visible = i === 3;
        stripes.forEach((m) => { m.visible = i === 2 || i === 3; });
        pixels.forEach((m) => { m.visible = i >= 4; m.material.opacity = i === 5 && m !== chosen ? 0.25 : 1; m.material.needsUpdate = true; });
        ring.visible = i === 5;
      },
      tick(dt, playing) {
        age += dt;
        const set = step === 1 ? a : step === 3 ? b : null;
        // the liquid enters from one end and fills the channel
        set?.liquid.forEach((m, i) => {
          const f = THREE.MathUtils.clamp(age * 0.7 - i * 0.04, 0.01, 1);
          m.scale.x = f;
          if (set.alongX) m.position.x = -(length * (1 - f)) / 2;
          else m.position.z = -(length * (1 - f)) / 2;
        });
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 4) * 0.2; }
        return playing || age < 2.5;
      },
    };
  });
}
