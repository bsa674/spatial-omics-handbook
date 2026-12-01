// Fetches spatial omics papers (Europe PMC), tool releases (GitHub) and community posts (RSS) into news/news.js.
//   node scripts/news.mjs
// A summary is quoted from the abstract (its conclusion, or last sentences), never generated.
import { mkdirSync, writeFileSync } from "node:fs";

const TERMS = ["spatial transcriptomics", "spatial transcriptomic", "spatial omics", "spatial multi-omics", "spatial multiomics",
  "spatial proteomics", "spatial metabolomics", "spatial epigenomics", "spatially resolved transcriptomics"];
const KEEP = 36, DAYS = 14;
const day = (ms) => new Date(ms).toISOString().slice(0, 10);
const now = Date.now();
const query = `(${TERMS.map((t) => `TITLE:"${t}"`).join(" OR ")}) AND FIRST_PDATE:[${day(now - DAYS * 864e5)} TO ${day(now)}] sort_date:y`;
const url = "https://www.ebi.ac.uk/europepmc/webservices/rest/search?" +
  new URLSearchParams({ query, format: "json", resultType: "core", pageSize: "100" });

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
// tags first, then entities, then tags again: titles arrive with either <i> or &lt;i&gt;
const plain = (s = "") => {
  const strip = (t) => t.replace(/<\/?[a-z][^>]*>/gi, " ");
  return strip(strip(s).replace(/&(#x?[\da-f]+|\w+);/gi, (all, e) => e[0] === "#"
    ? String.fromCodePoint(Number(e[1] === "x" ? `0x${e.slice(2)}` : e.slice(1)))
    : ENTITIES[e] ?? all)).replace(/\s+/g, " ").trim();
};

function summary(abstract = "") {
  const conclusion = abstract.split(/<h4>\s*(?:conclusions?|significance|interpretation)[^<]*<\/h4>/i)[1];
  const sentences = plain(conclusion?.split(/<h4>/i)[0] ?? abstract)
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .filter((s) => !/https?:|github|available at|availability|supplementary/i.test(s));
  const text = (conclusion ? sentences.slice(0, 2) : sentences.slice(-2)).join(" ");
  return text.length > 320 ? `${text.slice(0, 320).replace(/\s+\S*$/, "")} …` : text;
}

// Europe PMC sometimes stalls, so try up to three times
let res;
for (let attempt = 1; !res; attempt++) {
  res = await fetch(url, { signal: AbortSignal.timeout(60000) }).catch((e) => { if (attempt === 3) throw e; });
}
if (!res.ok) throw new Error(`Europe PMC answered ${res.status}`);
const results = (await res.json()).resultList?.result ?? [];

const seen = new Set();
const items = results.flatMap((r) => {
  const title = plain(r.title).replace(/\.$/, "");
  const types = (r.pubTypeList?.pubType ?? []).join(" ");
  const key = title.toLowerCase();
  if (!r.abstractText || seen.has(key) || /correction|erratum|retract/i.test(`${types} ${title}`)) return [];
  seen.add(key);
  const preprint = r.source === "PPR";
  return [{
    title,
    date: r.firstPublicationDate,
    where: plain(r.journalInfo?.journal?.title ?? r.bookOrReportDetails?.publisher ?? (preprint ? "Preprint server" : "Journal")),
    preprint,
    summary: summary(r.abstractText),
    url: r.doi ? `https://doi.org/${encodeURI(r.doi)}` : `https://europepmc.org/article/${r.source}/${r.id}`,
  }];
}).slice(0, KEEP);

// Releases of open-source tools, from each repository's public Atom feed (no key needed).
const REPOS = ["scverse/spatialdata", "scverse/spatialdata-io", "scverse/napari-spatialdata", "scverse/squidpy", "scverse/scanpy",
  "gustaveroussy/sopa", "nf-core/sopa", "nf-core/spatialvi", "nf-core/molkart", "labsyspharm/mcmicro", "saeyslab/harpy",
  "satijalab/seurat", "drieslab/Giotto", "ome/ome-zarr-py", "ome/ngff", "napari/napari", "qupath/qupath", "vitessce/vitessce",
  "nextflow-io/nextflow"];
const RELEASE_DAYS = 90, PER_REPO = 2;

async function feed(repo) {
  const r = await fetch(`https://github.com/${repo}/releases.atom`, { signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`${r.status}`);
  return [...(await r.text()).matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, entry]) => {
    const get = (re) => entry.match(re)?.[1] ?? "";
    const version = plain(get(/<title>([\s\S]*?)<\/title>/));
    const notes = plain(plain(get(/<content[^>]*>([\s\S]*?)<\/content>/)));
    return {
      title: `${repo.split("/")[1]}: ${version}`,
      date: get(/<updated>(\d{4}-\d\d-\d\d)/),
      where: repo,
      summary: notes.length > 220 ? `${notes.slice(0, 220).replace(/\s+\S*$/, "")} …` : notes,
      url: get(/<link[^>]*href="([^"]+)"/),
      version,
    };
  }).filter((x) => x.date >= day(now - RELEASE_DAYS * 864e5) && !/\d(rc|a|b)\d|alpha|beta|\brc\b|[.-](dev|edge)/i.test(x.version))
    .slice(0, PER_REPO).map(({ version, ...x }) => x);
}

