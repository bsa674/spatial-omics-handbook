// Position from proximity: molecules in an L-shaped patch are linked to their close neighbours,
// the positions are thrown away, and a layout is computed from the links alone: the fewest links
// between every pair, then classical multidimensional scaling (power iteration).
import * as THREE from "three";
import { createStage, el } from "./stage.js";

const N = 420, REACH = 0.8;

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export function embed(points, reach) {
  const n = points.length;
  const links = points.map(() => []);
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]) < reach) { links[i].push(j); links[j].push(i); }
    }
  }
  // fewest links between every pair (breadth-first search from each molecule)
  const hops = points.map((_, s) => {
    const d = new Array(n).fill(-1), queue = [s];
    d[s] = 0;
    for (let q = 0; q < queue.length; q++) for (const j of links[queue[q]]) if (d[j] < 0) { d[j] = d[queue[q]] + 1; queue.push(j); }
    return d;
  });
  const far = Math.max(...hops.map((d) => Math.max(...d)));
  const sq = hops.map((d) => d.map((h) => (h < 0 ? far : h) ** 2));
  // classical multidimensional scaling: double-centre, then take the two leading eigenvectors
  const mean = sq.map((r) => r.reduce((a, v) => a + v, 0) / n);
  const grand = mean.reduce((a, v) => a + v, 0) / n;
  const gram = sq.map((r, i) => r.map((v, j) => -0.5 * (v - mean[i] - mean[j] + grand)));
  const rand = rng(5), axes = [];
  for (let k = 0; k < 2; k++) {
    let v = points.map(() => rand() - 0.5), value = 0;
    for (let it = 0; it < 80; it++) {
      const next = gram.map((r) => { let s = 0; for (let j = 0; j < n; j++) s += r[j] * v[j]; return s; });
      for (const e of axes) {
        const d = next.reduce((s, x, i) => s + x * e.v[i], 0);
        for (let i = 0; i < n; i++) next[i] -= d * e.v[i];
      }
      value = Math.hypot(...next);
      v = next.map((x) => x / value);
    }
    axes.push({ v, value });
  }
  return { links, coords: points.map((_, i) => axes.map((e) => e.v[i] * Math.sqrt(e.value))) };
}

export default function networkScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(19);
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.4));
    const root = new THREE.Group();
    scene.add(root);

    // an L-shaped patch of tissue, 8 wide and 5 deep
    const truth = [];
    while (truth.length < N) {
      const x = (rand() - 0.5) * 8, z = (rand() - 0.5) * 5;
      if (!(x > 0.5 && z < 0)) truth.push([x, z]);
    }
    const { links, coords } = embed(truth, REACH);
    const extent = (k) => Math.max(...coords.map((c) => c[k])) - Math.min(...coords.map((c) => c[k]));
    const middle = (k) => (Math.max(...coords.map((c) => c[k])) + Math.min(...coords.map((c) => c[k]))) / 2;
    // links give no scale or orientation: size the result to fit, leaving rotation and mirroring as they come
    const fit = Math.min(8 / extent(0), 5 / extent(1));
    const rebuilt = coords.map((c) => [(c[0] - middle(0)) * fit, (c[1] - middle(1)) * fit]);
    const jumbled = truth.map(() => [(rand() - 0.5) * 8, (rand() - 0.5) * 5]);

    // colour records where each molecule truly was, so you can see whether neighbours stay together
    const colour = truth.map(([x, z]) => new THREE.Color().setHSL(0.78 - ((x + 4) / 8) * 0.72, 0.9, 0.42 + ((z + 2.5) / 5) * 0.3));
    const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial(), N);
    colour.forEach((c, i) => dots.setColorAt(i, c));
    root.add(dots);

    const pairs = links.flatMap((l, i) => l.filter((j) => j > i).map((j) => [i, j]));
    const lineGeo = new THREE.BufferGeometry();
    const line = new Float32Array(pairs.length * 6);
    lineGeo.setAttribute("position", new THREE.BufferAttribute(line, 3));
    const lines = new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: 0x93a0b3, transparent: true, opacity: 0.12 }));
    root.add(lines);

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "Molecules in an L-shaped patch of tissue. Colour records where each one really is, for checking later.",
      `Nearby molecules get joined into pairs. Here there are ${pairs.length.toLocaleString("en-GB")} links. Sequencing reads out only who is linked to whom.`,
      "All positions are now forgotten. This jumble, plus the list of links, is everything the computer has.",
      "A layout computed from the links alone. Neighbours come back together and the outline returns, recognisably but bent: the narrow arm is squashed, and the stripes come from counting whole links.",
      "What links cannot give: size, which way round, and left from right. This may be turned or mirrored compared with the first view.",
    ];
    const labels = ["true positions (hidden from the method)", "links between neighbours", "positions forgotten", "rebuilt from links only", "no scale or orientation"];
    const layouts = [truth, truth, jumbled, rebuilt, rebuilt];

    const now = truth.map((p) => [...p]);
    const m = new THREE.Matrix4();
    const place = () => {
      now.forEach(([x, z], i) => dots.setMatrixAt(i, m.makeTranslation(x, 0, z)));
      dots.instanceMatrix.needsUpdate = true;
      pairs.forEach(([i, j], k) => line.set([now[i][0], 0, now[i][1], now[j][0], 0, now[j][1]], k * 6));
      lineGeo.attributes.position.needsUpdate = true;
    };
    place();
    dots.frustumCulled = lines.frustumCulled = false;

    let step = 0, age = 0, clock = 0;
    camera.position.set(0, 8.6, 6.4);
    camera.lookAt(0, -0.3, 0);
    return {
      steps,
      period: 4600,
      go(i) {
        step = i; age = 0;
        note.textContent = labels[i];
        lines.visible = i === 1 || i === 3;
      },
      tick(dt, playing) {
        age += dt;
        const moving = age < 3;
        if (moving) {
          now.forEach((p, i) => {
            p[0] = THREE.MathUtils.damp(p[0], layouts[step][i][0], 2.6, dt);
            p[1] = THREE.MathUtils.damp(p[1], layouts[step][i][1], 2.6, dt);
          });
          place();
        }
        if (playing) { clock += dt; if (step === 4) root.rotation.y += dt * 0.5; else root.rotation.y = THREE.MathUtils.damp(root.rotation.y, Math.sin(clock / 5) * 0.12, 4, dt); }
        return playing || moving;
      },
    };
  });
}
