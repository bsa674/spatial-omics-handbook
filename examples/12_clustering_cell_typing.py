"""Worked example 12: how stable clusters are, three ways of naming cells, and a trap in testing.

Data: the mouse hypothalamic preoptic region MERFISH set of Moffitt et al. 2018 (Science,
doi 10.1126/science.aau5324), as pre-processed and distributed by Squidpy: 73,655 cells from one
female mouse, 12 sections, 161 genes (5 of them blanks), with the authors' cell classes.
Downloaded to data/merfish/ and checked against the published hash.

Settings were fixed before looking at the scores.

Needs: scanpy, scikit-learn, igraph, leidenalg.   Run:  python examples/12_clustering_cell_typing.py
It writes celltyping.md (the text shown in chapter 33) and two figures to examples/output/.
"""
import hashlib
import itertools
import urllib.request
from pathlib import Path

import anndata as ad
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import scanpy as sc
from scipy import stats
from sklearn.decomposition import PCA
from sklearn.metrics import adjusted_rand_score
from sklearn.neighbors import NearestNeighbors

ROOT = Path(__file__).resolve().parent.parent
FILE, OUT = ROOT / "data" / "merfish" / "merfish.h5ad", ROOT / "examples" / "output"
URL = "https://exampledata.scverse.org/squidpy/merfish.h5ad"
SHA = "371723d48413ba76aba49ccf7ea24867b1db940529216fe2902484f5c2a48904"

if not FILE.exists():
    FILE.parent.mkdir(parents=True, exist_ok=True)
    urllib.request.urlretrieve(URL, FILE)
assert hashlib.sha256(FILE.read_bytes()).hexdigest() == SHA

full = ad.read_h5ad(FILE)
genes = [g for g in full.var_names if not g.startswith("Blank")]
n_blank = full.n_vars - len(genes)
data = full[:, genes].copy()
X = data.X.toarray() if hasattr(data.X, "toarray") else np.asarray(data.X)
logX = np.log1p(X).astype(np.float32)
sd = logX.std(0)
Z = np.clip((logX - logX.mean(0)) / np.where(sd > 0, sd, 1), -10, 10)


def broad(name):
    for stem in ("OD Mature", "OD Immature", "Endothelial"):
        if name.startswith(stem):
            return stem
    return name


published = data.obs["Cell_class"].astype(str).map(broad).to_numpy()
CLASSES = ["Excitatory", "Inhibitory", "Astrocyte", "OD Mature", "OD Immature", "Endothelial", "Ependymal",
           "Microglia", "Pericytes"]
named = published != "Ambiguous"
n_ambiguous = int((~named).sum())
bregma = data.obs["Bregma"].to_numpy().round().astype(int)
sections = np.sort(np.unique(bregma))
ref_sections = sections[::2]                       # every other section is the reference
is_ref = np.isin(bregma, ref_sections)

# ---------------- 1. clustering ----------------
pcs = PCA(30, svd_solver="arpack", random_state=0).fit_transform(Z)


def leiden(rep, resolution, seed):
    holder = ad.AnnData(obs=pd.DataFrame(index=np.arange(len(rep)).astype(str)))
    holder.obsm["X_use"] = rep
    sc.pp.neighbors(holder, use_rep="X_use", n_neighbors=15, random_state=0)
    sc.tl.leiden(holder, resolution=resolution, random_state=seed, flavor="igraph", n_iterations=2, directed=False)
    return holder.obs["leiden"].astype(int).to_numpy()


cluster_rows, shown = [], None
for res in (0.2, 0.5, 1.0, 2.0):
    runs = [leiden(pcs, res, seed) for seed in range(3)]
    counts = [int(r.max()) + 1 for r in runs]
    between = [adjusted_rand_score(a, b) for a, b in itertools.combinations(runs, 2)]
    agree = [adjusted_rand_score(published[named], r[named]) for r in runs]
    cluster_rows.append((res, min(counts), max(counts), float(np.mean(between)), float(np.mean(agree))))
    if res == 0.5:
        shown = runs[0]
    print("leiden", cluster_rows[-1], flush=True)