const feeds = await Promise.allSettled(REPOS.map(feed));
feeds.forEach((f, i) => f.status === "rejected" && console.warn(`${REPOS[i]}: ${f.reason.message}`));
const releases = feeds.flatMap((f) => f.value ?? []).sort((a, b) => b.date.localeCompare(a.date)).slice(0, KEEP);

// Community posts, from public RSS feeds, kept only if the title or text mentions spatial omics or a closely related
// method, format or tool. forum.image.sc refuses automated requests, so it is not read.
const FEEDS = [
  ["nf-core blog", "https://nf-co.re/blog/rss.xml"],
  ["Bioconductor blog", "https://blog.bioconductor.org/index.xml"],
  ["Seqera forum", "https://community.seqera.io/c/announcements.rss"],
  ["Seqera forum", "https://community.seqera.io/latest.rss"],
  ["scverse forum", "https://discourse.scverse.org/c/announcements.rss"],
  ["scverse forum", "https://discourse.scverse.org/latest.rss"],
];
const RELATED = /spatial(?:ly)?[ -](?:omics|transcriptom|proteom|metabolom|epigenom|multi|resolved|data|biology)|spatialdata|spatialvi|visium|xenium|merfish|cosmx|stereo-seq|slide-seq|squidpy|ome-?zarr|ome-ngff|multiplex(?:ed)? (?:tissue )?imag|imaging mass|molkart|mcmicro|(?<![a-z])sopa(?![a-z])/i;
const POST_DAYS = 180, PER_FEED = 8;

async function community([where, address]) {
  const r = await fetch(address, { signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`${r.status}`);
  return [...(await r.text()).matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
    const get = (tag) => (item.match(new RegExp(`<${tag}[^>]*>([^]*?)</${tag}>`))?.[1] ?? "").replace(/<!\[CDATA\[|\]\]>/g, "").trim();
    const text = plain(plain(get("description"))).split(/\s*(?:\d+ posts? - \d+ participants?|Read full topic)/)[0];
    const when = Date.parse(get("pubDate"));
    const title = plain(get("title"));
    if (!RELATED.test(`${title} ${text}`)) return [];
    return [{
      title,
      date: when ? day(when) : "",
      where,
      summary: text.length > 220 ? `${text.slice(0, 220).replace(/\s+\S*$/, "")} …` : text,
      url: get("link"),
    }];
  }).filter((x) => x.date >= day(now - POST_DAYS * 864e5) && x.date <= day(now) && !/^About the /.test(x.title))
    .slice(0, PER_FEED);
}

const posted = await Promise.allSettled(FEEDS.map(community));
posted.forEach((f, i) => f.status === "rejected" && console.warn(`${FEEDS[i][1]}: ${f.reason.message}`));
const posts = [...new Map(posted.flatMap((f) => f.value ?? []).map((p) => [p.url, p])).values()]
  .sort((a, b) => b.date.localeCompare(a.date)).slice(0, KEEP);

// An empty answer is more likely a service fault than a quiet fortnight: keep the old file.
if (!items.length || !releases.length || posted.every((f) => f.status === "rejected")) throw new Error("no results; news/news.js left unchanged");
mkdirSync("news", { recursive: true });
writeFileSync("news/news.js", `window.NEWS=${JSON.stringify({ checked: day(now), items, releases, posts }, null, 1)};\n`);
console.log(`${items.length} papers, ${releases.length} releases, ${posts.length} posts`);
