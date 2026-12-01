// Landing hero: a drawn (synthetic) tissue section. A lens follows the pointer, or drifts on its own,
// and shows the molecules inside the cells under it.
(() => {
  const canvas = document.getElementById("tissue");
  const g = canvas.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const STAIN = ["#47d7ff", "#6ee7a0", "#ffd84a"]; // cell types
  const RNA = ["#47d7ff", "#ffd84a", "#ff6bd0", "#6ee7a0"];
  let w, h, dpr, base, molecules, R, x, y, tx, ty, held = 0, frame = 0, visible = true;

  const rng = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

  function layer() {
    const c = document.createElement("canvas");
    c.width = w * dpr;
    c.height = h * dpr;
    const ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);
    return [c, ctx];
  }

  // a closed wobbly outline through points around the centre
  function blob(ctx, cx, cy, rx, ry, turn, rand, rough) {
    const n = 9;
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2, k = 1 + (rand() - 0.5) * rough;
      const px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * k;
      return [cx + px * Math.cos(turn) - py * Math.sin(turn), cy + px * Math.sin(turn) + py * Math.cos(turn)];
    });
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    ctx.beginPath();
    ctx.moveTo(...mid(pts[n - 1], pts[0]));
    pts.forEach((p, i) => ctx.quadraticCurveTo(...p, ...mid(p, pts[(i + 1) % n])));
    ctx.closePath();
  }

  function build() {
    const box = canvas.getBoundingClientRect();
    w = box.width;
    h = box.height;
    dpr = Math.min(devicePixelRatio, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    R = Math.min(190, Math.max(95, w * 0.12));
    const rand = rng(7), step = w < 700 ? 34 : 44;
    const [a, ga] = layer(), [b, gb] = layer();
    base = a;
    molecules = b;
    ga.fillStyle = "#05070a";
    ga.fillRect(0, 0, w, h);
    gb.fillStyle = "#070b11";
    gb.fillRect(0, 0, w, h);
    for (let row = 0, py = 0; py < h + step; row++, py += step * 0.86) {
      for (let px = (row % 2) * step * 0.5; px < w + step; px += step) {
        const cx = px + (rand() - 0.5) * step * 0.35, cy = py + (rand() - 0.5) * step * 0.35;
        // a winding duct and an immune cluster give the section some architecture
        const duct = Math.abs(cy - h * (0.36 + 0.16 * Math.sin((cx / w) * 6.5)));
        const cluster = Math.hypot(cx - w * 0.83, cy - h * 0.66);
        if (duct < step * 0.55) continue; // lumen
        const type = duct < step * 1.7 ? 0 : cluster < Math.min(w, h) * 0.2 ? 2 : 1;
        const turn = type === 0 ? Math.PI / 2 : rand() * Math.PI;
        const rx = step * (type === 2 ? 0.38 : 0.52), ry = step * (type === 2 ? 0.36 : 0.4);
        const nx = cx + (rand() - 0.5) * 6, ny = cy + (rand() - 0.5) * 6, nr = step * (type === 2 ? 0.24 : 0.17);
        const shape = Math.floor(rand() * 1e6) + 1;

        for (const [ctx, lit] of [[ga, false], [gb, true]]) {
          blob(ctx, cx, cy, rx, ry, turn, rng(shape), 0.28);
          ctx.fillStyle = ctx.strokeStyle = STAIN[type];
          ctx.globalAlpha = lit ? 0.06 : 0.16;
          ctx.fill();
          ctx.globalAlpha = lit ? 0.45 : 0.34;
          ctx.stroke();
          blob(ctx, nx, ny, nr, nr * 0.85, turn, rng(shape + 1), 0.2);
          ctx.fillStyle = lit ? "#2b4a8f" : "#5a6fd6";
          ctx.globalAlpha = lit ? 0.7 : 0.55;
          ctx.fill();
        }
        // transcripts: each cell type favours one colour
        gb.globalAlpha = 1;
        for (let i = 0; i < 11; i++) {
          const ang = rand() * Math.PI * 2, d = Math.sqrt(rand()) * ry * 0.95;
          gb.fillStyle = RNA[rand() < 0.65 ? type : Math.floor(rand() * RNA.length)];
          gb.beginPath();
          gb.arc(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d, 1.7, 0, Math.PI * 2);
          gb.fill();
        }
      }
    }
    x = tx = w * (w < 832 ? 0.55 : 0.7);
    y = ty = h * (w < 832 ? 0.25 : 0.38);
    draw();
  }

  function draw() {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(base, 0, 0);
    g.scale(dpr, dpr);
    g.save();
    g.beginPath();
    g.arc(x, y, R, 0, Math.PI * 2);
    g.clip();
    // magnified view of the molecule layer around the lens centre
    const z = 1.7, s = (R * 2) / z;
    g.drawImage(molecules, (x - s / 2) * dpr, (y - s / 2) * dpr, s * dpr, s * dpr, x - R, y - R, R * 2, R * 2);
    g.restore();
    g.beginPath();
    g.arc(x, y, R, 0, Math.PI * 2);
    g.strokeStyle = "#dbe2ec";
    g.lineWidth = 1.5;
    g.stroke();
  }

  function tick(t) {
    if (t > held) { // nobody is steering: drift
      const narrow = w < 832;
      tx = w * (narrow ? 0.5 + 0.28 * Math.sin(t / 3700) : 0.68 + 0.18 * Math.sin(t / 3700));
      ty = h * (narrow ? 0.25 + 0.08 * Math.sin(t / 2900) : 0.42 + 0.2 * Math.sin(t / 2900));
    }
    x += (tx - x) * 0.08;
    y += (ty - y) * 0.08;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function run() {
    cancelAnimationFrame(frame);
    if (visible && !still.matches) frame = requestAnimationFrame(tick);
  }

  function steer(e) {
    const box = canvas.getBoundingClientRect();
    tx = e.clientX - box.left;
    ty = e.clientY - box.top;
    held = performance.now() + 2500;
    if (still.matches) { x = tx; y = ty; draw(); } // moves only when the reader moves it
  }

  canvas.parentElement.addEventListener("pointermove", steer);
  canvas.parentElement.addEventListener("pointerdown", steer);
  new ResizeObserver(build).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); }).observe(canvas);
  still.addEventListener("change", run);
})();

