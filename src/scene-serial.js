// Serial sections: a block with a slanting vessel is cut, the slices land turned and shifted, and
// are then aligned in two ways. Matching the outlines restores the slant; centring the vessel in
// every slice removes it. The block is invented.
import * as THREE from "three";
import { createStage, el, reducedMotion } from "./stage.js";

const N = 7, GAP = 0.42;
// a lopsided outline, so that each slice has only one way to fit
const OUTLINE = [[-1.9, -1.2], [0.6, -1.45], [1.9, -0.5], [1.5, 1.1], [-0.2, 1.5], [-1.7, 0.7]];
// where the vessel passes through each slice: it runs at a slant
const vessel = (i) => [-1.0 + (1.9 * i) / (N - 1), -0.35 + 0.5 * Math.sin((i / (N - 1)) * Math.PI)];

export default function serialScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.5));
    const key = new THREE.DirectionalLight(0xffffff, 1.0);
    key.position.set(3, 8, 5);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);

    let seed = 5;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

    const shape = new THREE.Shape(OUTLINE.map(([x, z]) => new THREE.Vector2(x, z)));
    const flat = new THREE.ShapeGeometry(shape);
    flat.rotateX(Math.PI / 2);
    const edge = new THREE.BufferGeometry().setFromPoints(OUTLINE.map(([x, z]) => new THREE.Vector3(x, 0, z)));

    const slices = Array.from({ length: N }, (_, i) => {
      const slice = new THREE.Group();
      const plate = new THREE.Mesh(flat, new THREE.MeshStandardMaterial({
        color: 0x3a5a86, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false }));
      slice.add(plate, new THREE.LineLoop(edge, new THREE.LineBasicMaterial({ color: 0xbcd0ee })));
      const [vx, vz] = vessel(i);
      const hole = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 10, 28), new THREE.MeshStandardMaterial({ color: 0xff6bd0 }));
      hole.rotation.x = Math.PI / 2;
      hole.position.set(vx, 0, vz);
      slice.add(hole);
      root.add(slice);
      return { group: slice, hole: [vx, vz], turn: (random() - 0.5) * 2.4, shift: [(random() - 0.5) * 1.4, (random() - 0.5) * 1.4] };
    });

    // line through the vessel centres, as the reconstruction would show it
    const path = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xffd84a }));
    root.add(path);

    const note = el("div", { className: "overlay" });
    view.append(note);

    // target position of every slice for a step
    const target = (s, i, step) => {
      const y = (i - (N - 1) / 2) * (step === 0 ? 0.2 : GAP);
      if (step === 2) return { y, turn: s.turn, x: s.shift[0], z: s.shift[1] };
      if (step === 3) return { y, turn: s.turn * 0.25, x: (i % 2 ? 0.32 : -0.32), z: (i % 3 - 1) * 0.18 };
      if (step === 5) return { y, turn: 0, x: -s.hole[0], z: -s.hole[1] };
      return { y, turn: 0, x: 0, z: 0 };
    };

    let step = 0;
    const place = (blend) => {
      let still = true;
      const points = slices.map((s, i) => {
        const t = target(s, i, step), g = s.group;
        const move = (from, to) => {
          if (Math.abs(to - from) > 0.002) still = false;
          return from + (to - from) * blend;
        };
        g.position.set(move(g.position.x, t.x), move(g.position.y, t.y), move(g.position.z, t.z));
        g.rotation.y = move(g.rotation.y, t.turn);
        return new THREE.Vector3(s.hole[0], 0, s.hole[1]).applyEuler(g.rotation).add(g.position);
      });
      path.geometry.setFromPoints(points);
      return !still;
    };

    const draw = (next) => {
      step = next;
      path.visible = step > 0;
      note.textContent = step < 2 ? "ring = vessel cut across" : step === 2 ? "as mounted: turned and shifted"
        : step === 3 ? "roughly aligned" : step === 4 ? "outlines matched" : "vessel centred in every slice";
      if (reducedMotion) place(1);
    };

    const steps = [
      "A block of tissue with a vessel running through it at a slant.",
      "The block is cut into thin sections. The yellow line joins the vessel from one section to the next.",
      "On the slides, each section lands at its own angle and position. The vessel's path is lost.",
      "A rough alignment: sections nearly line up, but the path still zigzags.",
      "Outlines matched exactly: the slanting, curved path of the vessel returns.",
      "A warning: if sections are aligned by centring the vessel itself, the path comes out perfectly straight, and that is wrong.",
    ];

    slices.forEach((s, i) => s.group.position.set(0, (i - (N - 1) / 2) * 0.2, 0));
    let clock = 0;
    camera.position.set(0, 4.6, 7.2);
    camera.lookAt(0, -0.1, 0);
    return {
      steps,
      period: 4800,
      go: draw,
      tick(dt, playing) {
        const moving = place(Math.min(1, dt * 4));
        if (playing) { clock += dt; root.rotation.y = Math.sin(clock / 5) * 0.3; }
        return playing || moving;
      },
    };
  });
}
