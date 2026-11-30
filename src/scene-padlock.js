// Padlock probe, ligation, rolling circle amplification and read-out over cycles.
// Shapes are schematic and the colour sequence is invented.
import * as THREE from "three";
import { createStage, dotTexture, el } from "./stage.js";

const YELLOW = 0xffd84a, CYAN = 0x47d7ff, WHITE = 0xffffff;
const CYCLE_COLOURS = [0x6ee7a0, 0xff6bd0, 0x47d7ff];

export default function padlockScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.3));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(3, 6, 8);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);
    const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...extra });
    const tube = (points, radius, material, parent = root, closed = false) => {
      const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, closed), points.length * 6, radius, 10, closed), material);
      parent.add(m);
      return m;
    };
    const rnaAt = (x) => new THREE.Vector3(x, -1.4 + Math.sin(x * 1.3) * 0.16, 0);
    tube(Array.from({ length: 33 }, (_, i) => rnaAt(-5 + i * 0.3125)), 0.11, std(YELLOW));

    // the probe: two arms on the RNA joined by a loop. The gap between the arm ends is where ligase acts.
    const probeMat = std(CYAN);
    const arm = (a, b) => Array.from({ length: 8 }, (_, i) => rnaAt(a + ((b - a) * i) / 7).add(new THREE.Vector3(0, 0.27, 0)));
    const left = arm(-1.5, -0.12), right = arm(0.12, 1.5);
    const probe = new THREE.Group();
    root.add(probe);
    tube(left, 0.09, probeMat, probe);
    tube(right, 0.09, probeMat, probe);
    const loop = [left[0], new THREE.Vector3(-2, -0.2, 0), new THREE.Vector3(-1.4, 1.1, 0), new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(1.4, 1.1, 0), new THREE.Vector3(2, -0.2, 0), right[7]];
    tube(loop, 0.09, probeMat, probe);
    const seal = new THREE.Group();
    probe.add(seal);
    tube([left[7], rnaAt(0).add(new THREE.Vector3(0, 0.27, 0)), right[0]], 0.095, std(WHITE, { emissive: 0x777777 }), seal);

    // the amplified product: many copies of the circle in one tangled ball, attached above the circle
    const ball = new THREE.Group();
    ball.position.set(0, 3.15, 0);
    root.add(ball);
    const tangle = [];
    for (let i = 0; i < 420; i++) {
      const t = i / 420;
      const r = 0.95 + 0.25 * Math.sin(i * 0.61);
      tangle.push(new THREE.Vector3(r * Math.sin(i * 0.37) * Math.cos(i * 0.11), r * Math.cos(i * 0.37) * 0.85, r * Math.sin(i * 0.37) * Math.sin(i * 0.11)).multiplyScalar(0.6 + 0.4 * Math.sin(t * Math.PI)));
    }
    const strand = tube(tangle, 0.035, std(0x2a8fb8), ball);
    const total = strand.geometry.index.count;
    // the new strand stays joined to the circle it was copied from
    tube([new THREE.Vector3(0, -1.65, 0), new THREE.Vector3(0.12, -1.25, 0), new THREE.Vector3(0, -0.7, 0)], 0.035, std(0x2a8fb8), ball);

    const dotGeo = new THREE.SphereGeometry(0.1, 12, 8);
    const labelMat = std(CYCLE_COLOURS[0], { emissive: CYCLE_COLOURS[0], emissiveIntensity: 0.6 });
    const labels = new THREE.Group();
    ball.add(labels);
    for (let i = 5; i < 420; i += 11) {
      const m = new THREE.Mesh(dotGeo, labelMat);
      m.position.copy(tangle[i]);
      labels.add(m);
    }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 }));
    halo.scale.setScalar(4.2);
    ball.add(halo);

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "A messenger RNA in the tissue section (yellow).",
      "A padlock probe (cyan) lands. Its two ends pair with neighbouring stretches of the RNA, and its middle loops away.",
      "A ligase joins the two ends into a closed circle (white join). A poorly matched probe is unlikely to be closed.",
      "Rolling circle amplification: a polymerase goes round and round the circle, spinning out one long strand with many copies, which folds into a small ball.",
      "Fluorescent probes bind every copy at once, so one original RNA becomes a bright spot that a microscope can see.",
      "The label is removed and others are added in the next cycle. The order of colours at one spot identifies the gene. This sequence is invented.",
    ];
    const names = ["target RNA", "probe binds", "ligation", "amplification", "detection", "read-out cycles"];

    let step = 0, age = 0, clock = 0, cycle = -1;
    camera.position.set(0, 1.5, 13.6);
    camera.lookAt(0, 0.95, 0);
    const setCycle = (c) => {
      cycle = c;
      labelMat.color.set(CYCLE_COLOURS[c]);
      labelMat.emissive.set(CYCLE_COLOURS[c]);
      halo.material.color.set(CYCLE_COLOURS[c]);
      note.textContent = step === 5 ? `${names[step]} · cycle ${c + 1} of ${CYCLE_COLOURS.length}: ${["green", "magenta", "cyan"][c]}` : names[step];
    };
    return {
      steps,
      period: 5000,
      go(i) {
        step = i; age = 0; clock = 0;
        probe.visible = i >= 1;
        seal.visible = i >= 2;
        ball.visible = i >= 3;
        labels.visible = halo.visible = i >= 4;
        strand.geometry.setDrawRange(0, i === 3 ? 0 : total);
        setCycle(0);
      },
      tick(dt, playing) {
        age += dt;
        probe.position.y = THREE.MathUtils.damp(probe.position.y, step === 1 && age < 0.15 ? 1.2 : 0, 4, dt);
        if (step === 3) {
          const grown = Math.min(1, age / 2.6);
          strand.geometry.setDrawRange(0, Math.floor((total * grown) / 3) * 3);
        }
        if (step === 5) {
          if (playing) clock += dt;
          const c = Math.floor(clock / 1.5) % CYCLE_COLOURS.length;
          if (c !== cycle) { setCycle(c); return true; }
        }
        if (playing) root.rotation.y = Math.sin(performance.now() / 4200) * 0.22;
        return playing || age < 3;
      },
    };
  });
}