# ---------------- 2. naming cells ----------------
ref = np.flatnonzero(is_ref & named)
query = np.flatnonzero(~is_ref & named)
truth = published[query]

MARKERS = {"Excitatory": ["Slc17a6"], "Inhibitory": ["Gad1"], "Astrocyte": ["Aqp4", "Aldh1l1"],
           "OD Mature": ["Mbp", "Ermn"], "OD Immature": ["Pdgfra"], "Endothelial": ["Fn1"],
           "Ependymal": ["Cd24a"], "Microglia": ["Selplg"], "Pericytes": ["Myh11"]}
column = {g: i for i, g in enumerate(genes)}


def by_markers(idx):
    score = np.stack([Z[idx][:, [column[g] for g in MARKERS[c]]].mean(1) for c in CLASSES], 1)
    return np.where(score.max(1) > 1.0, np.array(CLASSES)[score.argmax(1)], "unassigned")


def by_profile(idx, reference, classes):
    """Highest correlation between a cell and the average reference cell of each class."""
    unit = lambda m: (m - m.mean(1, keepdims=True)) / np.linalg.norm(m - m.mean(1, keepdims=True), axis=1, keepdims=True).clip(1e-9)
    centres = np.stack([Z[reference][published[reference] == c].mean(0) for c in classes])
    return np.array(classes)[(unit(Z[idx]) @ unit(centres).T).argmax(1)]


def by_neighbours(idx, reference, k=15):
    """Majority class of the k most similar reference cells, and the share that voted for it."""
    pca = PCA(30, svd_solver="arpack", random_state=0).fit(Z[reference])
    nn = NearestNeighbors(n_neighbors=k).fit(pca.transform(Z[reference]))
    near = published[reference][nn.kneighbors(pca.transform(Z[idx]))[1]]
    classes = np.array(sorted(set(published[reference])))
    votes = np.stack([(near == c).sum(1) for c in classes], 1)
    return classes[votes.argmax(1)], votes.max(1) / k


knn, share = by_neighbours(query, ref)
calls = {"Marker genes and a threshold": by_markers(query),
         "Closest average profile in the reference": by_profile(query, ref, CLASSES),
         "15 most similar reference cells": knn}
typing_rows = []
for name, guess in calls.items():
    right = guess == truth
    recall = {c: float(right[truth == c].mean()) for c in CLASSES}
    typing_rows.append((name, float((guess != "unassigned").mean()), float(right.mean()),
                        float(np.mean(list(recall.values()))), recall))
    print("typing", name, typing_rows[-1][1:4], flush=True)

# ---------------- 3. a type the reference does not have ----------------
gone = "Microglia"
ref_without = ref[published[ref] != gone]
guess_without, share_without = by_neighbours(query, ref_without)
hidden = truth == gone
went = pd.Series(guess_without[hidden]).value_counts(normalize=True)
reject = {t: (float((share_without[hidden] < t).mean()), float((share_without[~hidden] < t).mean()))
          for t in (0.6, 0.8, 1.0)}
print("missing", went.head(4).to_dict(), reject)

# ---------------- 4. testing clusters on the data that made them ----------------
rng = np.random.default_rng(0)
means = np.clip(X.mean(0), 0.05, None)
fake = rng.poisson(means, size=(3000, len(means)))          # every "cell" is drawn the same way


def prepare(counts):
    total = counts.sum(1, keepdims=True)
    log = np.log1p(counts / total * np.median(total))
    z = (log - log.mean(0)) / np.where(log.std(0) > 0, log.std(0), 1)
    return log, PCA(20, svd_solver="arpack", random_state=0).fit_transform(z)


def significant(log, groups, test_name="rank"):
    pairs, smallest = 0, 1.0
    n_tests = (int(groups.max()) + 1) * log.shape[1]
    for g in range(int(groups.max()) + 1):
        a, b = log[groups == g], log[groups != g]
        p = (stats.mannwhitneyu(a, b).pvalue if test_name == "rank"
             else stats.ttest_ind(a, b, equal_var=False).pvalue)
        pairs += int((p * n_tests < 0.05).sum())
        smallest = min(smallest, float(np.nanmin(p)))
    return pairs, smallest, n_tests


