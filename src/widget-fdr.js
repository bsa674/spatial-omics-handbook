// Simulated screen of 1,000 genes: how three decision rules behave. Same random draws every time,
// so moving a slider changes only what the slider controls.
const GENES = 1000;
const ALPHA = 0.05;

function draws() {
  let seed = 4;
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  return Array.from({ length: GENES }, () => Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand()));
}

// two-sided p-value of a standard normal score (Abramowitz and Stegun 7.1.26)
function pValue(z) {
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  return t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429)))) * Math.exp(-x * x);
}

export default function fdr(root) {
  const noise = draws();
  const [count, effect] = root.querySelectorAll("input");
  const body = root.querySelector("tbody");

  function render() {
    const k = Number(count.value), shift = Number(effect.value);
    root.querySelector("[data-k]").textContent = k;
    root.querySelector("[data-effect]").textContent = shift.toFixed(1);
    // the first k genes are the ones that truly differ
    const genes = noise.map((z, i) => ({ truth: i < k, p: pValue(z + (i < k ? shift : 0)) }));
    const sorted = genes.map((g) => g.p).sort((a, b) => a - b);
    let cut = 0;
    sorted.forEach((p, i) => { if (p <= ((i + 1) / GENES) * ALPHA) cut = p; });
    const rules = [
      ["p below 0.05, uncorrected", (p) => p < ALPHA],
      ["Benjamini-Hochberg, FDR 0.05", (p) => p <= cut],
      ["Bonferroni", (p) => p <= ALPHA / GENES],
    ];
    body.replaceChildren(...rules.map(([name, accept]) => {
      const hits = genes.filter((g) => accept(g.p));
      const real = hits.filter((g) => g.truth).length;
      const wrong = hits.length - real;
      const row = document.createElement("tr");
      for (const text of [name, hits.length, hits.length ? `${wrong} (${Math.round((100 * wrong) / hits.length)}%)` : "0", `${real} of ${k}`]) {
        row.append(Object.assign(document.createElement("td"), { textContent: text }));
      }
      return row;
    }));
  }
  count.oninput = effect.oninput = render;
  render();
}
