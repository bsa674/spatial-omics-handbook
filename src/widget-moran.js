// Moran's I on a small grid (four neighbours, equal weights), for chosen and shuffled patterns.
const N = 12;

export function moranI(v, n = N) {
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  let cross = 0, links = 0, spread = 0;
  for (let i = 0; i < v.length; i++) {
    spread += (v[i] - mean) ** 2;
    const x = i % n, y = Math.floor(i / n);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (x + dx < 0 || x + dx >= n || y + dy < 0 || y + dy >= n) continue;
      cross += (v[i] - mean) * (v[i + dx + dy * n] - mean);
      links++;
    }
  }
  return spread ? ((v.length / links) * cross) / spread : 0;
}

const PATTERNS = {
  halves: (x) => (x < N / 2 ? 1 : 0),
  patch: (x, y) => (x >= 3 && x < 8 && y >= 3 && y < 8 ? 1 : 0),
  stripes: (x) => (x % 4 < 2 ? 1 : 0),
  board: (x, y) => (x + y) % 2,
};

export default function moran(root) {
  const svg = root.querySelector("svg");
  const out = root.querySelector("[data-out]");
  let values = [];
  function draw(what) {
    svg.replaceChildren(...values.map((v, i) => {
      const r = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      for (const [k, val] of Object.entries({ x: (i % N) * 20 + 1, y: Math.floor(i / N) * 20 + 1, width: 18, height: 18,
        fill: v ? "#ffd84a" : "#121822", stroke: "#93a0b3", "stroke-width": 0.6 })) r.setAttribute(k, val);
      return r;
    }));
    const i = moranI(values);
    out.textContent = `${what}: Moran's I = ${i.toFixed(2)}. Bright squares: ${values.filter(Boolean).length} of ${N * N}.`;
    svg.setAttribute("aria-label", `Grid of bright and dark squares. ${what}. Moran's I ${i.toFixed(2)}`);
  }
  function set(name, label) {
    values = Array.from({ length: N * N }, (_, i) => PATTERNS[name](i % N, Math.floor(i / N)));
    draw(label);
  }
  root.querySelectorAll("button[data-pattern]").forEach((b) => (b.onclick = () => set(b.dataset.pattern, b.textContent)));
  root.querySelector("button[data-shuffle]").onclick = () => {
    for (let i = values.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [values[i], values[j]] = [values[j], values[i]];
    }
    draw("Shuffled positions");
  };
  set("halves", "Two halves");
}
