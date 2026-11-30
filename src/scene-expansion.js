// Expansion microscopy: the sample swells 3.3-fold in each direction, so two molecules the lens
// could not separate move far enough apart. Assumes a 300 nm lens and a 150 nm starting gap, as in
// the chapter's worked numbers; one scene unit stands for 300 nm.
import * as THREE from "three";
import { createStage, dotTexture, el } from "./stage.js";

const FACTOR = 3.3, SIDE = 1.9, GAP = 0.5;
const YELLOW = 0xffd84a, CYAN = 0x47d7ff;

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function expansionScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(41);
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.4));
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(3, 6, 8);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);

    const cube = new THREE.BoxGeometry(SIDE, SIDE, SIDE);
    const edges = new THREE.EdgesGeometry(cube);
    const sample = new THREE.Mesh(cube, new THREE.MeshStandardMaterial({ color: 0xd9709f, transparent: true, opacity: 0.12, depthWrite: false }));
    sample.add(new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xd9709f })));
    root.add(sample);
    // outline of the size it started at
    const original = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({ color: 0xffffff }));
    root.add(original);

    // the gel: a mesh of threads through the specimen
    const threads = [];
    const n = 4, h = SIDE / 2;
    for (let i = 0; i <= n; i++) {
      for (let j = 0; j <= n; j++) {
        const a = -h + (SIDE * i) / n, b = -h + (SIDE * j) / n;
        threads.push(-h, a, b, h, a, b, a, -h, b, a, h, b, a, b, -h, a, b, h);
      }
    }
    const meshGeo = new THREE.BufferGeometry();
    meshGeo.setAttribute("position", new THREE.Float32BufferAttribute(threads, 3));
    const gel = new THREE.LineSegments(meshGeo, new THREE.LineBasicMaterial({ color: 0x93a0b3, transparent: true, opacity: 0.35 }));
    root.add(gel);

    // anchored molecules: the pair we care about, and a few others that move with the gel
    const sphere = new THREE.SphereGeometry(0.08, 14, 10);
    const homes = [new THREE.Vector3(-GAP / 2, 0, 0), new THREE.Vector3(GAP / 2, 0, 0),
      ...Array.from({ length: 9 }, () => new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).multiplyScalar(SIDE * 0.9))];
    const molecules = homes.map((home, i) => {
      const colour = i < 2 ? YELLOW : CYAN;
      const m = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({ color: colour, emissive: colour, emissiveIntensity: 0.5 }));
      root.add(m);
      return { m, home };
    });
    // the same pair as the lens records it: each blurred to the same width
    const map = dotTexture();
    const blurs = [0, 1].map(() => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, color: YELLOW, transparent: true, depthTest: false, blending: THREE.AdditiveBlending, opacity: 0.85 }));
      s.scale.setScalar(2);
      root.add(s);
      return s;
    });

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "Two RNA molecules 150 nm apart, seen through a lens that resolves about 300 nm. Their blurs overlap into a single spot.",
      "A swellable gel is formed right through the specimen, and the molecules are chemically tied to its threads.",
      `The tissue is digested so it can stretch, and water swells the gel about ${FACTOR}-fold in every direction. The white outline marks the starting size.`,
      "The same lens again. The molecules are now about 500 nm apart, so two spots appear. The microscope did not change.",
      `The price: ${FACTOR} × ${FACTOR} × ${FACTOR} is about ${Math.round(FACTOR ** 3)} times the volume to image.`,
    ];
    const labels = ["through the lens: one spot", "gel and anchoring", "swelling", "through the lens: two spots", "more volume to image"];

    let step = 0, age = 0, clock = 0, scale = 1;
    camera.position.set(0, 4.4, 14);
    camera.lookAt(0, 0, 0);
    return {
      steps,
      period: 4600,
      go(i) {
        step = i; age = 0;
        if (i < 2) scale = 1;
        note.textContent = labels[i];
        gel.visible = i >= 1 && i !== 3;
        original.visible = i === 2 || i === 4;
      },
      tick(dt, playing) {
        age += dt;
        const goal = step < 2 ? 1 : FACTOR;
        scale = THREE.MathUtils.damp(scale, goal, 2, dt);
        sample.scale.setScalar(scale);
        gel.scale.setScalar(scale);
        const lens = step === 0 || step === 3;
        molecules.forEach(({ m, home }, i) => {
          m.position.copy(home).multiplyScalar(scale);
          m.visible = !lens;
          if (i < 2) { blurs[i].position.copy(m.position); blurs[i].visible = lens; }
        });
        // face the pair squarely when looking through the lens
        if (playing) clock += dt;
        root.rotation.y = lens ? 0 : Math.sin(clock / 3.5) * 0.35;
        return playing || age < 3.5;
      },
    };
  });
}
