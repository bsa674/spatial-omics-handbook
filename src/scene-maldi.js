// Mass spectrometry imaging: a matrix-coated section, a laser rastering it, one spectrum per pixel,
// and one image per chosen mass. The three molecules and their distributions are invented.
import * as THREE from "three";
import { createStage, dotTexture, el } from "./stage.js";

const NX = 12, NZ = 10, CELL = 0.3;
const COLOURS = [0xffd84a, 0xff6bd0, 0x47d7ff];

export default function maldiScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.4));
    const root = new THREE.Group();
    scene.add(root);
    const basic = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });

    // intensity of each molecule at a pixel (an oval "organ" with a core, a rim and one side)
    const amounts = (i, j) => {
      const r = Math.hypot((i - 5.5) / 5.6, (j - 4.5) / 4.6);
      if (r > 1) return [0.04, 0.04, 0.04];
      return [r < 0.5 ? 1 : 0.12, r > 0.6 ? 0.9 : 0.1, i > 5 ? 0.35 + 0.1 * (i - 5) : 0.1];
    };
    const at = (i, j, x0, y) => new THREE.Vector3(x0 + (i - (NX - 1) / 2) * CELL, y, (j - (NZ - 1) / 2) * CELL);
    const tile = new THREE.BoxGeometry(CELL * 0.92, 0.07, CELL * 0.92);
    const SECTION = -3, IMAGES = 2.9;

    const pixels = [], layers = COLOURS.map(() => new THREE.Group());
    layers.forEach((g) => root.add(g));
    const matrix = new THREE.Group();
    root.add(matrix);
    const crystal = new THREE.OctahedronGeometry(0.055);
    for (let j = 0; j < NZ; j++) {
      for (let i = 0; i < NX; i++) {
        const inside = Math.hypot((i - 5.5) / 5.6, (j - 4.5) / 4.6) <= 1;
        const tissue = new THREE.Mesh(tile, basic(inside ? 0x9a5a78 : 0x223048));
        tissue.position.copy(at(i, j, SECTION, 0));
        root.add(tissue);
        const c = new THREE.Mesh(crystal, basic(0xe8edf5, 0.75));
        c.position.copy(at(i, j, SECTION, 0.1));
        matrix.add(c);
        const values = amounts(i, j);
        const tiles = values.map((v, k) => {
          const m = new THREE.Mesh(tile, basic(new THREE.Color(0x141b27).lerp(new THREE.Color(COLOURS[k]), v)));
          m.position.copy(at(i, j, IMAGES, 0));
          layers[k].add(m);
          return m;
        });
        pixels.push({ values, tiles, top: at(i, j, SECTION, 0.1), crystal: c });
      }
    }

    // the spectrum of the current pixel: three peaks
    const bar = new THREE.BoxGeometry(0.22, 1, 0.22).translate(0, 0.5, 0);
    const peaks = COLOURS.map((colour, k) => {
      const m = new THREE.Mesh(bar, basic(colour));
      m.position.set(-0.5 + k * 0.5, 0.4, -0.6);
      root.add(m);
      return m;
    });
    const axis = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.03, 0.05), basic(0x93a0b3));
    axis.position.set(0, 0.38, -0.6);
    root.add(axis);

    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), basic(0x6ee7a0));
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: 0x6ee7a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    flash.scale.setScalar(0.8);
    root.add(beam, flash);

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "A tissue section on a slide (left), coated with matrix crystals that absorb laser light and help molecules fly.",
      "The laser hits one pixel. The instrument records a whole spectrum there: a peak for each mass it detects (middle).",
      "The laser steps across the section, one spectrum per pixel. No antibody or probe is involved.",
      "Choose one mass and colour every pixel by the height of its peak: that is an ion image. Here, three masses give three pictures.",
    ];
    const labels = ["matrix-coated section", "one pixel, one spectrum", "raster", "one image per mass"];

    const sample = 4 * NX + 4;
    let step = 0, age = 0, done = 0, clock = 0;
    camera.position.set(0, 6.6, 9.4);
    camera.lookAt(0, 0.3, 0);
    const paint = (count) => pixels.forEach((p, n) => {
      p.crystal.visible = n >= count;
      p.tiles.forEach((t) => { t.visible = n < count; });
    });
    return {
      steps,
      period: 5200,
      go(i) {
        step = i; age = 0;
        note.textContent = labels[i];
        done = i === 3 ? pixels.length : i === 1 ? sample + 1 : 0;
        paint(done);
        if (i === 1) pixels.forEach((p, n) => { p.crystal.visible = n !== sample; p.tiles.forEach((t) => { t.visible = false; }); });
        peaks.forEach((m) => { m.visible = i === 1 || i === 2; });
        axis.visible = i === 1 || i === 2;
      },
      tick(dt, playing) {
        age += dt;
        if (step === 2) {
          const count = Math.min(pixels.length, Math.floor(age * 30));
          if (count !== done) { done = count; paint(count); }
        }
        const current = step === 2 ? Math.min(pixels.length - 1, done) : sample;
        const p = pixels[current];
        const firing = step === 1 || (step === 2 && done < pixels.length);
        beam.visible = flash.visible = firing;
        if (firing) {
          const from = new THREE.Vector3(-4.6, 3, 1.4);
          beam.position.copy(from).add(p.top).multiplyScalar(0.5);
          beam.scale.y = from.distanceTo(p.top);
          beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), p.top.clone().sub(from).normalize());
          flash.position.copy(p.top);
        }
        peaks.forEach((m, k) => { m.scale.y = THREE.MathUtils.damp(m.scale.y, p.values[k] * 1.5 + 0.02, 12, dt); });
        layers.forEach((g, k) => {
          g.position.y = THREE.MathUtils.damp(g.position.y, step === 3 ? k * 1.15 - 0.4 : 0, 3, dt);
          g.visible = step === 3 || k === 0;
        });
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 4.5) * 0.12; }
        return playing || age < (step === 2 ? 4.5 : 3);
      },
    };
  });
}
