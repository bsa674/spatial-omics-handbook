// Hero zoom, organ to gene. The CSS does the movement; this only says which level is in view.
(() => {
  const levels = [...document.querySelectorAll(".level")], play = document.getElementById("play");
  let at = 0, playing = !matchMedia("(prefers-reduced-motion: reduce)").matches, seen = true, timer;
  const show = (n) => {
    at = n;
    levels.forEach((g, i) => g.setAttribute("class", `level ${i < n ? "behind" : i > n ? "ahead" : "now"}`));
  };
  const wait = () => {
    clearTimeout(timer);
    play.className = playing ? "" : "paused";
    play.setAttribute("aria-label", playing ? "Pause animation" : "Play animation");
    if (playing && seen) timer = setTimeout(() => { show((at + 1) % levels.length); wait(); }, 3600);
  };
  play.onclick = () => { playing = !playing; wait(); };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; wait(); }).observe(document.querySelector(".zoom"));
})();

// Latest papers, tool releases and community posts, from assets/news.js (written by scripts/news.mjs). Outside data: textContent only.
(() => {
  const data = window.NEWS ?? {};
  const KINDS = { items: "Paper", releases: "Tool release", posts: "Community" };
  const make = (tag, text, className = "") => Object.assign(document.createElement(tag), { textContent: text, className });
  const list = document.getElementById("news"), more = document.getElementById("more");
  const date = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const fresh = (d) => (new Date(data.checked) - new Date(d)) / 864e5 <= 7; // within a week of the last check
  let kind = "", shown = 0;
  // "All": the newest few of each kind in turn, so daily papers do not crowd out the rest; one kind: newest first
  const pool = () => {
    if (kind) return (data[kind] ?? []).map((item) => ({ ...item, kind: KINDS[kind], key: kind }));
    const lists = Object.keys(KINDS).map((key) => (data[key] ?? []).map((item) => ({ ...item, kind: KINDS[key], key })));
    const out = [];
    for (let from = 0; lists.some((l) => l.length > from); from += 2)
      out.push(...lists.flatMap((l) => l.slice(from, from + 2)).sort((a, b) => b.date.localeCompare(a.date)));
    // feature the newest paper: its summary is quoted from the abstract, release notes read poorly at that size
    const paper = out.findIndex((item) => item.key === "items" && item.summary);
    if (paper > 0) out.unshift(...out.splice(paper, 1));
    return out;
  };
  const card = (item, i) => {
    const li = make("li", "", i === 0 ? "featured" : ""), a = make("a", item.title);
    if (item.url.startsWith("https://")) a.href = item.url;
    const label = item.preprint ? "Preprint" : item.kind;
    const badges = make("p", "", "badges");
    badges.append(make("span", label, `badge ${item.preprint ? "preprint" : item.key}`));
    if (fresh(item.date)) badges.append(make("span", "New", "badge new"));
    li.append(badges, a);
    if (i === 0 && item.summary) li.append(make("blockquote", item.summary));
    li.append(make("span", [item.where, date(item.date)].join(" · "), "where"));
    return li;
  };
  const render = (count) => {
    const items = pool();
    shown = Math.min(count, items.length);
    list.replaceChildren(...items.slice(0, shown).map(card));
    more.hidden = shown >= items.length;
  };
  render(6);
  if (!list.children.length) return;
  more.onclick = () => render(shown + 6);
  for (const chip of document.querySelectorAll(".chip")) chip.onclick = () => {
    kind = chip.dataset.kind;
    document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === chip));
    render(6);
  };
  document.getElementById("checked").textContent = `Last updated ${date(data.checked)}.`;
  document.querySelector("[data-latest]").hidden = false;
})();

// Search from the front page. The index is large, so it loads on first use.
(() => {
  const input = document.getElementById("find"), hits = document.getElementById("hits"), status = document.getElementById("find-status");
  const make = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
  let loading;
  const load = () => (loading ??= new Promise((done) => document.head.append(make("script", { src: "assets/search-index.js", onload: done, onerror: done }))));
  const run = async () => {
    await load();
    const q = input.value.trim().toLowerCase();
    const all = q.length < 2 || !window.searchRank ? [] : window.searchRank(q), found = all.slice(0, 6);
    hits.replaceChildren(...found.map((h) => {
      const at = h.text.toLowerCase().indexOf(q);
      return make("li", {}, make("a", { href: h.url, textContent: h.title }), make("small", { textContent: at < 0 ? "" : "…" + h.text.slice(Math.max(0, at - 30), at + 60) + "…" }));
    }));
    if (all.length > found.length) hits.append(make("li", {}, make("a", { href: "contents.html", textContent: `${found.length} of ${all.length} matches shown. Add a word to narrow it, or browse all chapters.` })));
    if (q.length >= 2 && !found.length) hits.append(make("li", { textContent: "No match in the chapters." }));
    // tell screen readers how many matched once typing pauses, not on every key
    clearTimeout(status.timer);
    status.timer = setTimeout(() => (status.textContent = q.length < 2 ? "" : all.length ? `${all.length} match${all.length > 1 ? "es" : ""}, ${found.length} shown. Press Down to reach them.` : "No match."), 700);
  };
  // Down arrow moves from the box into the results, Up and Down between them, Escape back to the box.
  input.addEventListener("keydown", (e) => { if (e.key === "ArrowDown") { e.preventDefault(); hits.querySelector("a")?.focus(); } });
  hits.addEventListener("keydown", (e) => {
    const links = [...hits.querySelectorAll("a")], i = links.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); links[i + 1]?.focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); (links[i - 1] ?? input).focus(); }
    if (e.key === "Escape") input.focus();
  });
  input.addEventListener("focus", load, { once: true });
  input.addEventListener("input", run);
  input.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const first = hits.querySelector("a");
    if (first) location.href = first.href;
  });
  addEventListener("keydown", (e) => e.key === "Escape" && hits.replaceChildren());
})();
