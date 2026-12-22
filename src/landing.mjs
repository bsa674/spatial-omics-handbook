// Front page (index.html). Imported by build.mjs.

// The hero picture: five drawn (synthetic) levels, organ to gene, that landing.js zooms through.
// All share one 1200 x 600 frame (y from -175) behind the hero text, and the thing the next level enlarges
// sits at its centre (600, 125). Phones show only the middle of the frame.

// Tissue: each cell is the part of the plane nearer to its seed than to any other (a Voronoi cell),
// which packs them the way an epithelium does.
function tissue() {
  const W = 1200, H = 250, STEP = 36, TOP = -175, BOTTOM = 425;
  let s = 11;
  const rand = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const duct = (x) => H * 0.52 + 30 * Math.sin(x / 130);
  // half-width of the duct's lumen: it tapers shut before the edges, so the section stays in one piece
  const lumen = (x) => 17 * Math.sqrt(Math.max(0, 1 - ((x - 520) / 330) ** 2));
  const wall = ([x, y]) => Math.abs(y - duct(x)) - lumen(x);
  const kind = ([x, y]) => (lumen(x) > 4 && wall([x, y]) < STEP * 1.1 ? "duct" : Math.hypot(x - 960, y - 90) < 70 ? "immune" : "stroma");

  const seeds = [];
  for (let row = 0, y = TOP - STEP * 2; y <= BOTTOM + STEP * 2; row++, y += STEP * 0.87)
    for (let x = (row % 2) * STEP * 0.5 - STEP; x <= W + STEP; x += STEP)
      seeds.push([x + (rand() - 0.5) * STEP * 0.6, y + (rand() - 0.5) * STEP * 0.6]);

  const cell = (p) => {
    let poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [p[0] + i * STEP, p[1] + j * STEP]);
    for (const q of seeds) {
      const dx = q[0] - p[0], dy = q[1] - p[1];
      if (q === p || Math.hypot(dx, dy) > STEP * 3) continue;
      const side = ([x, y]) => (x - (p[0] + q[0]) / 2) * dx + (y - (p[1] + q[1]) / 2) * dy; // > 0 is nearer q
      poly = poly.flatMap((a, i) => {
        const b = poly[(i + 1) % poly.length], sa = side(a), sb = side(b), kept = sa <= 0 ? [a] : [];
        if (sa <= 0 !== sb <= 0) kept.push(a.map((v, k) => v + (b[k] - v) * (sa / (sa - sb))));
        return kept;
      });
    }
    return poly;
  };

  const inside = ([x, y]) => x > -STEP / 2 && x < W + STEP / 2 && y > TOP - STEP / 2 && y < BOTTOM + STEP / 2;

  const cells = seeds.filter((p) => inside(p) && (lumen(p[0]) < 4 || wall(p) > STEP * 0.15)).map((p) => {
    const points = cell(p).map(([x, y]) => `${(p[0] + (x - p[0]) * 0.92).toFixed(1)},${(p[1] + (y - p[1]) * 0.92).toFixed(1)}`).join(" ");
    const type = kind(p), r = type === "immune" ? 7 : 4 + rand() * 2;
    return `<g class="${type}"><polygon points="${points}"/><ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * 0.8).toFixed(1)}" transform="rotate(${Math.round(rand() * 180)} ${p[0].toFixed(1)} ${p[1].toFixed(1)})"/></g>`;
  });
  const off = ([x, y]) => Math.hypot(x - W / 2, y - H / 2);
  const mid = seeds.filter((p) => inside(p) && (lumen(p[0]) < 4 || wall(p) > STEP * 0.15)).sort((a, b) => off(a) - off(b))[0];
  const shift = `translate(${(W / 2 - mid[0]).toFixed(1)} ${(H / 2 - mid[1]).toFixed(1)})`;
  return `<g transform="${shift}">${cells.join("")}</g><circle class="mark" cx="600" cy="125" r="21"/>`;
}

// a kidney cut open, placed so that a piece of its outer layer is at the centre
const organ = () => `<g class="organ-art"><g transform="translate(600 125) scale(1.7) translate(-600 -125)"><g transform="translate(684 125)">
<path class="kidney" d="M-10-112C-70-110-100-62-98-4S-62 112-4 112 82 78 82 40C82 18 46 20 46 0S82-18 82-42C80-84 44-114-10-112Z"/>
${[[-52, -62, -40], [-66, -2, -90], [-50, 60, -140], [2, 76, 175], [4, -76, 5]].map(([x, y, turn]) => `<path class="pyramid" transform="translate(${x} ${y}) rotate(${turn})" d="M-17-14Q0-24 17-14L3 26Q0 30-3 26Z"/>`).join("")}
<path class="ureter" d="M62 4C100 6 106 40 108 122"/>
</g><rect class="mark" x="586" y="111" width="28" height="28" rx="3"/></g></g>`;

