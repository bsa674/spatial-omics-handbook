// Markdown chapters -> offline static site.
//   node build.mjs                 build everything
//   node build.mjs --lint 03-cells check one chapter without writing anything
import { build as esbuild } from "esbuild";
import { landing } from "./src/landing.mjs";
import MarkdownIt from "markdown-it";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

// Ranks search matches: chapter title, then section title, then body text, then by how often the words appear.
// Shipped as source inside search-index.js so the front page and chapter pages share it; check.mjs tests it.
const searchRank = `window.searchRank = (q) => {
  const tier = (s) => s.title.toLowerCase().includes(q) ? (s.url.includes("#") ? 1 : 0) : s.text.toLowerCase().includes(q) ? 2 : 3;
  const times = (s) => s.text.toLowerCase().split(q).length - 1;
  return (window.SEARCH ?? []).map((s) => [s, tier(s), times(s)]).filter((r) => r[1] < 3)
    .sort((a, b) => a[1] - b[1] || b[2] - a[2]).map((r) => r[0]);
};`;

const read = (p) => readFileSync(p, "utf8");
const json = (p) => JSON.parse(read(p));
const list = (dir, ext) => (existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(ext)).sort() : []);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const slug = (s) => s.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const lintOnly = process.argv[2] === "--lint" ? process.argv[3] : null;
// `--public` writes docs/ (served by GitHub Pages) without anything made from data that has no clear permission
// to republish: spatial ATAC, the cortex sections, the hypothalamus MERFISH copy and the in situ sequencing crop.
const PUBLIC = process.argv.includes("--public");
const SITE = PUBLIC ? "docs" : "site";
const RESTRICTED = /^(atac-|visium-|batch-|celltyping-|iss-|segmentation-assign|spatial-|domains|merfish-niches|communication|alignment|deconv-)/;
const available = (name) => existsSync(`examples/output/${name}`) && !(PUBLIC && RESTRICTED.test(name));
const LEFT_OUT = '<p class="box">A figure or viewer is left out of this copy, because permission to republish its data is unclear. ' +
  'Run the chapter&#39;s script and build the book on your own computer to see it.</p>';
const problems = [];

const toc = json("content/toc.json");
const chapters = toc.parts.flatMap((p) => p.chapters);
const written = chapters.filter((c) => c.file && existsSync(`content/${c.file}.md`));

// References and glossary: one shared file plus one fragment per chapter, so writers never collide.
const refs = {}, glossary = {};
const mergeRefs = (path) => {
  for (const [key, r] of Object.entries(json(path))) {
    if (refs[key] && (refs[key].doi ?? refs[key].url) !== (r.doi ?? r.url)) problems.push(`${path}: key ${key} already used for a different source`);
    refs[key] ??= r;
  }
};
const mergeGlossary = (path) => { for (const [k, v] of Object.entries(json(path))) glossary[k.toLowerCase()] ??= v; };
mergeRefs("research/references.json");
mergeGlossary("content/glossary.json");
for (const [dir, merge] of [["research/refs", mergeRefs], ["content/glossary.d", mergeGlossary]]) {
  for (const f of list(dir, ".json")) {
    if (lintOnly && f !== `${lintOnly}.json`) continue; // other writers may be mid-save
    try { merge(`${dir}/${f}`); } catch (e) { problems.push(`${dir}/${f}: ${e.message}`); }
  }
}

const md = new MarkdownIt({ html: true, typographer: false });
md.renderer.rules.table_open = () => '<div class="tablewrap"><table>\n';
md.renderer.rules.table_close = () => "</table></div>\n";
const TAGS = { peer: "peer-reviewed", preprint: "preprint", vendor: "vendor claim", general: "general knowledge", teach: "teaching example" };
const search = [];
const links = json("research/links.json"); // repository and documentation links per chapter
let totalWords = 0;
// counted from what this copy actually contains, for the front page's numbers
const shown = { scenes: new Set(), widgets: new Set(), refs: new Set() };

