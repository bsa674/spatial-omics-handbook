// Real data: subsampled cells from the Zhuang-ABCA-1 mouse brain MERFISH atlas in CCF coordinates.
// window.ATLAS is written by examples/02_atlas_export_and_neighbourhoods.py
import * as THREE from "three";
import { createStage, dotTexture, el, reducedMotion } from "./stage.js";

const bytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer;

export default function atlasScene(box) {
  createStage(box, ({ scene, camera, view }) => {
    const data = window.ATLAS;
    if (!data) {
      view.querySelector(".fallback").textContent = "The atlas data file is missing. Run examples/02_atlas_export_and_neighbourhoods.py, then rebuild.";
      return {};
    }
    const xyz = new Int16Array(bytes(data.xyz));      // micrometres from the centre
    const cls = new Uint8Array(bytes(data.cls));
    const sec = new Uint8Array(bytes(data.sec));
    const n = cls.length;
    const S = 1 / 1000; // scene units are millimetres

    const position = new Float32Array(n * 3);
    const colour = new Float32Array(n * 3);
    const shown = new Float32Array(n).fill(1);
    const palette = data.classes.map((c) => new THREE.Color(c.colour));
    for (let i = 0; i < n; i++) {
      // CCF x: front to back, y: top to bottom, z: left to right.
      position.set([xyz[i * 3 + 2] * S, -xyz[i * 3 + 1] * S, -xyz[i * 3] * S], i * 3);
      palette[cls[i]].toArray(colour, i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colour, 3));
    geo.setAttribute("shown", new THREE.BufferAttribute(shown, 1));
    const material = new THREE.PointsMaterial({ size: 0.075, vertexColors: true, map: dotTexture(false), alphaTest: 0.35 });
    material.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("void main() {", "attribute float shown;\nvoid main() {")
        .replace("#include <fog_vertex>", "#include <fog_vertex>\nif (shown < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);");
    };
    scene.add(new THREE.Points(geo, material));
    camera.position.set(7.5, 4, 9.5);

    const on = new Set(data.classes.map((_, i) => i));
    let section = -1;
    const note = el("div", { className: "overlay" });
    view.append(note);

    const slider = box.querySelector("[data-section]");
    const legend = box.querySelector(".legend");
    slider.max = data.sections - 1;
    let invalidate = () => {};
    const apply = () => {
      let visible = 0;
      for (let i = 0; i < n; i++) {
        const v = on.has(cls[i]) && (section < 0 || sec[i] === section) ? 1 : 0;
        shown[i] = v;
        visible += v;
      }
      geo.attributes.shown.needsUpdate = true;
      material.size = section < 0 ? 0.075 : 0.13; // a single section is sparse
      note.textContent = `${visible.toLocaleString("en")} cells shown · ${section < 0 ? "all sections" : `section ${section + 1} of ${data.sections}`}`;
      invalidate();
    };

    data.classes.forEach((c, i) => {
      const input = el("input", { type: "checkbox", checked: true });
      input.onchange = () => { input.checked ? on.add(i) : on.delete(i); apply(); };
      const swatch = el("span", { className: "swatch" });
      swatch.style.background = c.colour;
      legend.append(el("label", {}, input, swatch, `${c.name} (${c.count.toLocaleString("en")})`));
    });
    const setAll = (v) => {
      legend.querySelectorAll("input").forEach((input, i) => { input.checked = v; v ? on.add(i) : on.delete(i); });
      apply();
    };
    box.querySelector("[data-all]").onclick = () => setAll(true);
    box.querySelector("[data-none]").onclick = () => setAll(false);
    slider.oninput = () => { section = +slider.value; apply(); };
    box.querySelector("[data-allsec]").onclick = () => { section = -1; apply(); };

    let spin = !reducedMotion, orbit;
    const spinButton = box.querySelector("[data-spin]");
    const setSpin = (v) => { spin = v; spinButton.setAttribute("aria-pressed", v); invalidate(); };
    spinButton.onclick = () => setSpin(!spin);
    const views = { front: [0, 0, 14], side: [16, 0, 0.01], top: [0, 16, 0.01], angle: [7.5, 4, 9.5] };
    box.querySelectorAll("[data-view]").forEach((b) => {
      b.onclick = () => { setSpin(false); camera.position.set(...views[b.dataset.view]); orbit?.update(); invalidate(); };
    });

    return {
      ready() { invalidate = this.invalidate; setSpin(spin); apply(); },
      controls(c) {
        orbit = c;
        c.autoRotateSpeed = 0.9;
        c.addEventListener("start", () => setSpin(false));
      },
      tick() {
        if (orbit) orbit.autoRotate = spin;
        return spin;
      },
    };
  });
}