// Latest papers, tool releases and community posts, from assets/news.js (written by scripts/news.mjs). Outside data: textContent only.
(() => {
  const data = window.NEWS ?? {};
  if (!data.items?.length) return;
  const make = (tag, text, className = "") => Object.assign(document.createElement(tag), { textContent: text, className });
  const list = document.getElementById("news"), more = document.getElementById("more");
  const tabs = [...document.querySelectorAll("[data-feed]")];
  const date = (d) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  let entries, shown;
  const add = () => {
    for (const item of entries.slice(shown, (shown += 6))) {
      const li = document.createElement("li"), meta = make("p", `${date(item.date)} · ${item.where} `, "meta"), h = make("h3", ""), a = make("a", item.title);
      if ("preprint" in item) meta.append(make("span", item.preprint ? "preprint" : "journal", item.preprint ? "tag vendor" : "tag general"));
      if (item.url.startsWith("https://")) a.href = item.url;
      h.append(a);
      li.append(meta, h, make("p", item.summary));
      list.append(li);
    }
    if (!entries.length) list.append(make("li", "Nothing new on this topic at the last check."));
    more.hidden = shown >= entries.length;
  };
  const show = (key) => {
    tabs.forEach((t) => t.setAttribute("aria-pressed", t.dataset.feed === key));
    entries = data[key] ?? [];
    shown = 0;
    list.replaceChildren();
    add();
  };
  tabs.forEach((t) => (t.onclick = () => show(t.dataset.feed)));
  more.onclick = add;
  show("items");
  document.getElementById("checked").textContent = `Last updated ${date(data.checked)}.`;
  document.querySelectorAll("[data-latest]").forEach((n) => (n.hidden = false));
})();
