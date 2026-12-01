// Front page (index.html). Imported by build.mjs.
const arrow = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const go = `<a class="go" href="contents.html">Get started ${arrow}</a>`;

// small drawings, one per way of keeping position
const svg = (body) => `<svg viewBox="0 0 240 120" aria-hidden="true">${body}</svg>`;
const grid = (f) => Array.from({ length: 8 * 4 }, (_, i) => f(24 + (i % 8) * 27, 18 + Math.floor(i / 8) * 28, i)).join("");
const cells = grid((x, y) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="11" fill="none" stroke="#3a4759"/>`);

const WAYS = [
  ["Image the molecules", "Probes or antibodies bind in the section and a microscope records where the light comes from, over repeated rounds.", "14-merfish", "MERFISH, chapter 14",
    svg(cells + grid((x, y, i) => (i % 3 ? `<circle cx="${x - 4 + (i % 5) * 2}" cy="${y - 3 + (i % 4) * 2}" r="3" fill="${["#47d7ff", "#ffd84a", "#ff6bd0"][i % 7 % 3]}"/>` : "")))],
  ["Capture on a barcoded surface", "The section lies on primers that carry a barcode for each location. A sequencer later reads gene and place together.", "18-spot-arrays", "Spot arrays, chapter 18",
    svg(grid((x, y, i) => `<circle cx="${x}" cy="${y}" r="10" fill="#47d7ff" fill-opacity="${[0.12, 0.3, 0.55, 0.85][(i * 5 + (i >> 3)) % 4]}" stroke="#47d7ff" stroke-opacity=".5"/>`))],
  ["Cut out regions", "Chosen cells are lifted from the section under the microscope and analysed as small samples.", "20-roi-methods", "Region methods, chapter 20",
    svg(cells + '<path d="M66 36C92 14 138 28 132 58S96 100 70 82 46 54 66 36Z" fill="#6ee7a0" fill-opacity=".16" stroke="#6ee7a0" stroke-width="2.5" stroke-dasharray="7 5"/>')],
  ["Scan the surface", "A laser or beam visits one point after another. In mass spectrometry imaging, the molecules released at each point are weighed.", "24-mass-spec-imaging", "Mass spectrometry imaging, chapter 24",
    svg(grid((x, y, i) => `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" fill="${i < 19 ? "#ffd84a" : "none"}" fill-opacity="${[0.2, 0.45, 0.8][(i * 7) % 3]}" stroke="#3a4759"/>`) + '<path d="M120 4 105 74" stroke="#ff6bd0" stroke-width="2"/><circle cx="105" cy="74" r="4" fill="#ff6bd0"/>')],
];

export function landing({ parts, written, scenes, esc, notes }) {
  const range = (list) => (list.length > 1 ? `${list[0].n} to ${list.at(-1).n}` : `${list[0].n}`);
  const rows = parts.map((p) => {
    const have = p.chapters.filter((c) => written.includes(c));
    const numbered = have.filter((c) => c.n !== "S");
    return have.length ? `<li><a href="${have[0].file}.html">${esc(p.title)}<small>${numbered.length > 1 ? "Chapters" : "Chapter"} ${range(numbered)}</small></a></li>` : "";
  }).join("\n");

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
<nav class="top" aria-label="Site"><a href="index.html">Spatial Omics Handbook</a><span><a href="#latest" data-latest hidden>Latest</a><a href="contents.html">All chapters</a></span></nav>
<main id="main">
<header class="hero">
<canvas id="tissue" role="img" aria-label="Drawing of a tissue section. A lens over it shows coloured dots, standing for RNA molecules, inside each cell."></canvas>
<div class="copy wrap">
<h1>A tissue is not a soup.</h1>
<p>Spatial omics measures many molecules and keeps track of where each came from. This handbook teaches it from the beginning.</p>
<div class="actions">${go}<a href="02-twenty-minutes.html">Read the 20-minute overview</a></div>
</div>
<p class="note">A drawing, not data. Move over the tissue to look inside.</p>
</header>

<section class="wrap" aria-labelledby="latest" data-latest hidden>
<h2 id="latest">Latest in spatial omics</h2>
<p class="intro">Papers and preprints with spatial omics terms in the title, from <a href="https://europepmc.org/">Europe PMC</a>, releases of selected open-source tools, from GitHub, and spatial-related posts from community blogs and forums. Summaries are quoted from the source; none has been checked or reviewed for this handbook. <span id="checked"></span></p>
<div class="filters" role="group" aria-label="Show"><button class="ctl" type="button" data-feed="items" aria-pressed="true">Papers</button><button class="ctl" type="button" data-feed="releases" aria-pressed="false">Tool releases</button><button class="ctl" type="button" data-feed="posts" aria-pressed="false">Community</button></div>
<ul class="news" id="news"></ul>
<button class="ctl" type="button" id="more">Show more</button>
</section>

<section class="wrap" aria-labelledby="ways">
<h2 id="ways">Four ways to remember where</h2>
<p class="intro">Grind up a tissue and the arrangement is gone. These methods keep it, each at a different price in breadth, detail, area and sensitivity.</p>
<ul class="ways">
${WAYS.map(([title, text, file, label, drawing]) => `<li>${drawing}<h3>${title}</h3><div><p>${text}</p><a href="${file}.html">${label}</a></div></li>`).join("\n")}
</ul>
</section>

<section class="wrap inside" aria-labelledby="inside">
<div>
<h2 id="inside">What is inside</h2>
<p>${written.filter((c) => c.n !== "S").length} chapters, ${scenes} animated 3D scenes, interactive widgets and worked examples in Python and R. No background in both biology and computing is assumed.</p>
</div>
<ul class="partlist">
${rows}
</ul>
</section>

<section class="wrap close" aria-labelledby="start">
<h2 id="start">Start with position.</h2>
<div class="actions">${go}</div>
</section>
</main>
${notes ? `<footer class="wrap">${notes}</footer>` : ""}
<script src="assets/news.js" defer></script>
<script src="assets/landing.js" defer></script>
</body>
</html>`;
}
