// Opens every built page from disk in installed Chrome, offline, and reports problems.
//   node check.mjs [slug ...]            check pages (all by default)
//   node check.mjs --shots DIR slug ...  also save a screenshot of each diagram that has a finding
import { chromium } from "playwright-core";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const SITE = process.env.SITE ?? "site"; // SITE=docs checks the public copy
const shots = args[0] === "--shots" ? args.splice(0, 2)[1] : null;
if (shots) mkdirSync(shots, { recursive: true });
const pages = args.length ? args : readdirSync(SITE).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));

const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
let findings = 0;
for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  const context = await browser.newContext({ viewport, offline: true, reducedMotion: "reduce" });
  for (const name of pages) {
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("request", (r) => !/^(file|data|blob):/.test(r.url()) && errors.push("network request: " + r.url()));
    await page.goto(pathToFileURL(`${SITE}/${name}.html`).href, { waitUntil: "load" });
    // Scroll through so lazy images load and 3D scenes start.
    const height = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < height; y += viewport.height) {
      await page.evaluate((top) => scrollTo({ top, behavior: "instant" }), y);
      await page.waitForTimeout(40);
    }
    // Bring every scene into view long enough to start; fast scrolling can skip one.
    for (const scene of await page.locator("[data-scene]").all()) {
      await scene.evaluate((n) => n.scrollIntoView({ block: "center", behavior: "instant" }));
      await page.waitForTimeout(900);
    }
    await page.waitForTimeout(400);
    const found = await page.evaluate((wide) => {
      const out = [];
      const extra = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      if (extra > 0) out.push(`page scrolls sideways by ${extra}px`);
      for (const i of document.images) if (i.complete && !i.naturalWidth) out.push(`broken image ${i.getAttribute("src")}`);
      for (const a of document.querySelectorAll('a[href^="#"]')) if (a.hash && !document.getElementById(a.hash.slice(1))) out.push(`dead anchor ${a.hash}`);
      for (const s of document.querySelectorAll("[data-scene]")) if (s.querySelector(".fallback")) out.push(`scene ${s.dataset.scene} did not start`);
      for (const w of document.querySelectorAll('[data-widget="atlas"] tbody')) if (!w.children.length) out.push("software table is empty");
      if (!wide) return out;
      document.querySelectorAll("figure.diagram svg").forEach((svg, n) => {
        const box = svg.getBoundingClientRect();
        const texts = [...svg.querySelectorAll("text")].map((t) => ({ s: t.textContent.trim(), r: t.getBoundingClientRect() })).filter((t) => t.s);
        for (const t of texts) {
          if (t.r.left < box.left - 2 || t.r.right > box.right + 2 || t.r.top < box.top - 2 || t.r.bottom > box.bottom + 2) out.push(`diagram ${n + 1}: text outside "${t.s}"`);
        }
        for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i].r, b = texts[j].r;
          const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (w > 3 && h > 5) out.push(`diagram ${n + 1}: overlap "${texts[i].s}" / "${texts[j].s}"`);
        }
        // text crossing the edge of a box it starts inside
        for (const rect of svg.querySelectorAll("rect")) {
          const b = rect.getBoundingClientRect();
          for (const t of texts) {
            const cx = (t.r.left + t.r.right) / 2, cy = (t.r.top + t.r.bottom) / 2;
            if (b.width > 40 && cx > b.left && cx < b.right && cy > b.top && cy < b.bottom && (t.r.left < b.left - 3 || t.r.right > b.right + 3)) out.push(`diagram ${n + 1}: spills out of its box "${t.s}"`);
          }
        }
      });
      return out;
    }, viewport.width > 1000);
    const all = [...new Set([...errors, ...found])];
    if (all.length) {
      findings += all.length;
      console.log(`${name} @${viewport.width}:\n  ${all.join("\n  ")}`);
      if (shots) {
        for (const n of new Set(all.map((f) => f.match(/^diagram (\d+)/)?.[1]).filter(Boolean))) {
          await page.locator("figure.diagram").nth(n - 1).screenshot({ path: `${shots}/${name}-d${n}.png` });
        }
      }
    }
    await page.close();
  }
  await context.close();
}
await browser.close();

// Search must put a chapter whose title matches ahead of passing mentions.
const sandbox = { window: {} };
runInNewContext(readFileSync(`${SITE}/assets/search-index.js`, "utf8"), sandbox);
const top = sandbox.window.searchRank("merfish")[0]?.url;
if (top !== "14-merfish.html") { findings++; console.log(`search: "merfish" ranks ${top} first, expected 14-merfish.html`); }
console.log(`${pages.length} pages checked, ${findings} findings`);