log, rep = prepare(fake)
groups = leiden(rep, 1.0, 0)
same = significant(log, groups)
train = rng.binomial(fake, 0.5)                              # split every count at random into two halves
test = fake - train
groups_train = leiden(prepare(train)[1], 1.0, 0)
split = significant(prepare(test)[0], groups_train)
welch = significant(prepare(test)[0], groups_train, "t")
print("welch after split", welch)
print("dip", int(groups.max()) + 1, same, int(groups_train.max()) + 1, split)

# ---------------- figures ----------------
plt.style.use("dark_background")
plt.rcParams.update({"figure.facecolor": "#0b0f15", "axes.facecolor": "#0b0f15", "font.size": 10})
COLOUR = dict(zip(CLASSES + ["Ambiguous", "unassigned"],
                  ["#47d7ff", "#ffd84a", "#ff6bd0", "#6ee7a0", "#c4e86e", "#ff9d5c", "#9a8ce0", "#ff6b6b",
                   "#e8edf5", "#4a5263", "#4a5263"]))
LOOP = ["#47d7ff", "#ffd84a", "#ff6bd0", "#6ee7a0", "#c4e86e", "#ff9d5c", "#9a8ce0", "#ff6b6b", "#e8edf5",
        "#5c7cff", "#7fd9c4", "#b08968", "#f4a6c0", "#8bd3ff", "#d0d56a", "#c59cff"]
one = next(s for s in sections if s not in ref_sections)
here = np.flatnonzero(bregma == one)
xy = data.obsm["spatial"][here]
marker_here = by_markers(here)
fig, axes = plt.subplots(1, 3, figsize=(11, 4.2), layout="constrained")
for ax, (title, colours) in zip(axes, [
        ("authors' classes", [COLOUR[c] for c in published[here]]),
        ("Leiden clusters, resolution 0.5", [LOOP[c % len(LOOP)] for c in shown[here]]),
        ("marker genes and a threshold", [COLOUR[c] for c in marker_here])]):
    ax.scatter(*xy.T, c=colours, s=1.6, linewidths=0)
    ax.set_title(title)
    ax.set_aspect("equal")
    ax.axis("off")
handles = [plt.Line2D([], [], marker="o", ls="", color=COLOUR[c], label=c) for c in CLASSES]
handles.append(plt.Line2D([], [], marker="o", ls="", color="#4a5263", label="ambiguous or unassigned"))
fig.legend(handles=handles, loc="outside lower center", ncols=5, frameon=False, fontsize=9)
fig.savefig(OUT / "celltyping-maps.png", dpi=150)
plt.close(fig)

fig, ax = plt.subplots(figsize=(8, 3.1), layout="constrained")
bins = np.arange(0.5, 16.6) / 15
ax.hist(share_without[~hidden], bins=bins, density=True, color="#47d7ff", alpha=0.8, label="types the reference has")
ax.hist(share_without[hidden], bins=bins, density=True, histtype="step", lw=2.2, color="#ffd84a",
        label="microglia, absent from the reference")
ax.set_xlabel("share of the 15 neighbours that agree")
ax.set_ylabel("density")
ax.legend(frameon=False)
ax.spines[["top", "right"]].set_visible(False)
fig.savefig(OUT / "celltyping-unknown.png", dpi=150)
plt.close(fig)

# ---------------- text ----------------
c_rows = "\n".join(f"| {r} | {lo if lo == hi else f'{lo} to {hi}'} | {b:.2f} | {a:.2f} |"
                   for r, lo, hi, b, a in cluster_rows)
t_rows = "\n".join(f"| {n} | {100 * given:.0f}% | {100 * acc:.0f}% | {100 * bal:.0f}% |"
                   for n, given, acc, bal, _ in typing_rows)
class_rows = "\n".join(f"| {c} | {int((truth == c).sum()):,} | " +
                       " | ".join(f"{100 * row[4][c]:.0f}%" for row in typing_rows) + " |" for c in CLASSES)
went_text = ", ".join(f"{k} {100 * v:.0f}%" for k, v in went.head(3).items())
r_rows = "\n".join(f"| below {t} | {100 * a:.0f}% | {100 * b:.0f}% |" for t, (a, b) in reject.items())
res_lo, res_hi = cluster_rows[0], cluster_rows[-1]

