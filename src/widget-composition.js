// Counts of three cell types in two samples: shows that shares move even when counts do not.
import { el } from "./stage.js";

export default function composition(root) {
  const inputs = [...root.querySelectorAll("input")];
  const body = root.querySelector("tbody");
  const note = root.querySelector("[data-note]");
  const names = ["Tumour", "T cell", "Other"];
  const before = [200, 200, 600];

  function render() {
    const after = inputs.map((i) => Number(i.value));
    const total = after.reduce((a, b) => a + b, 0);
    inputs.forEach((i, k) => (i.nextElementSibling.textContent = after[k]));
    const share = (v, sum) => (sum ? `${((100 * v) / sum).toFixed(1)}%` : "none");
    body.replaceChildren(...names.map((name, k) => el("tr", {},
      el("td", { textContent: name }), el("td", { textContent: before[k] }), el("td", { textContent: share(before[k], 1000) }),
      el("td", { textContent: after[k] }), el("td", { textContent: share(after[k], total) }))));
    note.textContent = after[1] === before[1] && total !== 1000
      ? "The number of T cells has not changed, yet its share has."
      : `T cells: count ${before[1]} to ${after[1]}, share ${share(before[1], 1000)} to ${share(after[1], total)}.`;
  }
  inputs.forEach((i) => (i.oninput = render));
  render();
}
