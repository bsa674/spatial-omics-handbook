// Rayleigh limit 0.61 * wavelength / NA, and the summed brightness of two blurred points.
export default function optics(root) {
  const [wave, na, gap] = root.querySelectorAll("input");
  const out = root.querySelector("[data-out]");
  const line = root.querySelector("path[data-curve]");
  const marks = root.querySelectorAll("line[data-point]");
  function render() {
    const w = Number(wave.value), a = Number(na.value), s = Number(gap.value);
    const limit = (0.61 * w) / a;
    wave.nextElementSibling.textContent = `${w} nm`;
    na.nextElementSibling.textContent = a.toFixed(2);
    gap.nextElementSibling.textContent = `${s} nm`;
    // each point blurred to a Gaussian of standard deviation 0.21 * wavelength / NA (an approximation)
    const sd = (0.21 * w) / a;
    const light = (x) => Math.exp(-((x - s / 2) ** 2) / (2 * sd * sd)) + Math.exp(-((x + s / 2) ** 2) / (2 * sd * sd));
    const xs = Array.from({ length: 201 }, (_, i) => -1000 + i * 10);
    const top = Math.max(...xs.map(light));
    line.setAttribute("d", xs.map((x, i) => `${i ? "L" : "M"}${(x + 1000) / 5} ${170 - (150 * light(x)) / top}`).join(""));
    marks.forEach((m, i) => {
      const x = (1000 + (i ? s / 2 : -s / 2)) / 5;
      m.setAttribute("x1", x);
      m.setAttribute("x2", x);
    });
    out.textContent = `Limit about ${Math.round(limit)} nm. Two points ${s} nm apart are ` +
      (s >= limit ? "far enough apart to be told apart." : "closer than the limit: expect them to merge or nearly merge.");
  }
  wave.oninput = na.oninput = gap.oninput = render;
  render();
}
