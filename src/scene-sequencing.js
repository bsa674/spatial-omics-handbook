// Sequencing by synthesis on a patch of flow cell: each cluster gains one labelled base per cycle.
// Reads are invented; the share of strands falling behind is exaggerated so it can be seen.
import * as THREE from "three";
import { createStage, dotTexture, el } from "./stage.js";

const BASES = { A: 0x6ee7a0, C: 0x47d7ff, G: 0xffd84a, T: 0xff6bd0 };
const READS = ["ACGTTGCA", "GGATCCAT", "TTCAGGAC", "CAGTACGG", "ATTGCCGA", "GCAAGTTC"];
const CYCLES = READS[0].length;
const STRANDS = 22;
const LAG = 0.04; // share of strands that miss an addition in each cycle (exaggerated)

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function sequencingScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(5);
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(4, 8, 6);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);
    const slide = new THREE.Mesh(new THREE.BoxGeometry(10, 0.12, 5.2), new THREE.MeshStandardMaterial({ color: 0x2b374a, roughness: 0.4 }));
    slide.position.y = -1.95;
    root.add(slide);

    const stem = new THREE.CylinderGeometry(0.018, 0.018, 1, 6).translate(0, 0.5, 0);
    const stemMat = new THREE.MeshStandardMaterial({ color: 0x93a0b3 });
    const bead = new THREE.SphereGeometry(0.062, 10, 8);
    const baseMats = Object.fromEntries(Object.entries(BASES).map(([k, c]) => [k, new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.25 })]));
    const glow = dotTexture();

    const clusters = READS.map((read, i) => {
      const cx = ((i % 3) - 1) * 3.1, cz = i < 3 ? -1.25 : 1.25;
      const strands = Array.from({ length: STRANDS }, (_, k) => {
        const g = new THREE.Group();
        const a = rand() * Math.PI * 2, r = k === 0 ? 0 : Math.sqrt(rand()) * 0.62;
        g.position.set(cx + Math.cos(a) * r, -1.89, cz + Math.sin(a) * r);
        const s = new THREE.Mesh(stem, stemMat);
        s.scale.y = 0.55;
        g.add(s);
        const beads = Array.from({ length: CYCLES }, (_, n) => {
          const b = new THREE.Mesh(bead, baseMats[read[n]]);
          b.position.y = 0.62 + n * 0.14;
          g.add(b);
          return b;
        });
        root.add(g);
        // how many bases this strand has added after each cycle
        let done = 0;
        const added = Array.from({ length: CYCLES }, () => (done += rand() < LAG ? 0 : 1));
        return { g, beads, added };
      });
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      halo.scale.setScalar(2.1);
      root.add(halo);
      return { read, strands, halo, cx, cz };
    });

    const note = el("div", { className: "overlay" });
    view.append(note);
    const steps = [
      "Single DNA molecules from the library are stuck to a flat surface, far apart from one another.",
      "Each molecule is copied where it sits, giving a cluster: a patch of identical strands, bright enough to photograph.",
      "Cycle 1. All four labelled bases are added. Each strand takes the one that pairs with its template and is blocked after that single step. The glow shows each cluster's colour.",
      "The dye and block are removed and the cycle repeats. One more base per cluster is read each time, so the reads grow.",
      "After several cycles some strands in a cluster have fallen behind. The cluster shows a mix of colours, so later bases are less certain. The rate is exaggerated here.",
    ];

    let step = 0, age = 0, clock = 0, cycle = 0;
    const colour = new THREE.Color(), one = new THREE.Color();
    const paint = () => {
      // cycle = number of bases added so far
      const exact = step >= 3;
      for (const c of clusters) {
        c.strands.forEach((s, k) => {
          s.g.visible = step > 0 || k === 0;
          const have = !cycle ? 0 : exact ? s.added[cycle - 1] : cycle;
          s.beads.forEach((b, n) => { b.visible = n < have; b.scale.setScalar(n === have - 1 ? 1.35 : 0.9); });
        });
        c.halo.visible = cycle > 0;
        if (!cycle) continue;
        colour.setRGB(0, 0, 0);
        for (const s of c.strands) colour.add(one.set(BASES[c.read[Math.max(0, (exact ? s.added[cycle - 1] : cycle) - 1)]]));
        c.halo.material.color.copy(colour.multiplyScalar(1 / STRANDS));
        c.halo.position.set(c.cx, -1.89 + 0.62 + (cycle - 1) * 0.14, c.cz);
        c.halo.material.opacity = 0.75;
      }
      const reads = clusters.map((c, i) => `${i + 1}:${(c.read.slice(0, cycle) || "·").padEnd(CYCLES, " ")}`);
      note.textContent = "A green · C cyan · G yellow · T magenta" +
        (cycle ? `\ncycle ${cycle}   reads  ${reads.slice(0, 3).join("  ")}\n${" ".repeat(`cycle ${cycle}   reads  `.length)}${reads.slice(3).join("  ")}` : "");
    };
    note.style.whiteSpace = "pre-wrap";

    camera.position.set(0, 6.4, 10.4);
    camera.lookAt(0, -0.8, 0);
    return {
      steps,
      period: 5600,
      go(i) {
        step = i; age = 0; clock = 0;
        cycle = [0, 0, 1, 2, CYCLES][i];
        paint();
      },
      tick(dt, playing) {
        age += dt;
        if (step === 3) {
          if (playing) clock += dt;
          const next = playing ? 2 + Math.floor(clock * 1.2) % (CYCLES - 2) : 5;
          if (next !== cycle) { cycle = next; paint(); return true; }
        }
        if (playing) root.rotation.y = Math.sin(performance.now() / 4500) * 0.14;
        return playing || age < 0.5;
      },
    };
  });
}