// one cell: a nucleus and RNA molecules, one of them at the centre
function cell() {
  let s = 5;
  const rand = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const rna = (x, y, turn) => `<path class="rna" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${turn.toFixed(0)})" d="M-11 0q5.5-8 11 0t11 0"/>`;
  const molecules = Array.from({ length: 34 }, (_, i) => {
    const a = (i / 34) * Math.PI * 2 + rand() * 0.3, d = 0.35 + rand() * 0.5;
    return [600 + Math.cos(a) * 175 * d, 125 + Math.sin(a) * 105 * d];
  }).filter(([x, y]) => Math.hypot(x - 530, y - 118) > 60 && Math.hypot(x - 600, y - 125) > 30);
  return `<g transform="translate(600 125) scale(1.45) translate(-600 -125)"><path class="membrane" d="M420 112C424 40 506 8 596 14S770 26 786 108 724 238 616 236 416 196 420 112Z"/>
<ellipse class="nucleus" cx="526" cy="118" rx="50" ry="44"/>
${molecules.map(([x, y]) => rna(x, y, rand() * 180)).join("")}${rna(600, 125, 0)}<circle class="mark" cx="600" cy="125" r="21"/></g>`;
}

// one RNA molecule: a single strand with its bases
function strand() {
  let s = 23;
  const rand = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const y = (x) => 105 + 34 * Math.sin((x - 600) / 95);
  const path = Array.from({ length: 121 }, (_, i) => `${i ? "L" : "M"}${i * 10} ${y(i * 10).toFixed(1)}`).join("");
  const bases = Array.from({ length: 40 }, (_, i) => {
    const x = 15 + i * 30, b = "AUGC"[Math.floor(rand() * 4)];
    return `<g class="base ${b}"><path d="M${x} ${y(x).toFixed(1)}v30"/></g>`;
  });
  return `<path class="backbone" d="${path}"/>${bases.join("")}`;
}

// DNA double helix with one stretch marked as the gene
function gene() {
  const inGene = (x) => x >= 450 && x <= 750;
  const y = (x, phase) => 112 + 46 * Math.sin((x - 600) / 42 + phase);
  const part = (from, to, phase) => Array.from({ length: (to - from) / 5 + 1 }, (_, i) => `${i ? "L" : "M"}${from + i * 5} ${y(from + i * 5, phase).toFixed(1)}`).join("");
  const rungs = Array.from({ length: 67 }, (_, i) => 6 + i * 18).map((x) => `<path class="rung${inGene(x) ? " on" : ""}" d="M${x} ${y(x, 0).toFixed(1)}L${x} ${y(x, 2.2).toFixed(1)}"/>`);
  const strands = [0, 2.2].map((p) => [[0, 450, ""], [450, 750, " on"], [750, 1200, ""]].map(([a, b, on]) => `<path class="helix${on}" d="${part(a, b, p)}"/>`).join(""));
  return `${rungs.join("")}${strands.join("")}`;
}

const LEVELS = [organ, tissue, cell, strand, gene];

const zoom = () => `<figure class="zoom">
<svg class="section-art" viewBox="0 -175 1200 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Drawing, not to scale, that zooms from a kidney into a tissue section, one cell, an RNA molecule and the DNA of its gene.">
${LEVELS.map((draw, i) => `<g class="level ${i ? "ahead" : "now"}">${draw()}</g>`).join("\n")}
</svg>
<button type="button" id="play" aria-label="Pause animation"></button>
</figure>`;

const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");

// one card per part of the book: its title opens the part's first chapter, the rest says what is inside
const map = (parts) => `<section class="parts wrap" aria-labelledby="inside">
<h2 id="inside">What is inside</h2>
<ol class="grid">${parts.filter((p) => p.chapters.length).map((p) => `<li>
<a href="${p.chapters[0].file}.html">${esc(p.title)}</a>
<span class="count">${p.chapters.length} chapter${p.chapters.length > 1 ? "s" : ""}</span>
<p>${p.chapters.map((c) => esc(c.title)).join(" · ")}</p>
</li>`).join("")}</ol>
</section>`;

export function landing({ notes, parts }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#05070a">
<meta name="description" content="A free handbook on spatial omics for people new to the field.">
<title>Spatial Omics Handbook</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' fill='%2305070a'/%3E%3Ccircle cx='5' cy='6' r='2.5' fill='%2347d7ff'/%3E%3Ccircle cx='11' cy='10' r='2.5' fill='%23ffd84a'/%3E%3C/svg%3E">
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="assets/styles.css">
<link rel="stylesheet" href="assets/landing.css">
</head>
<body class="landing">
<a class="skip" href="#main">Skip to content</a>
<nav class="top wrap" aria-label="Site"><a href="index.html">Spatial Omics Handbook</a><a href="contents.html">All chapters</a></nav>
<main id="main">
<header class="hero">
<h1>A tissue is not a soup.</h1>
<p>Learn spatial omics from the beginning.</p>
<div class="actions"><a class="go" href="contents.html">Get started</a><a href="02-twenty-minutes.html">20-minute overview</a></div>
${zoom()}
</header>
${map(parts)}

<section class="latest wrap" aria-labelledby="latest" data-latest hidden>
<div>
<h2 id="latest">Latest in spatial omics</h2>
<p>Quoted from <a href="https://europepmc.org/">Europe PMC</a>, GitHub and community sites. Not reviewed for this handbook.</p>
<p id="checked"></p>
</div>
<div>
<ul class="news" id="news"></ul>
<button class="ctl" type="button" id="more">Show more</button>
</div>
</section>
</main>
${notes ? `<footer class="wrap">${notes}</footer>` : ""}
<script src="assets/news.js" defer></script>
<script src="assets/landing.js" defer></script>
</body>
</html>`;
}
