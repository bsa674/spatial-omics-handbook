// A cell cut open. Each step lights one class of molecule; the last two show how a probe or an
// antibody picks out a few of them. Colours match the chapter's flow diagram.
import * as THREE from "three";
import { createStage, dotTexture, el } from "./stage.js";

const CYAN = 0x47d7ff, YELLOW = 0xffd84a, MAGENTA = 0xff6bd0, GREEN = 0x6ee7a0, WHITE = 0xffffff;
const NUC = new THREE.Vector3(-1.35, 0.25, -0.9);
const NR = 1.65, CR = 4.1;

function rng(seed) { return () => (seed = (seed * 48271) % 2147483647) / 2147483647; }

export default function cellScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const rand = rng(7);
    const spread = (a) => (rand() - 0.5) * 2 * a;
    scene.add(new THREE.HemisphereLight(0xeaf1ff, 0x1a2030, 2.2));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(3, 5, 8);
    scene.add(key);
    const root = new THREE.Group();
    scene.add(root);

    // one material per layer, so a step only has to set opacities
    const mats = {};
    const mat = (layer, colour, extra = {}) => {
      const m = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.55, transparent: true, ...extra });
      (mats[layer] ??= []).push(m);
      return m;
    };
    const mesh = (geo, material, p, parent = root) => {
      const m = new THREE.Mesh(geo, material);
      if (p) m.position.copy(p);
      parent.add(m);
      return m;
    };
    const ball = new THREE.SphereGeometry(1, 14, 10);
    const dot = (material, p, r, parent) => { const m = mesh(ball, material, p, parent); m.scale.setScalar(r); return m; };
    const tube = (points, r, material, parent) =>
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), points.length * 8, r, 8), material, null, parent);

    // outer membrane: back half as a shell, rim as two rows of lipid heads
    const shell = (r, colour, layer, centre) => {
      const m = mesh(new THREE.SphereGeometry(r, 48, 32, Math.PI, Math.PI), mat(layer, colour, { side: THREE.DoubleSide, depthWrite: false }), centre);
      m.material.userData.max = 0.16;
      return m;
    };
    shell(CR, GREEN, "lipid", new THREE.Vector3());
    const head = mat("lipid", GREEN);
    for (const r of [CR - 0.09, CR + 0.09]) {
      for (let i = 0; i < 190; i++) {
        const a = (i / 190) * Math.PI * 2;
        dot(head, new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0), 0.062);
      }
    }
    // nucleus with a few pores
    shell(NR, 0x8fa8d8, "envelope", NUC);
    const rimMat = mat("envelope", 0x8fa8d8);
    mesh(new THREE.TorusGeometry(NR, 0.045, 8, 90), rimMat, NUC);
    const pore = new THREE.TorusGeometry(0.17, 0.05, 8, 20);
    for (const a of [0.15, 1.5, 3.4, 4.9]) {
      const m = mesh(pore, rimMat, new THREE.Vector3(NUC.x + Math.cos(a) * NR, NUC.y + Math.sin(a) * NR, NUC.z));
      m.rotation.set(0, Math.PI / 2, a, "ZYX");
    }

    // chromatin: a folded thread with histone beads
    const walk = [];
    for (let i = 0, p = NUC.clone(); i < 44; i++) {
      p = p.clone().add(new THREE.Vector3(spread(0.85), spread(0.85), spread(0.6)));
      const out = p.clone().sub(NUC);
      if (out.length() > NR * 0.74) p = NUC.clone().add(out.setLength(NR * 0.6));
      walk.push(p);
    }
    tube(walk, 0.035, mat("dna", CYAN));
    const thread = new THREE.CatmullRomCurve3(walk);
    const histone = mat("dna", 0x2a8fb8);
    for (let i = 0; i < 110; i++) dot(histone, thread.getPointAt(i / 110), 0.095);

    // RNA: wavy single strands. The first three copies are the probe's target gene.
    const strand = (centre, length, layer, parent) => {
      const dir = new THREE.Vector3(spread(1), spread(0.6), spread(0.25)).normalize();
      const side = new THREE.Vector3(-dir.y, dir.x, 0).normalize();
      const pts = Array.from({ length: 9 }, (_, i) =>
        centre.clone().addScaledVector(dir, (i / 8 - 0.5) * length).addScaledVector(side, Math.sin(i * 1.7) * 0.12));
      tube(pts, 0.035, mat(layer, YELLOW), parent);
      return pts;
    };
    const targets = [[1.6, 1.9, -0.2], [2.4, -0.6, 0.1], [0.2, -2.5, -0.4]]
      .map((p) => strand(new THREE.Vector3(...p), 1.2, "rnaTarget"));
    for (const p of [[0.6, 2.6, -0.8], [2.7, 1.0, -1.1], [2.9, -0.2, -1.2], [1.5, -1.8, -1.4], [-2.4, -2.2, -0.3], [0.5, 0.2, -2.4], [-1.9, 2.4, -0.4]]) strand(new THREE.Vector3(...p), 0.85, "rna");
    for (const p of [[-1.9, 0.9, -0.6], [-0.9, -0.5, -0.7]]) strand(new THREE.Vector3(...p), 0.6, "rna");

    // one transcript travelling out through a pore
    const traveller = new THREE.Group();
    root.add(traveller);
    const bits = Array.from({ length: 7 }, (_, i) => new THREE.Vector3((i / 6 - 0.5) * 0.7, Math.sin(i * 1.7) * 0.09, 0));
    tube(bits, 0.045, mat("rna", YELLOW), traveller);
    const route = new THREE.CatmullRomCurve3([
      NUC.clone().add(new THREE.Vector3(0.2, 0.1, 0.4)),
      new THREE.Vector3(NUC.x + Math.cos(0.15) * NR, NUC.y + Math.sin(0.15) * NR, NUC.z),
      new THREE.Vector3(1.2, 0.8, -0.3),
    ]);

    // ribosomes strung on one mRNA, each trailing a growing chain
    const msg = [-1.3, -0.55, 0.2, 0.95, 1.7].map((x, i) => new THREE.Vector3(x, -1.75 + Math.sin(i * 1.4) * 0.12, 0.55));
    tube(msg, 0.04, mat("rna", YELLOW));
    const ribo = mat("ribo", 0xaab4c6);
    const chain = mat("protein", MAGENTA);
    const msgCurve = new THREE.CatmullRomCurve3(msg);
    [0.18, 0.5, 0.82].forEach((t, k) => {
      const p = msgCurve.getPointAt(t);
      dot(ribo, p.clone().add(new THREE.Vector3(0, 0.13, 0)), 0.22);
      dot(ribo, p.clone().add(new THREE.Vector3(0, -0.14, 0)), 0.15);
      for (let i = 0; i < 3 + k * 3; i++) dot(chain, p.clone().add(new THREE.Vector3(Math.sin(i * 1.3) * 0.13, 0.36 + i * 0.085, Math.cos(i * 1.1) * 0.1)), 0.075);
    });

    // folded proteins: lumps of overlapping beads. The first four carry the antibody's target.
    const protein = (centre, layer) => {
      const m = mat(layer, MAGENTA);
      for (let i = 0; i < 9; i++) dot(m, centre.clone().add(new THREE.Vector3(spread(0.17), spread(0.17), spread(0.17))), 0.13);
    };
    const tagged = [[1.0, 2.9, 0.1], [3.0, 0.4, 0.3], [1.9, -2.3, 0.2], [-2.7, -1.2, 0.1]].map((p) => new THREE.Vector3(...p));
    tagged.forEach((p) => protein(p, "proteinTarget"));
    for (const p of [[2.0, 0.6, -1.6], [-0.3, 2.9, -0.9], [3.1, -1.5, -0.6], [-1.2, -2.9, -0.7], [-3.2, 1.1, -0.5], [0.9, -0.1, -2.0], [-3.4, -0.7, -1.0], [0.8, 1.5, -2.2], [2.1, 2.3, -1.2], [-0.2, -1.5, -2.1]]) protein(new THREE.Vector3(...p), "protein");

    // metabolites: many tiny molecules throughout the cytoplasm
    const small = mat("metab", GREEN);
    const gem = new THREE.OctahedronGeometry(0.07);
    const metabs = new THREE.Group();
    root.add(metabs);
    while (metabs.children.length < 260) {
      const p = new THREE.Vector3(spread(CR), spread(CR), -rand() * 2.6 + 0.35);
      if (p.length() < CR - 0.35 && p.distanceTo(NUC) > NR + 0.15) mesh(gem, small, p, metabs);
    }

    // probes lie along their target strands; antibodies are Y shapes on their target proteins
    const glowMap = dotTexture();
    const halo = (layer, colour, p, size) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, color: colour, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      s.material.userData.max = 0.7;
      (mats[layer] ??= []).push(s.material);
      s.position.copy(p);
      s.scale.setScalar(size);
      root.add(s);
    };
    const probeMat = mat("probe", WHITE, { emissive: 0x666666 });
    for (const pts of targets) {
      const along = pts.slice(2, 7).map((p) => p.clone().add(new THREE.Vector3(0, 0.1, 0.08)));
      tube(along, 0.045, probeMat);
      halo("probe", YELLOW, along[2], 0.85);
    }
    const abMat = mat("antibody", 0xdfe7f5, { emissive: 0x333a48 });
    for (const p of tagged) {
      // arms touch the protein, stem points towards the middle; kept facing the viewer so the Y reads
      const out = p.clone().setZ(0).normalize().negate();
      const y = new THREE.Group();
      y.position.copy(p).addScaledVector(out, 0.22).setZ(p.z + 0.25);
      y.rotation.z = Math.atan2(-out.x, out.y);
      y.scale.setScalar(1.35);
      root.add(y);
      const joint = new THREE.Vector3(0, 0.28, 0);
      for (const [a, b] of [[new THREE.Vector3(-0.2, 0, 0), joint], [new THREE.Vector3(0.2, 0, 0), joint], [joint, new THREE.Vector3(0, 0.62, 0)]]) tube([a, b], 0.045, abMat, y);
      halo("antibody", MAGENTA, y.position.clone().addScaledVector(out, 0.9), 0.85);
    }

    // opacity of each layer at each step; anything not named gets `rest`
    const looks = [
      { rest: 1, probe: 0, antibody: 0 },
      { rest: 0.07, dna: 1, envelope: 0.8 },
      { rest: 0.07, rna: 1, rnaTarget: 1, dna: 0.45, envelope: 0.8 },
      { rest: 0.07, ribo: 1, protein: 1, proteinTarget: 1, rna: 0.5 },
      { rest: 0.07, metab: 1, lipid: 1 },
      { rest: 0.14, rnaTarget: 1, proteinTarget: 1, probe: 1, antibody: 1 },
      { rest: 0.025, probe: 1, antibody: 1 },
    ];
    for (const s of looks.slice(1, 5)) { s.probe = 0; s.antibody = 0; }

    const note = el("div", { className: "overlay" });
    view.append(note);
    const labels = [
      "a cell, cut open",
      "cyan: DNA wound on histones",
      "yellow: RNA",
      "grey: ribosomes · magenta: protein",
      "green: metabolites (free) and lipids (membrane)",
      "white strand: probe · white Y: antibody · glow: label",
      `signal recorded: ${targets.length} RNAs and ${tagged.length} proteins`,
    ];
    const steps = [
      "A cell drawn cut in half. The outer edge is the membrane, the round compartment to the left is the nucleus, and the rest is cytoplasm. Molecules are drawn enormously larger and far fewer than in life.",
      "DNA. In the nucleus it is wound round histone proteins, shown as beads on a thread. A method for DNA or for histone marks looks here.",
      "RNA. Copies of genes are made in the nucleus and leave through pores. One copy is shown travelling out.",
      "Protein. Ribosomes move along a messenger RNA and build chains of amino acids, which fold into working proteins.",
      "Metabolites are the many small free molecules. Lipids make up the membrane. No gene sequence spells them out, so no matching probe can be designed.",
      "Recognition. A probe pairs with one chosen RNA sequence. An antibody binds one chosen protein by its shape. Each carries a label that gives a signal.",
      "What a targeted experiment records: only the labels. Everything else is still in the cell and goes unseen.",
    ];

    camera.position.set(1.2, 1.4, 12.6);
    camera.lookAt(0, 0, 0);
    let step = 0, age = 0, clock = 0;
    return {
      steps,
      period: 4600,
      go(i) { step = i; age = 0; note.textContent = labels[i]; },
      tick(dt, playing) {
        age += dt;
        const look = looks[step];
        for (const [layer, list] of Object.entries(mats)) {
          for (const m of list) {
            m.opacity = THREE.MathUtils.damp(m.opacity, (look[layer] ?? look.rest) * (m.userData.max ?? 1), 5, dt);
            if (m.isMeshStandardMaterial && !m.userData.max) m.depthWrite = m.opacity > 0.9;
          }
        }
        if (playing) clock += dt;
        const t = step === 2 ? (clock * 0.28) % 1 : 0.55;
        traveller.position.copy(route.getPointAt(t));
        if (playing) {
          root.rotation.y = Math.sin(clock / 4) * 0.16;
          metabs.position.set(Math.sin(clock * 1.7) * 0.04, Math.cos(clock * 1.3) * 0.04, 0);
        }
        return playing || age < 2;
      },
    };
  });
}
