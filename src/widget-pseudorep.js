// Simulated studies with NO true difference between two groups of patients. Counts how often each
// of two analyses declares a difference at p < 0.05.
const STUDIES = 2000;
const BASE = 0.12; // average share of the cell type, in both groups

function generator(seed) {
  const rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  return () => Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand());
}

// regularised incomplete beta function (continued fraction, Numerical Recipes 6.4)
function logGamma(x) {
  const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953];
  let y = x, sum = 1.000000000190015;
  for (const k of c) sum += k / ++y;
  const t = x + 5.5;
  return (x + 0.5) * Math.log(t) - t + Math.log((2.5066282746310005 * sum) / x);
}
function fraction(a, b, x) {
  const tiny = 1e-30, near = (v) => (Math.abs(v) < tiny ? tiny : v);
  let c = 1, d = 1 / near(1 - ((a + b) * x) / (a + 1)), h = d;
  for (let m = 1; m <= 200; m++) {
    for (const aa of [(m * (b - m) * x) / ((a - 1 + 2 * m) * (a + 2 * m)), (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 1 + 2 * m))]) {
      d = 1 / near(1 + aa * d);
      c = near(1 + aa / c);
      h *= d * c;
    }
    if (Math.abs(d * c - 1) < 1e-10) break;
  }
  return h;
}
function incompleteBeta(a, b, x) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const front = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (front * fraction(a, b, x)) / a : 1 - (front * fraction(b, a, 1 - x)) / b;
}

// two-sided p-value of Welch's t test
export function welch(a, b) {
  const stats = (v) => {
    const mean = v.reduce((s, x) => s + x, 0) / v.length;
    return { mean, se2: v.reduce((s, x) => s + (x - mean) ** 2, 0) / (v.length - 1) / v.length, n: v.length };
  };
  const p = stats(a), q = stats(b), se2 = p.se2 + q.se2;
  if (se2 === 0) return 1;
  const t = (p.mean - q.mean) / Math.sqrt(se2);
  const df = se2 ** 2 / (p.se2 ** 2 / (p.n - 1) + q.se2 ** 2 / (q.n - 1));
  return incompleteBeta(df / 2, 0.5, df / (df + t * t));
}

// share of studies called "different" by (a) pooling all cells and (b) comparing patient values
export function simulate(patients, cells, spread) {
  const normal = generator(7);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  let pooled = 0, perPatient = 0;
  for (let s = 0; s < STUDIES; s++) {
    const groups = [0, 1].map(() => Array.from({ length: patients }, () => {
      const own = clamp(BASE + spread * normal());          // this patient's true share
      return clamp(own + Math.sqrt((own * (1 - own)) / cells) * normal()); // what the section shows (normal approximation)
    }));
    const [p1, p2] = groups.map((g) => g.reduce((a, b) => a + b, 0) / patients);
    const n = patients * cells;
    const se = Math.sqrt((p1 * (1 - p1) + p2 * (1 - p2)) / n);
    if (se > 0 && Math.abs(p1 - p2) / se > 1.959964) pooled++;
    if (welch(groups[0], groups[1]) < 0.05) perPatient++;
  }
  return { pooled: pooled / STUDIES, perPatient: perPatient / STUDIES };
}

export default function pseudorep(root) {
  const [patients, cells, spread] = root.querySelectorAll("input");
  const body = root.querySelector("tbody");

  function render() {
    const k = Number(patients.value), m = Number(cells.value), sd = Number(spread.value);
    root.querySelector("[data-patients]").textContent = k;
    root.querySelector("[data-cells]").textContent = m.toLocaleString("en-GB");
    root.querySelector("[data-spread]").textContent = sd;
    const result = simulate(k, m, sd / 100);
    body.replaceChildren(...[
      ["Pool all cells, then compare two proportions", result.pooled],
      ["One value per patient, then Welch t test", result.perPatient],
    ].map(([name, share]) => {
      const row = document.createElement("tr");
      for (const text of [name, `${Math.round(share * 1000) / 10}%`]) row.append(Object.assign(document.createElement("td"), { textContent: text }));
      return row;
    }));
  }
  patients.oninput = cells.oninput = spread.oninput = render;
  render();
}