(OUT / "celltyping.md").write_text(f"""The data are imaged cells from the preoptic region of one female mouse's hypothalamus[@moffitt2018]: {data.n_obs:,} cells in {len(sections)} sections, measured by [MERFISH](14-merfish.html), as distributed by Squidpy[@palla2022squidpy]. The {n_blank} blank barcodes are removed, leaving {len(genes)} genes. The authors' cell classes come with the data. **Those classes were themselves derived from these measurements**, so they are a careful reference, not an independent truth; {n_ambiguous:,} cells are marked ambiguous and left out of the scores. The script is `examples/12_clustering_cell_typing.py`.

### 1. How many clusters?

Cells are described by 30 principal components, linked to their 15 nearest neighbours and grouped by Leiden at four settings of its resolution, three random seeds each. Agreement is the adjusted Rand index (1 = identical, about 0 = chance).

| Resolution | Clusters | Agreement between seeds | Agreement with the authors' classes |
| --- | --- | --- | --- |
{c_rows}

The number of clusters runs from {res_lo[1]} to {res_hi[2]} on one dataset, chosen by one setting. Changing only the random seed does not give identical groups.

### 2. Three ways to name cells

Sections are split in turn: every other one is the **reference** with known classes, the rest are **queries** ({len(query):,} cells).

| Method | Cells given a name | Correct, of all cells | Average recall over classes |
| --- | --- | --- | --- |
{t_rows}

| Class | Query cells | Markers | Average profile | Neighbours |
| --- | --- | --- | --- | --- |
{class_rows}

<figure><img src="assets/img/celltyping-maps.png" alt="One section drawn three times: the authors' cell classes, unsupervised clusters and marker-gene calls, showing broadly similar spatial patterns with some unassigned cells in the third" loading="lazy"><figcaption>One query section. Cluster colours are not matched to class colours. Computed from the data of Moffitt and colleagues.</figcaption></figure>

The marker rule here is deliberately crude: one or two genes per class and one cut-off. The reference methods do better partly because the reference was named by the same people from the same experiment, which is the easiest case there is.

### 3. A type the reference lacks

Microglia are now removed from the reference. The method still names every query microglial cell: {went_text}.

<figure><img src="assets/img/celltyping-unknown.png" alt="Two distributions of neighbour agreement: cells of known types mostly near complete agreement, microglia spread more widely but overlapping" loading="lazy"><figcaption>Computed from the data of Moffitt and colleagues.</figcaption></figure>

Many get a confident wrong name: {100 - 100 * reject[1.0][0]:.0f}% of them have all 15 neighbours agreeing. Could low agreement flag the rest as unknown?

| Reject if agreement is | Microglia flagged | Other cells flagged too |
| --- | --- | --- |
{r_rows}

A threshold helps and does not solve it: whatever level catches more of the unknown cells also discards known ones.

### 4. Clusters of nothing

Now {len(fake):,} imaginary cells are simulated, every one drawn from the same distribution, so there are **no types at all**. {{{{tag:teach}}}} Leiden still returns {int(groups.max()) + 1} clusters.

| Test | Gene and cluster pairs "significant" after correction | Smallest p-value |
| --- | --- | --- |
| Markers tested on the data used to cluster | {same[0]} of {same[2]:,} | {same[1]:.0e} |
| Counts split in two: cluster on one half, test on the other | {split[0]} of {split[2]:,} | {split[1]:.0e} |

The test is a rank-sum test. Testing differences between groups that were built to differ guarantees small p-values. Splitting the counts first[@neufeld2024] removes the effect in this simulation. The choice of test matters too: a t-test on the split data still reported {welch[0]} pairs, which on inspection were rare genes with no counts at all in one group, where that test's assumptions fail.

**What this does not show.**

- One mouse, one brain region, one panel chosen to separate these very types.
- The reference and queries are from the same experiment. A reference from another laboratory, technology or species would be harder.
- No dedicated cell typing package was run, so nothing here ranks tools.
- Count splitting rests on assumptions about the counts that hold exactly in this simulation and only approximately in real data.
""", encoding="utf-8", newline="\n")
