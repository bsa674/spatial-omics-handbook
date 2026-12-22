import { scenes, widgets } from "./registry.gen.js";
import { mhd4Codebook, decode, outcomes, bitString, N } from "./code.js";
import { el } from "./stage.js";

document.querySelectorAll("[data-scene]").forEach((box) => scenes[box.dataset.scene]?.(box));
document.querySelectorAll("[data-widget]").forEach((box) => widgets[box.dataset.widget]?.(box));

/* ---- decoder widget ---- */
const decoder = document.getElementById("decoder");
if (decoder) {
  const book = mhd4Codebook();
  let word = book[0];
  const row = decoder.querySelector(".bits");
  const match = decoder.querySelector("[data-match]");
  const verdict = decoder.querySelector(".verdict");
  const cells = Array.from({ length: N }, (_, i) => {
    const b = el("button", { type: "button", className: "bit" });
    b.onclick = () => { word ^= 1 << i; render(); };
    row.append(b);
    return b;
  });
  const render = () => {
    const r = decode(word, book);
    const ref = r.index >= 0 ? book[r.index] : null;
    cells.forEach((b, i) => {
      const bit = (word >> i) & 1;
      b.textContent = bit;
      b.classList.toggle("on", !!bit);
      b.classList.toggle("diff", ref !== null && bit !== ((ref >> i) & 1));
      b.setAttribute("aria-label", `bit ${i + 1}, currently ${bit}. Press to flip.`);
    });
    match.replaceChildren(...(ref === null ? [] : [...bitString(ref)].map((c) => el("span", { className: "bit" + (c === "1" ? " on" : "") }, c))));
    verdict.textContent =
      r.kind === "exact" ? `Exact match: barcode ${r.index + 1} of ${book.length}.` :
      r.kind === "corrected" ? `One bit is wrong (outlined). Corrected to barcode ${r.index + 1} and counted.` :
      `Rejected. The nearest barcode is ${r.distance} bits away and ${r.hits.length} barcode${r.hits.length > 1 ? "s tie" : " is that close"}, so the spot is thrown out.`;
  };
  decoder.querySelector("[data-random]").onclick = () => { word = book[Math.floor(Math.random() * book.length)]; render(); };
  decoder.querySelector("[data-lose]").onclick = () => {
    const ones = cells.map((_, i) => i).filter((i) => (word >> i) & 1);
    if (ones.length) word ^= 1 << ones[Math.floor(Math.random() * ones.length)];
    render();
  };
  render();
}

/* ---- error-rate widget ---- */
const rates = document.getElementById("rates");
if (rates) {
  const book = mhd4Codebook();
  const [a, b] = rates.querySelectorAll("input");
  const draw = () => {
    const p10 = a.value / 100, p01 = b.value / 100;
    rates.querySelector("[data-p10]").textContent = `${a.value}%`;
    rates.querySelector("[data-p01]").textContent = `${b.value}%`;
    const t = outcomes(p10, p01, book);
    for (const [key, value] of Object.entries(t)) {
      const m = rates.querySelector(`[data-k=${key}]`);
      m.querySelector("b").style.transform = `scaleX(${value})`;
      m.querySelector(".num").textContent = `${(value * 100).toFixed(value < 0.01 ? 2 : 1)}%`;
    }
  };
  a.oninput = b.oninput = draw;
  draw();
}

/* ---- popovers for citations and glossary terms ---- */
let pop;
const closePop = () => { pop?.remove(); pop = null; };
document.addEventListener("click", (e) => {
  const trigger = e.target.closest("sup.cite a, .term");
  if (!trigger) { if (!e.target.closest(".pop")) closePop(); return; }
  e.preventDefault();
  closePop();
  pop = el("div", { className: "pop", role: "dialog" });
  if (trigger.classList.contains("term")) pop.textContent = trigger.dataset.def;
  else {
    const entry = document.querySelector(trigger.getAttribute("href"));
    pop.append(...[...entry.childNodes].map((n) => n.cloneNode(true)));
    pop.append(el("a", { href: trigger.getAttribute("href"), textContent: " Go to reference list", onclick: closePop }));
  }
  document.body.append(pop);
  const r = trigger.getBoundingClientRect();
  pop.style.top = `${r.bottom + scrollY + 6}px`;
  pop.style.left = `${Math.max(8, Math.min(r.left + scrollX, document.documentElement.clientWidth - pop.offsetWidth - 8))}px`;
});
addEventListener("keydown", (e) => e.key === "Escape" && closePop());

/* ---- navigation and offline search ---- */
const nav = document.querySelector(".nav");
nav?.querySelector(".menu").addEventListener("click", (e) => {
  const open = nav.classList.toggle("open");
  e.target.setAttribute("aria-expanded", open);
});
// the sticky phone header would keep the drawer open over the page after an in-page jump
nav?.querySelector(".drawer").addEventListener("click", (e) => {
  if (e.target.closest("a")) { nav.classList.remove("open"); nav.querySelector(".menu").setAttribute("aria-expanded", false); }
});
const here = nav?.querySelector("li[aria-current]");
if (here) nav.scrollTop = here.offsetTop - nav.clientHeight / 2;

// mark the section being read in the "On this page" column
const tocLinks = [...document.querySelectorAll(".toc-side a")];
if (tocLinks.length) {
  const heads = tocLinks.map((a) => document.getElementById(a.hash.slice(1)));
  const mark = () => {
    const at = heads.filter((h) => h.getBoundingClientRect().top < innerHeight * 0.3).length - 1; // headings are in page order
    tocLinks.forEach((a, i) => (i === at ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
  };
  addEventListener("scroll", mark, { passive: true });
  mark();
}

const search = document.getElementById("search");
const results = document.getElementById("results"), status = document.getElementById("search-status");
search?.addEventListener("input", () => {
  const q = search.value.trim().toLowerCase();
  const all = q.length < 2 ? [] : window.searchRank(q), hits = all.slice(0, 8);
  results.replaceChildren(...hits.map((h) => {
    const at = h.text.toLowerCase().indexOf(q);
    const snippet = at < 0 ? "" : "…" + h.text.slice(Math.max(0, at - 30), at + 50) + "…";
    return el("li", {}, el("a", { href: h.url }, h.title), el("small", {}, snippet));
  }));
  if (all.length > hits.length) results.append(el("li", {}, el("a", { href: "contents.html" }, `${hits.length} of ${all.length} matches shown. Add a word to narrow it, or browse all chapters.`)));
  if (q.length >= 2 && !hits.length) results.append(el("li", {}, "No match in the chapters written so far."));
  // tell screen readers how many matched once typing pauses, not on every key
  clearTimeout(status.timer);
  status.timer = setTimeout(() => (status.textContent = q.length < 2 ? "" : all.length ? `${all.length} match${all.length > 1 ? "es" : ""}, ${hits.length} shown. Press Down to reach them.` : "No match."), 700);
});
if (search) {
  // Down arrow moves from the box into the results, Up and Down between them, Escape back to the box.
  search.addEventListener("keydown", (e) => { if (e.key === "ArrowDown") { e.preventDefault(); results.querySelector("a")?.focus(); } });
  results.addEventListener("keydown", (e) => {
    const links = [...results.querySelectorAll("a")], i = links.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); links[i + 1]?.focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); (links[i - 1] ?? search).focus(); }
    if (e.key === "Escape") search.focus();
  });
}
