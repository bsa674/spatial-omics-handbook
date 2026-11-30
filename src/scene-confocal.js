// A thick section and the picture a camera records from it. The picture is computed: each molecule
// is blurred according to its distance from the focal plane (a simplified Gaussian model).
import * as THREE from "three";
import { createStage, dotTexture, el } from "./stage.js";

const HALF = 2.1;        // half width of the section
const DEPTH = 1.2;       // half thickness
const REACH = 0.2;       // a molecule this close to a plane counts as captured by it
const FINE = Array.from({ length: 9 }, (_, i) => -DEPTH + (i * 2 * DEPTH) / 8);
const COARSE = [-0.8, 0, 0.8];

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function confocalScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(29);
    const mols = Array.from({ length: 70 }, () => ({
      x: (rand() - 0.5) * 2 * (HALF - 0.2), y: (rand() - 0.5) * 2 * (DEPTH - 0.05), z: (rand() - 0.5) * 2 * (HALF - 0.2),
    }));
    const caught = (planes) => mols.filter((m) => planes.some((p) => Math.abs(m.y - p) <= REACH)).length;

    // the section: molecules in a glass-like slab, depth running upwards
    const slab = new THREE.Group();
    scene.add(slab);
    slab.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(HALF * 2, DEPTH * 2, HALF * 2)), new THREE.LineBasicMaterial({ color: 0x93a0b3 })));
    const glow = dotTexture();
    const dots = mols.map((m) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false }));
      s.position.set(m.x, m.y, m.z);
      slab.add(s);
      return s;
    });
    const sheet = (opacity) => new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: 0x47d7ff, transparent: true, opacity, side: THREE.DoubleSide, depthWrite: false }));
    const focus = sheet(0.22);
    slab.add(focus);
    const ghosts = FINE.map(() => { const g = sheet(0.06); slab.add(g); return g; });

    // the recorded image
    const canvas = el("canvas", { width: 384, height: 384 });
    const ctx = canvas.getContext("2d");
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const panel = new THREE.Group();
    scene.add(panel);
    panel.add(new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2, HALF * 2), new THREE.MeshBasicMaterial({ map: texture })));
    panel.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(HALF * 2, HALF * 2)), new THREE.LineBasicMaterial({ color: 0x93a0b3 })));

    const record = (planeY, pinhole) => {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, 384, 384);
      ctx.globalCompositeOperation = "lighter";
      const px = 384 / (HALF * 2);
      for (const m of mols) {
        const spread = Math.hypot(1, (m.y - planeY) / 0.17); // blur grows away from focus
        const radius = 5.5 * spread;
        // widefield keeps all the light and spreads it out; a pinhole also removes most of it
        const alpha = Math.min(1, (pinhole ? 1.6 / spread ** 2.6 : 1) / spread ** 1.3);
        if (alpha < 0.012) continue;
        const x = (m.x + HALF) * px, y = (m.z + HALF) * px;
        const g = ctx.createRadialGradient(x, y, 0, x, y, radius * 2);
        g.addColorStop(0, `rgba(190,255,215,${alpha})`);
        g.addColorStop(0.45, `rgba(110,231,160,${alpha * 0.6})`);
        g.addColorStop(1, "rgba(110,231,160,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - radius * 2, y - radius * 2, radius * 4, radius * 4);
      }
      texture.needsUpdate = true;
    };

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "A thick tissue section drawn as a box, with fluorescent molecules at many depths. On the right is the picture the microscope records.",
      "Widefield. One depth is in focus (blue sheet). Molecules near it appear as sharp spots. Light from all other depths still reaches the camera as haze.",
      "Confocal, same focal plane. A pinhole blocks most light from other depths, so the haze goes and only molecules near the plane remain.",
      "A z-stack. The focus moves down through the section and one confocal picture is recorded at each depth.",
      `Stack with fine steps. ${caught(FINE)} of ${mols.length} molecules lie close enough to some plane to be captured (filled dots).`,
      `Stack with coarse steps, to save time. Only ${caught(COARSE)} of ${mols.length} molecules are close to a plane. The grey ones fall in the gaps.`,
    ];
    const labels = ["the section and a widefield picture of it", "widefield", "confocal", "confocal z-stack", `${FINE.length} planes`, `${COARSE.length} planes`];

    let step = 0, age = 0, clock = 0, plane = 0.25, drawn = "";
    const white = new THREE.Color(0x6ee7a0), grey = new THREE.Color(0x4a5568);
    const paint = () => {
      const planes = step === 4 ? FINE : step === 5 ? COARSE : null;
      dots.forEach((d, i) => {
        const m = mols[i];
        const on = planes ? planes.some((p) => Math.abs(m.y - p) <= REACH) : step === 0 || Math.abs(m.y - plane) <= REACH;
        d.material.color.copy(on ? white : grey);
        d.scale.setScalar(on ? 0.3 : 0.17);
      });
      focus.visible = step >= 1 && step <= 3;
      focus.position.y = plane;
      ghosts.forEach((g, i) => {
        g.visible = !!planes && i < planes.length;
        if (g.visible) g.position.y = planes[i];
        g.material.opacity = step === 5 ? 0.16 : 0.07;
      });
      // the picture: widefield or confocal at the current plane; a stack shows its brightest-pixel overlay
      const key = planes ? `p${step}` : `${step === 0 || step === 1 ? "w" : "c"}${plane.toFixed(2)}`;
      if (key === drawn) return;
      drawn = key;
      if (!planes) { record(plane, step >= 2); return; }
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, 384, 384);
      const stack = el("canvas", { width: 384, height: 384 }).getContext("2d");
      stack.fillRect(0, 0, 384, 384);
      for (const p of planes) {
        record(p, true);
        stack.globalCompositeOperation = "lighten";
        stack.drawImage(canvas, 0, 0);
      }
      ctx.globalCompositeOperation = "source-over";
      ctx.drawImage(stack.canvas, 0, 0);
      texture.needsUpdate = true;
    };

    let narrow = null;
    const layout = () => {
      const now = camera.aspect < 1.15;
      if (now === narrow) return false;
      narrow = now;
      slab.position.set(narrow ? 0 : -3.1, narrow ? 2.4 : 0, 0);
      panel.position.set(narrow ? 0 : 3.1, narrow ? -2.6 : 0, 0);
      camera.position.set(0, narrow ? 2 : 3.4, narrow ? 15.5 : 11);
      camera.lookAt(0, 0, 0);
      panel.lookAt(camera.position);
      return true;
    };
    slab.rotation.y = -0.5;

    return {
      steps,
      period: 5200,
      go(i) {
        step = i; age = 0; drawn = "";
        plane = 0.25;
        note.textContent = labels[i] + " · left: the section · right: the recorded picture" + (i >= 4 ? ", all planes overlaid" : "");
        paint();
      },
      tick(dt, playing) {
        age += dt;
        const moved = layout();
        if (step === 3) {
          // visits each depth in turn; holds still under reduced motion
          if (playing) clock += dt;
          const next = FINE[FINE.length - 1 - (Math.floor(clock * 2) % FINE.length)];
          if (next !== plane) { plane = next; paint(); return true; }
        }
        return moved || age < 0.5;
      },
    };
  });
}
