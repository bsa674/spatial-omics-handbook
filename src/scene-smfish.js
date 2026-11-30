// smFISH tiling: many singly labelled probes on one RNA, against one stray probe elsewhere.
// Shapes are schematic. Which probes bind is a random draw at an invented probability of 0.6;
// the bright final spot reflects the dyes drawn; the faint one is lifted above true proportion to be visible.
import * as THREE from "three";
import { createStage, dotTexture, el } from "./stage.js";

const SITES = 48, P = 0.6;
const YELLOW = 0xffd84a, CYAN = 0x47d7ff, GREY = 0x8ea0bd;

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function smfishScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(29);
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.3));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(3, 6, 8);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);
    const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...extra });
    const tube = (curve, radius, material) => {
      const m = new THREE.Mesh(new THREE.TubeGeometry(curve, 240, radius, 10), material);
      root.add(m);
      return m;
    };

    // the target RNA, folded into a loose bundle; a second RNA nearby is the wrong target
    const target = new THREE.CatmullRomCurve3(Array.from({ length: 15 }, (_, i) =>
      new THREE.Vector3(-3.4 + Math.sin(i * 1.15) * 1.7 + i * 0.03, Math.cos(i * 0.82) * 1.5 + (i % 2) * 0.25, Math.sin(i * 0.57) * 1.1)));
    const other = new THREE.CatmullRomCurve3(Array.from({ length: 7 }, (_, i) =>
      new THREE.Vector3(2.1 + i * 0.55, Math.sin(i * 1.3) * 0.7 - 0.3, Math.cos(i) * 0.4)));
    const targetMat = std(YELLOW), otherMat = std(GREY);
    tube(target, 0.06, targetMat);
    tube(other, 0.06, otherMat);

    const bodyMat = std(0xe8edf5);
    const dyeMat = std(CYAN, { emissive: CYAN, emissiveIntensity: 0.8 });
    const dye = new THREE.SphereGeometry(0.085, 12, 8);
    const probe = (curve, t, half) => {
      const g = new THREE.Group();
      const points = [-half, 0, half].map((d) => curve.getPointAt(t + d).add(new THREE.Vector3(0, 0.12, 0)));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 8, 0.05, 8), bodyMat));
      const light = new THREE.Mesh(dye, dyeMat);
      light.position.copy(points[2]).add(new THREE.Vector3(0, 0.1, 0));
      g.add(light);
      root.add(g);
      return { g, away: new THREE.Vector3((rand() - 0.5) * 5, 2.2 + rand() * 1.8, (rand() - 0.5) * 3) };
    };
    const probes = Array.from({ length: SITES }, (_, i) => ({ ...probe(target, (i + 0.5) / SITES, 0.0065), bound: rand() < P }));
    const bound = probes.filter((p) => p.bound).length;
    const stray = probe(other, 0.5, 0.045);

    const centre = (curve) => {
      const v = new THREE.Vector3();
      for (let i = 0; i <= 50; i++) v.add(curve.getPointAt(i / 50));
      return v.divideScalar(51);
    };
    const spot = (position, dyes) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), color: CYAN, transparent: true, depthTest: false, blending: THREE.AdditiveBlending }));
      s.position.copy(position);
      s.scale.setScalar(2.6); // both spots the same size: each is blurred by the same lens
      s.material.opacity = Math.max(0.16, dyes / bound);
      root.add(s);
      return s;
    };
    const spots = [spot(centre(target), bound), spot(other.getPointAt(0.5), 1)];

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "Two RNA molecules inside a fixed cell. We want to see the yellow one. The grey one is a different RNA.",
      `${SITES} short probes are designed to lie side by side along the target. Each carries a single dye.`,
      `Not every probe finds its place. In this draw ${bound} of ${SITES} bind (each with an invented chance of 0.6). The molecule still carries many dyes.`,
      "One probe also sticks to the wrong RNA. It brings just one dye.",
      `Through the lens each cluster is a blurred spot of the same size. One has ${bound} dyes and the other has 1, so a brightness threshold separates them. The faint spot is drawn brighter than true proportion so you can see it.`,
    ];
    const labels = ["two RNA molecules", "probes approach", `${bound} of ${SITES} probes bound`, "one stray probe", "what the camera records"];

    let step = 0, age = 0, clock = 0;
    camera.position.set(0, 1.2, 12.6);
    camera.lookAt(0, 0.2, 0);
    return {
      steps,
      period: 4600,
      go(i) {
        step = i; age = 0;
        note.textContent = labels[i];
        for (const p of probes) p.g.visible = i >= 1 && i < 4 && (i === 1 || p.bound);
        stray.g.visible = i === 3;
        spots.forEach((s) => { s.visible = i === 4; });
        targetMat.visible = otherMat.visible = i < 4;
      },
      tick(dt, playing) {
        age += dt;
        probes.forEach((p, k) => {
          // in step 2 they hover above their sites, in later steps they sit on the RNA
          const hover = step === 1 ? Math.max(0.12, 1 - age / 2.6 - (k % 6) * 0.02) : 0;
          p.g.position.copy(p.away).multiplyScalar(hover);
        });
        stray.g.position.copy(stray.away).multiplyScalar(step === 3 ? Math.max(0, 1 - age / 1.6) : 0);
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 4.2) * 0.16; }
        return playing || age < 3;
      },
    };
  });
}
