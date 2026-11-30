// Flat 2D map of measured points: choose what to show, zoom, drag, rotate, hide categories.
// Data come from examples/20_viewer_export*.{py,R} as window[data-var].
import { el } from "./stage.js";

// dark blue to cyan to yellow: brightness rises with value, so it does not rely on hue alone
const STOPS = [[21, 32, 51], [31, 111, 143], [71, 215, 255], [255, 216, 74]];
const ramp = (t) => {
  const s = Math.min(STOPS.length - 1.0001, t * (STOPS.length - 1));
  const i = Math.floor(s), f = s - i;
  return `rgb(${STOPS[i].map((v, k) => Math.round(v + (STOPS[i + 1][k] - v) * f)).join(",")})`;
};

export default function map(root) {
  const data = window[root.dataset.var];
  const canvas = root.querySelector("canvas");
  const note = root.querySelector("[data-note]");
  if (!data) {
    note.textContent = "The map data file is missing. Run the export script named below, then rebuild.";
    return;
  }
  const g = canvas.getContext("2d");
  const [panelSelect, layerSelect] = root.querySelectorAll("select");
  const legend = root.querySelector(".legend");
  const hidden = new Set();
  let zoom = 1, turn = 0, pan = [0, 0], radius = 2, points = [];
  const panel = () => data.panels[+panelSelect.value];
  const layer = () => panel().layers[+layerSelect.value];
  const fill = (select, names) => select.replaceChildren(...names.map((name, i) => el("option", { value: i, textContent: name })));

  // positions centred on 0, in data units; spacing sets the size of one point
  function prepare() {
    const { x, y } = panel();
    const mid = (v) => (Math.min(...v) + Math.max(...v)) / 2;
    const cx = mid(x), cy = mid(y);
    points = x.map((v, i) => [v - cx, y[i] - cy]);
    const area = (Math.max(...x) - Math.min(...x) + 1) * (Math.max(...y) - Math.min(...y) + 1);
    radius = Math.sqrt(area / x.length) / (data.dot === "square" ? 2 : 2.4);
  }

  function draw() {
    const width = canvas.clientWidth, height = canvas.clientHeight, ratio = Math.min(devicePixelRatio, 2);
    if (!width) return;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.fillStyle = "#0b0f15";
    g.fillRect(0, 0, width, height);
    const turned = points.map(([x, y]) => [[x, y], [-y, x], [-x, -y], [y, -x]][turn]);
    let wide = 1, tall = 1;
    for (const [x, y] of turned) {
      wide = Math.max(wide, Math.abs(x) * 2 + radius * 2);
      tall = Math.max(tall, Math.abs(y) * 2 + radius * 2);
    }
    const scale = Math.min(width / wide, height / tall) * 0.95 * zoom;
    const size = Math.max(1.2, radius * scale * 2);
    const { kind, values } = layer();
    turned.forEach(([x, y], i) => {
      if (kind === "cat" && hidden.has(values[i])) return;
      const px = width / 2 + pan[0] + x * scale, py = height / 2 + pan[1] + y * scale;
      if (px < -size || py < -size || px > width + size || py > height + size) return;
      g.fillStyle = kind === "cat" ? data.categories[values[i]].colour : ramp(values[i] / 255);
      if (data.dot === "square") g.fillRect(px - size / 2, py - size / 2, size + 0.5, size + 0.5);
      else {
        g.beginPath();
        g.arc(px, py, size / 2, 0, 7);
        g.fill();
      }
    });
  }

  function showLegend() {
    const { kind, values, name } = layer();
    if (kind === "cat") {
      const counts = data.categories.map((_, i) => values.filter((v) => v === i).length);
      legend.replaceChildren(...data.categories.map((c, i) => {
        const input = el("input", { type: "checkbox", checked: !hidden.has(i) });
        input.onchange = () => { input.checked ? hidden.delete(i) : hidden.add(i); draw(); };
        const swatch = el("span", { className: "swatch" });
        swatch.style.background = c.colour;
        return el("label", {}, input, swatch, `${c.name} (${counts[i].toLocaleString("en")})`);
      }));
      note.textContent = "Untick a name to hide it.";
    } else {
      const bar = el("span", { className: "ramp" });
      bar.style.background = `linear-gradient(90deg, ${[0, 0.33, 0.66, 1].map(ramp).join(",")})`;
      legend.replaceChildren(el("span", { textContent: "low" }), bar, el("span", { textContent: "high" }));
      note.textContent = `Scale: ${data.scale}.`;
    }
    canvas.setAttribute("aria-label", `Map of ${panel().name}, showing ${name}`);
  }

  function choosePanel() {
    const keep = layerSelect.value;
    fill(layerSelect, panel().layers.map((l) => l.name));
    layerSelect.value = keep && panel().layers[keep] ? keep : 0;
    prepare();
    reset();
  }
  function reset() { zoom = 1; pan = [0, 0]; showLegend(); draw(); }
  const magnify = (factor) => {
    const next = Math.min(12, Math.max(1, zoom * factor));
    pan = pan.map((v) => (v * next) / zoom);
    zoom = next;
    draw();
  };

  fill(panelSelect, data.panels.map((p) => p.name));
  panelSelect.hidden = data.panels.length < 2;
  panelSelect.onchange = choosePanel;
  layerSelect.onchange = () => { showLegend(); draw(); };
  const actions = { in: () => magnify(1.5), out: () => magnify(1 / 1.5), turn: () => { turn = (turn + 1) % 4; pan = [0, 0]; draw(); }, reset: () => { turn = 0; reset(); } };
  root.querySelectorAll("button[data-act]").forEach((b) => (b.onclick = actions[b.dataset.act]));

  let from = null;
  canvas.addEventListener("pointerdown", (e) => { from = [e.clientX - pan[0], e.clientY - pan[1]]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => { if (from) { pan = [e.clientX - from[0], e.clientY - from[1]]; draw(); } });
  canvas.addEventListener("pointerup", () => (from = null));
  canvas.addEventListener("pointercancel", () => (from = null));
  canvas.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [30, 0], ArrowRight: [-30, 0], ArrowUp: [0, 30], ArrowDown: [0, -30] }[e.key];
    if (step) pan = [pan[0] + step[0], pan[1] + step[1]];
    else if (e.key === "+" || e.key === "=") return magnify(1.5);
    else if (e.key === "-") return magnify(1 / 1.5);
    else return;
    e.preventDefault();
    draw();
  });
  new ResizeObserver(draw).observe(canvas);
  choosePanel();
}