function nav(current) {
  // only the part holding this page starts open, so the current chapter is near the top of a 60-chapter list
  const parts = toc.parts.map((p) => `<details class="group"${p.chapters.some((c) => c.n === current) ? " open" : ""}><summary class="part">${esc(p.title)}</summary><ol>${p.chapters.map((c) =>
    `<li${c.n === current ? ' aria-current="page"' : ""}><span>${c.n}</span>${written.includes(c)
      ? `<a href="${c.file}.html">${esc(c.title)}${c.done ? "" : ' <em class="draft">draft</em>'}</a>` : `<span>${esc(c.title)}</span>`}</li>`).join("")}</ol></details>`).join("");
  const note = written.length < chapters.length ? '<p class="note">Linked chapters are written. The rest are planned.</p>' : "";
  return `<nav class="nav" aria-label="Chapters">
<button class="ctl menu" type="button" aria-expanded="false">Chapters</button>
<a class="brand" href="index.html" title="Back to the front page and latest news">Spatial Omics Handbook</a>
<div class="drawer">
<a class="latest-link" href="index.html#latest">Latest news</a>
<input type="search" id="search" placeholder="Search chapters" aria-label="Search chapters">
<ul class="results" id="results" aria-label="Search results"></ul>
<p class="sr-only" id="search-status" aria-live="polite"></p>
${note}${parts}
</div></nav>`;
}

const AI_NOTE = '<p class="meta">Written with AI assistance and not reviewed by a subject expert. Check the cited sources before relying on any statement.</p>';
const LICENCE_NOTE = '<p class="meta">Text and drawings: CC BY 4.0. Code: MIT. Data and software shown or linked keep their own licences. <a href="assets/licences/NOTICES.txt">Notices</a>.</p>';

