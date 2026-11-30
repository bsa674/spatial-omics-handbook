// Filterable software table. window.SOFTWARE comes from examples/03_software_atlas.py
import { el } from "./stage.js";

export default function atlas(root) {
  const tools = window.SOFTWARE;
  if (!tools) return;
  const q = root.querySelector("input[type=search]");
  const selects = [...root.querySelectorAll("select[data-key]")];
  const body = root.querySelector("tbody");
  const count = root.querySelector("[data-count]");

  for (const s of selects) {
    const values = [...new Set(tools.map((t) => t[s.dataset.key]))].sort();
    s.append(...values.map((v) => el("option", { value: v, textContent: v })));
    s.onchange = draw;
  }
  q.oninput = draw;

  const link = (href, text) => (href ? el("a", { href, textContent: text }) : el("span", { textContent: text }));
  const paper = (t) => (t.d ? link(`https://doi.org/${t.d}`, t.s === "preprint" ? "preprint" : t.s === "paper" ? "paper" : "unconfirmed paper") : "none confirmed");

  function draw() {
    const text = q.value.trim().toLowerCase();
    const hits = tools.filter((t) => selects.every((s) => !s.value || t[s.dataset.key] === s.value)
      && (!text || `${t.n} ${t.p} ${t.t}`.toLowerCase().includes(text)));
    count.textContent = `${hits.length} of ${tools.length} entries`;
    body.replaceChildren(...hits.map((t) => el("tr", {},
      el("td", {}, link(t.u, t.n), el("div", { className: "scale", textContent: t.p })),
      el("td", { textContent: t.t }),
      el("td", { textContent: t.l }),
      el("td", { textContent: t.c }),
      el("td", { textContent: t.m }),
      el("td", {}, paper(t)),
      el("td", { textContent: t.w || "not assessed" }))));
  }
  draw();
}
