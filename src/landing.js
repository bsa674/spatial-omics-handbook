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
  let each = 0;
  // the newest few of each kind, then by date, so daily papers do not crowd out the rest
  const add = () => {
    const from = each;
    each += 2;
    const batch = Object.entries(KINDS).flatMap(([key, kind]) => (data[key] ?? []).slice(from, each).map((item) => ({ ...item, kind })));
    for (const item of batch.sort((a, b) => b.date.localeCompare(a.date))) {
      const li = document.createElement("li"), a = make("a", item.title);
      if (item.url.startsWith("https://")) a.href = item.url;
      li.append(a, make("span", [item.preprint ? "Preprint" : item.kind, item.where, date(item.date)].join(" · ")));
      list.append(li);
    }
    more.hidden = Object.keys(KINDS).every((key) => each >= (data[key]?.length ?? 0));
  };
  add();
  if (!list.children.length) return;
  more.onclick = add;
  document.getElementById("checked").textContent = `Last updated ${date(data.checked)}.`;
  document.querySelector("[data-latest]").hidden = false;
})();