function page(title, current, body, aside = "") {
  const data = [...new Set([...body.matchAll(/data-js="([\w.-]+)"/g)].map((m) => m[1]))];
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#05070a">
<title>${esc(title)}</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' fill='%2305070a'/%3E%3Ccircle cx='5' cy='6' r='2.5' fill='%2347d7ff'/%3E%3Ccircle cx='11' cy='10' r='2.5' fill='%23ffd84a'/%3E%3C/svg%3E">
<link rel="stylesheet" href="assets/fonts.css">
<link rel="stylesheet" href="assets/styles.css">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<div class="shell">
${nav(current)}
<main id="main"><article class="page">
${PUBLIC ? AI_NOTE : ""}
${body}
${PUBLIC ? LICENCE_NOTE : ""}
</article>${aside}</main>
</div>
<script src="assets/search-index.js" defer></script>
${data.map((f) => `<script src="assets/${f}" defer></script>`).join("\n")}
<script src="assets/app.js" defer></script>
</body>
</html>`;
}

// Turns "chapter 12", "chapters 3 to 5" and numbers in a "Chapter" table column into links.
function linkChapters(html, self) {
  const to = (n) => written.find((x) => String(x.n) === n && x !== self);
  const a = (n, text = n) => (to(n) ? `<a href="${to(n).file}.html">${text}</a>` : text);
  html = html.replace(/<table[\s\S]*?<\/table>/g, (table) => {
    const heads = [...table.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map((m) => m[1].trim());
    const col = heads.findIndex((h) => /^(Ch\.|Chapters?)$/.test(h));
    if (col < 0) return table;
    return table.replace(/<tr>[\s\S]*?<\/tr>/g, (row) => {
      let i = 0;
      return row.replace(/<td([^>]*)>([\s\S]*?)<\/td>/g, (cell, attrs, text) =>
        i++ === col && !text.includes("<a ") ? `<td${attrs}>${text.replace(/\bC?\d+\b/g, (n) => a(n))}</td>` : cell);
    });
  });
  let skip = 0;
  return html.split(/(<[^>]+>)/).map((part) => {
    if (part.startsWith("<")) {
      const tag = part.match(/^<(\/?)(a|pre|code|svg|button|script|h[1-6])\b/);
      if (tag && !part.endsWith("/>")) skip += tag[1] ? -1 : 1;
      return part;
    }
    if (skip) return part;
    return part.replace(/\b([Cc]hapters?)(\s+)(C?\d+(?:(?:,\s*|\s+to\s+|\s+and\s+)C?\d+\b)*)/g, (all, word, gap, list) =>
      /^C?\d+$/.test(list) ? a(list, all) : word + gap + list.replace(/C?\d+/g, (n) => a(n)));
  }).join("");
}

function chapter(c) {
  const used = [];
  const cite = (keys) => keys.split(";").map((k) => {
    const key = k.trim().replace(/^@/, "");
    if (!refs[key]) { problems.push(`${c.file}: unknown citation ${key}`); return "??"; }
    if (!used.includes(key)) used.push(key);
    const n = used.indexOf(key) + 1;
    return `<a href="#ref-${key}" aria-label="Reference ${n}">${n}</a>`;
  }).join(",");

  const include = (_, name) => {
    const path = `src/parts/${name}.html`;
    if (!existsSync(path)) { problems.push(`${c.file}: missing part ${name}`); return ""; }
    const part = read(path).replace(/\n\s*\n/g, "\n");
    const needs = part.match(/data-js="([\w.-]+)"/)?.[1];
    return needs && !available(needs) ? LEFT_OUT : part;
  };
  const example = (_, name) => {
    const path = `examples/output/${name}.md`;
    return existsSync(path) ? read(path) : `<p class="meta">Worked example “${name}” has not been run yet.</p>`;
  };

  // glossary keys are lower case; restore the capitals of names and acronyms for the printed list
  const CASED = Object.fromEntries(("CRISPR RNA DNA cDNA AnnData CCF CytAssist DBiT-seq DV200 FASTQ FFPE H&E HDST MERFISH OCT PCR RIN RNase " +
    "SpatialData TSS UMAP UMI Slide-seq Slide-tags Hamming Phred Poisson Stokes Laplacian Gaussian Nyquist T").split(" ").map((w) => [w.toLowerCase(), w]));
  const cased = (k) => k.replace(/h&e|[a-z0-9]+(?:-seq|-tags)?/g, (w) => CASED[w] ?? w);
  const allTerms = () => `<dl class="glossary">\n${Object.keys(glossary).sort((a, b) => a.localeCompare(b))
    .map((k) => `<dt>${esc(cased(k))}</dt><dd>${esc(glossary[k])}</dd>`).join("\n")}\n</dl>`;

  let src = read(`content/${c.file}.md`)
    .replace("{{glossary}}", allTerms)
    // markdown is not processed inside a raw <p>, so render the intro lines by hand (after citations below)
    .replace(/\{\{example:([\w-]+)\}\}/g, example)
    .replace(/\{\{include:([\w-]+)\}\}/g, include)
    .replace(/\[(@[\w-]+(?:\s*;\s*@[\w-]+)*)\]/g, (_, k) => `<sup class="cite">${cite(k)}</sup>`)
    .replace(/\{\{tag:(\w+)\}\}/g, (_, t) => `<span class="tag ${t === "preprint" ? "vendor" : t}">${TAGS[t] ?? t}</span>`)
    .replace(/\[\[([^\]|\n]+)(?:\|([^\]\n]+))?\]\]/g, (_, term, shown) => {
      const def = glossary[term.toLowerCase()];
      if (!def) { problems.push(`${c.file}: no glossary entry for "${term}"`); return shown ?? term; }
      return `<button type="button" class="term" data-def="${esc(def)}">${shown ?? term}</button>`;
    })
    .replace(/^(<p class="(?:meta|lede)">)(.*)(<\/p>)[ \t\r]*$/gm, (_, open, text, close) => open + md.renderInline(text) + close);

  // a link to a chapter that has no text yet would open a browser error, so show it as plain text
  let html = md.render(src).replace(/<a href="((?:\d\d|c\d)-[\w-]+)\.html(?:#[\w-]*)?"[^>]*>(.*?)<\/a>/g,
    (link, name, text) => (existsSync(`content/${name}.md`) ? link : `${text} (not yet written)`));
  if (links[c.file]) {
    const a = (u) => `<a href="${esc(u)}">${esc(u.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a>`;
    const block = `<h2>Code, data and documentation</h2>\n<div class="tablewrap"><table class="links">\n<tr><th>Name</th><th>What</th><th>Links</th></tr>\n${links[c.file]
      .map((l) => `<tr><td>${esc(l.name)}</td><td>${esc(l.what)}</td><td>${l.urls.map(a).join("<br>")}</td></tr>`).join("\n")}\n</table></div>\n`;
    const at = html.search(/<h2>(What is not covered|References)/);
    html = at < 0 ? html + block : html.slice(0, at) + block + html.slice(at);
  }
  // replace pictures that this copy may not (or does not) contain
  const missing = (block) => [...block.matchAll(/src="assets\/img\/([\w.-]+)"/g)].some((m) => !available(m[1]));
  html = html.replace(/<figure\b(?:(?!<\/figure>)[\s\S])*<\/figure>|<p><img [^>]*><\/p>/g, (block) => (missing(block) ? LEFT_OUT : block));
  html = linkChapters(html, c);
  const sections = [], ids = new Set(["results", "search", "main"]);
  html = html.replace(/<h([23])>(.*?)<\/h\1>/g, (_, level, text) => {
    let id = slug(text);
    while (ids.has(id)) id += "-2";
    ids.add(id);
    sections.push({ id, level, text: text.replace(/<[^>]+>/g, "") });
    return `<h${level} id="${id}">${text}</h${level}>`;
  });

  const entries = used.map((key) => {
    const r = refs[key];
    const link = r.doi ? `https://doi.org/${r.doi}` : r.url;
    if (!link || !r.authors || !r.title || !r.how) problems.push(`${c.file}: reference ${key} is incomplete`);
    return `<li id="ref-${key}">${esc(r.authors)} (${r.year}). ${esc(r.title)}. <i>${esc(r.venue)}</i>. <a href="${link}">${r.doi ?? r.url}</a><span class="how">${esc(r.how)}</span></li>`;
  }).join("\n");
  html = html.replace(/<p>\{\{references\}\}<\/p>/, () => `<ol class="refs">\n${entries}\n</ol>`);
  if (/\{\{(tag|include|example|references|glossary)/.test(html)) problems.push(`${c.file}: unresolved {{ }} marker`);
  for (const [, target] of html.matchAll(/href="(\d\d-[\w-]+)\.html/g)) {
    if (!chapters.some((x) => x.file === target)) problems.push(`${c.file}: link to unknown chapter ${target}`);
  }
  if (!/^<h1>/.test(html.trim())) problems.push(`${c.file}: must start with a # title`);

  for (const [, kind, name] of html.matchAll(/data-(scene|widget)="([\w-]+)"/g)) shown[kind + "s"].add(name);
  for (const [, name] of html.matchAll(/id="(decoder|rates)"/g)) shown.widgets.add(name);
  used.forEach((k) => shown.refs.add(k));
  const at = written.indexOf(c);
  const link = (x, label) => (x ? `<a href="${x.file}.html">${label}: ${x.n}. ${esc(x.title)}</a>` : "<span></span>");
  if (!c.done) html = html.replace("</h1>", '</h1>\n<p class="box">Draft: written but not yet reviewed. Facts, figures and layout have not had a second check.</p>');
  html += `\n<div class="pager">${link(written[at - 1], "Previous")}${link(written[at + 1], "Next")}</div>`;

  html.split(/(?=<h[23] id=)/).forEach((chunk, i) => {
    const title = i === 0 ? `${c.n}. ${c.title}` : `${sections[i - 1].text} (ch. ${c.n})`;
    const text = chunk.replace(/<(script|svg|ol class="refs")[\s\S]*?<\/(script|svg|ol)>/g, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    search.push({ title, url: `${c.file}.html${i ? "#" + sections[i - 1].id : ""}`, text });
  });

  const words = src.replace(/<svg[\s\S]*?<\/svg>/g, " ").replace(/```[\s\S]*?```/g, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  totalWords += words;
  console.log(`${c.file}: ~${words} words, ${used.length} references`);
  // "On this page": a sticky column on wide screens, a folded list under the chapter intro on narrow ones
  const h2s = sections.filter((s) => s.level === "2");
  const list = `<ol>${h2s.map((s) => `<li><a href="#${s.id}">${esc(s.text)}</a></li>`).join("")}</ol>`;
  let aside = "";
  if (h2s.length >= 3) {
    html = html.replace(/^(\s*<h1[\s\S]*?<\/h1>\s*(?:<p class="(?:box|lede|meta)">[\s\S]*?<\/p>\s*)*)/,
      (intro) => `${intro}<details class="toc"><summary>On this page</summary>${list}</details>\n`);
    aside = `<aside class="toc-side"><nav aria-label="On this page"><p class="part">On this page</p>${list}</nav></aside>`;
  }
  if (!lintOnly) writeFileSync(`${SITE}/${c.file}.html`, page(`${c.title} · Spatial Omics Handbook`, c.n, html, aside));
}

if (lintOnly) {
  const c = written.find((x) => x.file === lintOnly);
  if (!c) problems.push(`no chapter file content/${lintOnly}.md listed in toc.json`);
  else chapter(c);
} else {
  if (PUBLIC) rmSync("docs", { recursive: true, force: true }); // generated; rebuilt from scratch so nothing stale is published
  mkdirSync(`${SITE}/assets/fonts`, { recursive: true });
  mkdirSync(`${SITE}/assets/img`, { recursive: true });
  const fonts = [
    ["Bricolage Grotesque Variable", "@fontsource-variable/bricolage-grotesque", "bricolage-grotesque-latin-wght-normal", "200 800", "normal"],
    ["Source Serif 4 Variable", "@fontsource-variable/source-serif-4", "source-serif-4-latin-wght-normal", "200 900", "normal"],
    ["Source Serif 4 Variable", "@fontsource-variable/source-serif-4", "source-serif-4-latin-wght-italic", "200 900", "italic"],
    ["IBM Plex Mono", "@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-400-normal", "400", "normal"],
    ["IBM Plex Mono", "@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-600-normal", "600", "normal"],
  ];
  writeFileSync(`${SITE}/assets/fonts.css`, fonts.map(([family, pkg, file, weight, style]) => {
    cpSync(`node_modules/${pkg}/files/${file}.woff2`, `${SITE}/assets/fonts/${file}.woff2`);
    return `@font-face{font-family:"${family}";font-weight:${weight};font-style:${style};font-display:swap;src:url(fonts/${file}.woff2) format("woff2")}`;
  }).join("\n"));
  cpSync("src/styles.css", `${SITE}/assets/styles.css`);
  for (const f of list("examples/output", "-data.js").filter(available)) cpSync(`examples/output/${f}`, `${SITE}/assets/${f}`);
  for (const f of list("examples/output", ".png").filter(available)) cpSync(`examples/output/${f}`, `${SITE}/assets/img/${f}`);

  written.forEach(chapter);

  writeFileSync(`${SITE}/contents.html`, page("Spatial Omics Handbook", 0, `
<h1>Spatial Omics Handbook</h1>
<p class="lede">How to measure molecules in tissue without losing track of where they were, for readers new to the field.</p>
<p>${written.length === chapters.length ? `${chapters.length} chapters.` : `${written.length} of ${chapters.length} chapters are written.`} New here? Start with <a href="${written[0].file}.html">chapter 1</a>.</p>
${toc.parts.map((p) => `<h3>${esc(p.title)}</h3><ul>${p.chapters.map((c) => `<li>${written.includes(c) ? `<a href="${c.file}.html">${c.n}. ${esc(c.title)}</a>` : `${c.n}. ${esc(c.title)}`}</li>`).join("")}</ul>`).join("\n")}`));
  writeFileSync(`${SITE}/index.html`, landing({
    notes: PUBLIC ? AI_NOTE + LICENCE_NOTE : "",
    parts: toc.parts.map((p) => ({ title: p.title, chapters: p.chapters.filter((c) => written.includes(c)) })),
    chapters: written,
    counts: { chapters: written.length, scenes: shown.scenes.size, widgets: shown.widgets.size, refs: shown.refs.size,
      examples: list("examples", ".py").length + list("examples", ".R").length },
  }));
  for (const f of ["landing.css", "landing.js"]) cpSync(`src/${f}`, `${SITE}/assets/${f}`);
  if (existsSync("news/news.js")) cpSync("news/news.js", `${SITE}/assets/news.js`);
  writeFileSync(`${SITE}/assets/search-index.js`, `window.SEARCH=${JSON.stringify(search)};\n${searchRank}`);

  // Every src/scene-NAME.js and src/widget-NAME.js has a default export and is registered automatically.
  const registry = (prefix, name) => {
    const files = list("src", ".js").filter((f) => f.startsWith(prefix));
    return files.map((f, i) => `import ${name}${i} from "./${f}";`).join("\n") +
      `\nexport const ${name} = {${files.map((f, i) => `"${f.slice(prefix.length, -3)}": ${name}${i}`).join(", ")}};\n`;
  };
  writeFileSync("src/registry.gen.js", registry("scene-", "scenes") + registry("widget-", "widgets"));
  await esbuild({ entryPoints: ["src/app.js"], bundle: true, minify: true, format: "iife", outfile: `${SITE}/assets/app.js`, target: "es2020" });
  if (PUBLIC) {
    writeFileSync("docs/.nojekyll", "");
    mkdirSync("docs/assets/licences", { recursive: true });
    const bundled = ["three", "@fontsource-variable/bricolage-grotesque", "@fontsource-variable/source-serif-4", "@fontsource/ibm-plex-mono"];
    writeFileSync("docs/assets/licences/NOTICES.txt", read("NOTICES.md") + bundled.map((p) =>
      `\n\n----- ${p} -----\n\n${read(`node_modules/${p}/LICENSE`)}`).join(""));
  }
  // Tag each stylesheet and script link with a hash of the file, so a browser holding an old copy after a deploy
  // fetches the new one instead of mixing new pages with old styles. news.js stays untagged: the news workflow
  // replaces it without rebuilding the pages.
  const tag = Object.fromEntries(list(`${SITE}/assets`, "").filter((f) => /\.(css|js)$/.test(f) && f !== "news.js")
    .map((f) => [f, createHash("sha1").update(readFileSync(`${SITE}/assets/${f}`)).digest("hex").slice(0, 8)]));
  for (const f of list(SITE, ".html")) {
    const html = read(`${SITE}/${f}`);
    writeFileSync(`${SITE}/${f}`, html.replace(/((?:href|src)="assets\/)([\w.-]+\.(?:css|js))"/g, (all, at, name) => (tag[name] ? `${at}${name}?v=${tag[name]}"` : all)));
  }
  console.log(`total: ${written.length} chapters, ~${totalWords} words`);
}

if (problems.length) { console.log("\nPROBLEMS:\n- " + problems.join("\n- ")); process.exitCode = 1; }
else console.log("ok");
