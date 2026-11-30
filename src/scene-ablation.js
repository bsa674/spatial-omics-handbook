// Imaging mass cytometry: a laser removes one spot at a time, the metal ions fly down a time-of-flight
// tube, and each spot becomes one pixel. Flight speeds are exaggerated; the pattern is invented.
import * as THREE from "three";
import { createStage, dotTexture, el } from "./stage.js";

const N = 9, CELL = 0.36;
const METALS = [0xffd84a, 0xff6bd0, 0x47d7ff];   // light, middle, heavy

export default function ablationScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.4));
    const root = new THREE.Group();
    scene.add(root);
    const basic = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, depthWrite: opacity === 1 });

    // which metal-tagged antibody sits at each point of the stained section
    const kind = (i, j) => (Math.hypot(i - 2.5, j - 2.5) < 2.3 ? 0 : Math.abs(i - j + 1) < 1.5 ? 1 : i > 4 && j > 3 ? 2 : -1);
    const at = (i, j, x0) => new THREE.Vector3(x0 + (i - (N - 1) / 2) * CELL, 0, (j - (N - 1) / 2) * CELL);
    const SECTION = -3.2, PICTURE = 3.2;
    const tile = new THREE.BoxGeometry(CELL * 0.92, 0.08, CELL * 0.92);
    const spots = [];
    for (let j = 0; j < N; j++) {
      for (let i = 0; i < N; i++) {
        const k = kind(i, j);
        const tissue = new THREE.Mesh(tile, basic(0xd9709f, 0.3));
        tissue.position.copy(at(i, j, SECTION));
        const tag = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), basic(k < 0 ? 0x5b6678 : METALS[k]));
        tag.position.copy(at(i, j, SECTION)).setY(0.1);
        const pixel = new THREE.Mesh(tile, basic(k < 0 ? 0x223048 : METALS[k]));
        pixel.position.copy(at(i, j, PICTURE));
        root.add(tissue, tag, pixel);
        spots.push({ tissue, tag, pixel, k });
      }
    }

    // the flight tube, with a detector at the top
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 3.6, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x93a0b3, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }));
    tube.position.set(0, 1.8, 0);
    const detector = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.12, 24), basic(0xe8edf5));
    detector.position.set(0, 3.65, 0);
    root.add(tube, detector);

    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), basic(0x6ee7a0));
    root.add(beam);
    const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: 0x6ee7a0, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    flash.scale.setScalar(0.9);
    root.add(flash);
    const ions = METALS.map((colour) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), basic(colour));
      root.add(m);
      return m;
    });

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "Left: a section stained with antibodies that carry metals (three colours stand for three metals). Right: the picture, still empty.",
      "A laser pulse removes one small spot of tissue, tags and all.",
      "The material is turned into ions that fly up a tube. Lighter ions arrive first, so arrival time tells the metals apart.",
      "Spot by spot, the counts of each metal become one pixel. The picture builds up while the tissue is used up.",
      "The finished image: one channel per metal, from a single staining. Where the laser has been, nothing is left to measure again.",
    ];
    const labels = ["stained section", "ablate one spot", "time of flight", "raster, pixel by pixel", "finished: section consumed"];

    const target = spots.findIndex((s) => s.k === 0);
    let step = 0, age = 0, done = 0;
    camera.position.set(0, 6.4, 10.6);
    camera.lookAt(0, 0.7, 0);
    const paint = (count) => spots.forEach((s, n) => {
      const eaten = n < count;
      s.tissue.visible = s.tag.visible = !eaten;
      s.pixel.material.color.set(eaten && s.k >= 0 ? METALS[s.k] : 0x223048);
    });
    return {
      steps,
      period: 5200,
      go(i) {
        step = i; age = 0;
        note.textContent = labels[i];
        done = i === 4 ? spots.length : 0;
        paint(i === 1 || i === 2 ? target + 1 : done);
        if (i === 1 || i === 2) spots.forEach((s, n) => { if (n < target) { s.tissue.visible = s.tag.visible = true; s.pixel.material.color.set(0x223048); } });
      },
      tick(dt, playing) {
        age += dt;
        const count = step === 3 ? Math.min(spots.length, Math.floor(age * 22)) : 0;
        if (step === 3 && count !== done) { done = count; paint(count); }
        const current = step === 3 ? Math.min(spots.length - 1, done) : target;
        const where = spots[current].tag.position;
        const firing = step === 1 || (step === 3 && done < spots.length);
        beam.visible = flash.visible = firing;
        if (firing) {
          const from = new THREE.Vector3(-3.2, 3.2, 1.6), mid = from.clone().add(where).multiplyScalar(0.5);
          beam.position.copy(mid);
          beam.scale.y = from.distanceTo(where);
          beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), where.clone().sub(from).normalize());
          flash.position.copy(where);
        }
        ions.forEach((ion, k) => {
          ion.visible = step === 2;
          if (step !== 2) return;
          // same energy, different mass: the lighter ion is faster
          const t = Math.min(1, (age % 3.2) / (1.4 + k * 0.55));
          ion.position.set((k - 1) * 0.24, 0.1 + 3.4 * t, 0);
        });
        return playing || age < (step === 3 ? 4.5 : 3.4);
      },
    };
  });
}
