// Spots on a hexagonal grid over cells: covered share of the surface and cell areas per spot.
export default function spots(root) {
  const [diameter, pitch, cell] = root.querySelectorAll("input");
  const out = root.querySelector("[data-out]");
  const svg = root.querySelector("svg");
  const shape = (attrs) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    return node;
  };
  function render() {
    const d = Number(diameter.value), p = Math.max(Number(pitch.value), d), c = Number(cell.value);
    pitch.value = p;
    [[diameter, d], [pitch, p], [cell, c]].forEach(([i, v]) => (i.nextElementSibling.textContent = `${v} µm`));
    const covered = (Math.PI * d * d) / 4 / ((Math.sqrt(3) / 2) * p * p);
    const per = (d * d) / (c * c);
    out.textContent = `Spots cover about ${Math.round(covered * 100)}% of the surface. One spot has the area of about ` +
      `${per < 10 ? per.toFixed(1) : Math.round(per)} cells of ${c} µm.`;
    const parts = [];
    // drawn at 1 µm = 1 unit, in a 400 x 200 window; very fine grids are drawn only partly to stay quick
    for (let row = 0, y = 0; y < 200 + p && parts.length < 4000; row++, y += (Math.sqrt(3) / 2) * p) {
      for (let x = row % 2 ? p / 2 : 0; x < 400 + p; x += p) parts.push(shape({ cx: x, cy: y, r: d / 2, fill: "#47d7ff", "fill-opacity": 0.35, stroke: "#47d7ff", "stroke-width": 0.5 }));
    }
    for (let y = c / 2; y < 200; y += c) for (let x = c / 2; x < 400; x += c) parts.push(shape({ cx: x, cy: y, r: c * 0.45, fill: "none", stroke: "#93a0b3", "stroke-width": 0.5 }));
    svg.replaceChildren(...parts);
  }
  diameter.oninput = pitch.oninput = cell.oninput = render;
  render();
}
