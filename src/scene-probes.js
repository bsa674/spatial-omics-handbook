// One RNA, its encoding probes, and two cycles of readout probe: bind, image, remove the dye.
import * as THREE from "three";
import { createStage, dotTexture } from "./stage.js";

export default function probesScene(box) {
  createStage(box, ({ scene, camera }) => {
    camera.position.set(0, 1.2, 12.5);
    const root = new THREE.Group();
    scene.add(root);
    scene.add(new THREE.HemisphereLight(0xdfe9ff, 0x202838, 2.4));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(3, 5, 6);
    scene.add(key);

    const rna = new THREE.CatmullRomCurve3(
      Array.from({ length: 9 }, (_, i) => new THREE.Vector3(-6 + i * 1.5, Math.sin(i * 1.4) * 0.7 - 0.6, Math.cos(i * 1.1) * 0.8)));
    const mat = (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5 });
    const tube = (curve, radius, material) => new THREE.Mesh(new THREE.TubeGeometry(curve, 80, radius, 10), material);
    root.add(tube(rna, 0.12, mat(0x8ea0bd)));

    // Encoding probes: a segment lying along the RNA plus a tail holding readout sequences.
    const TAIL = { a: 0xffd84a, b: 0x47d7ff };
    const probes = [];
    const sites = [0.08, 0.2, 0.32, 0.44, 0.56, 0.68, 0.8, 0.92];
    sites.forEach((t, k) => {
      const g = new THREE.Group();
      const pts = [-0.045, -0.02, 0, 0.02, 0.045].map((d) => rna.getPointAt(t + d).add(new THREE.Vector3(0, 0.24, 0)));
      const body = new THREE.CatmullRomCurve3(pts);
      g.add(tube(body, 0.085, mat(0xe8edf5)));
      const from = pts[pts.length - 1];
      const which = k % 2 ? "b" : "a";
      const top = from.clone().add(new THREE.Vector3(0.25, 1.35, k % 3 ? 0.3 : -0.3));
      const tail = new THREE.LineCurve3(from, top);
      g.add(tube(tail, 0.07, mat(TAIL[which])));
      // Readout sequence types are also told apart by shape, not only colour.
      const cap = new THREE.Mesh(which === "a" ? new THREE.SphereGeometry(0.14, 16, 12) : new THREE.BoxGeometry(0.23, 0.23, 0.23), mat(TAIL[which]));
      cap.position.copy(top);
      g.add(cap);
      root.add(g);
      probes.push({ g, top, which });
    });

    const glowTex = dotTexture();
    const readouts = probes.map(({ top, which }) => {
      const g = new THREE.Group();
      const arm = tube(new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.6, 0)), 0.065, mat(TAIL[which]));
      const dye = new THREE.Mesh(new THREE.OctahedronGeometry(0.17), new THREE.MeshBasicMaterial({ color: TAIL[which] }));
      dye.position.y = 0.78;
      const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: TAIL[which], blending: THREE.AdditiveBlending, depthWrite: false }));
      halo.position.y = 0.78;
      halo.scale.setScalar(1.5);
      g.add(arm, dye, halo);
      root.add(g);
      return { g, dye, halo, which, home: top.clone().add(new THREE.Vector3(0, 0.1, 0)), pos: 0 };
    });

    // The single diffraction-limited spot the camera records.
    const spot = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffd84a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
    spot.scale.setScalar(8);
    spot.position.set(0, 0.8, 1.5);
    root.add(spot);

    const steps = [
      "The target: one RNA molecule (grey), held in place in fixed tissue.",
      "Encoding probes (white) bind along it. Each carries a tail with a readout sequence. Here round and square tips stand for two different readout sequences. Real probes carry two or three readout sequences each, and many more probes sit on each RNA.",
      "Round for bit A: a dye-labelled readout probe that matches the round tips flows in and binds them.",
      "The microscope sees all those dyes as one bright spot, because they sit closer together than light can resolve. This molecule records a 1.",
      "The dye is cut off and washed away. The encoding probes stay on the RNA.",
      "Round for bit B: a different readout probe binds the square tips, and the molecule is imaged again. Over many rounds the on and off history builds the barcode.",
    ];
    let step = 0, settling = 0;
    return {
      steps,
      period: 3200,
      go(i) { step = i; settling = 0; probes.forEach((p) => (p.g.visible = i > 0)); },
      tick(dt, playing) {
        settling += dt;
        const active = step === 2 || step === 3 ? "a" : step === 5 ? "b" : "";
        readouts.forEach((r) => {
          const on = r.which === active;
          const cut = step === 4 && r.which === "a";
          r.g.visible = on || cut;
          r.pos = THREE.MathUtils.damp(r.pos, on ? 1 : 0, 3.5, dt);
          r.g.position.copy(r.home).add(new THREE.Vector3(0, (1 - r.pos) * (cut ? 0.4 : 2.2), 0));
          r.dye.position.set(cut ? (1 - r.pos) * 1.6 : 0, 0.78 + (cut ? (1 - r.pos) * 1.4 : 0), 0);
          r.halo.visible = on;
        });
        spot.material.color.set(step === 5 ? 0x47d7ff : 0xffd84a);
        spot.material.opacity = THREE.MathUtils.damp(spot.material.opacity, step === 3 || (step === 5 && settling > 1.2) ? 0.34 : 0, 4, dt);
        if (playing) root.rotation.y = Math.sin(performance.now() / 4200) * 0.18;
        return playing || settling < 2.5;
      },
    };
  });
}
