// Smallest two-sided p-value an exact rank test can give for two groups of n donors: 2 / C(2n, n).
export default function minp(root) {
  const input = root.querySelector("input");
  const out = root.querySelector("[data-out]");
  function render() {
    const n = Number(input.value);
    let ways = 1;
    for (let i = 1; i <= n; i++) ways = (ways * (n + i)) / i;
    ways = Math.round(ways);
    const p = Math.min(1, 2 / ways);
    input.nextElementSibling.textContent = n;
    out.textContent = `${ways.toLocaleString("en-GB")} ways to split ${2 * n} donors into two groups of ${n}. ` +
      `Smallest possible p = ${p < 0.001 ? p.toExponential(1) : p.toFixed(3)}. ` +
      (p < 0.05 ? "A result below 0.05 is possible." : "No result can fall below 0.05, however large the difference.");
  }
  input.oninput = render;
  render();
}
