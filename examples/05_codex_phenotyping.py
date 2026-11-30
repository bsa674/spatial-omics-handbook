"""Worked example 5: naming cell types from protein intensities (CODEX, colorectal cancer).

Data: Schürch et al. 2020, Cell, doi:10.1016/j.cell.2020.07.005; Mendeley Data
doi:10.17632/mpjzbtfgfr.1, CC BY 4.0. Put the file in data/codex/:
  CRC_clusters_neighborhoods_markers.csv  (223 MB)
Changes made here: a random subset of cells, transformed intensities, re-clustered.

Needs: scanpy, igraph, leidenalg.   Run:  python examples/05_codex_phenotyping.py
It writes two figures and codex.md (the text shown in chapter 22) to examples/output/.
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import scanpy as sc
from sklearn.metrics import adjusted_rand_score

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "examples" / "output"
OUT.mkdir(exist_ok=True)
N_CELLS = 30_000

# lineage markers, grouped by the broad type they point to
TYPES = {
    "tumour / epithelium": ["Cytokeratin", "CDX2", "MUC-1"],
    "T cells": ["CD3", "CD4", "CD8", "FOXP3"],
    "B cells": ["CD20"],
    "plasma cells": ["CD138"],
    "macrophages": ["CD68", "CD163"],
    "granulocytes": ["CD15"],
    "smooth muscle": ["aSMA"],
    "vasculature": ["CD31", "CD34"],
}
MARKERS = [m for group in TYPES.values() for m in group] + ["Vimentin", "CD45"]


def broad(label):
    """The authors' cell labels, collapsed to the broad types used here (None: not compared)."""
    if label == "tumor cells":
        return "tumour / epithelium"
    if label in ("CD8+ T cells", "CD4+ T cells CD45RO+", "CD4+ T cells", "Tregs", "CD3+ T cells", "CD4+ T cells GATA3+"):
        return "T cells"
    if "macrophage" in label:
        return "macrophages"
    return {"B cells": "B cells", "plasma cells": "plasma cells", "granulocytes": "granulocytes",
            "smooth muscle": "smooth muscle", "vasculature": "vasculature"}.get(label)


table = pd.read_csv(ROOT / "data" / "codex" / "CRC_clusters_neighborhoods_markers.csv")
column = {m: next(c for c in table.columns if c.startswith(f"{m} - ")) for m in MARKERS}
n_cells, n_patients, n_cores = len(table), table["patients"].nunique(), table["spots"].nunique()

rng = np.random.default_rng(0)
cells = table.iloc[np.sort(rng.choice(len(table), N_CELLS, replace=False))].reset_index(drop=True)
raw = cells[[column[m] for m in MARKERS]].to_numpy(float)
authors = cells["ClusterName"].map(broad)
compared = authors.notna().to_numpy()

TRANSFORMS = {
    "arcsinh, then z-score": lambda x: np.arcsinh(x / 50),
    "z-score only": lambda x: x,
    "log, then z-score": np.log1p,
}


def zscore(x):
    return np.clip((x - x.mean(0)) / x.std(0), -3, 5)


def analyse(transform, seed):
    z = zscore(TRANSFORMS[transform](raw))
    a = sc.AnnData(z.astype(np.float32))
    sc.pp.neighbors(a, use_rep="X", n_neighbors=15, random_state=seed)
    sc.tl.leiden(a, resolution=1.0, flavor="igraph", n_iterations=2, directed=False, random_state=seed)
    cluster = a.obs["leiden"].astype(int).to_numpy()
    means = pd.DataFrame(z, columns=MARKERS).groupby(cluster).mean()
    # name each cluster by the type whose best marker is highest; nothing high enough means unnamed
    scores = pd.DataFrame({name: means[group].max(axis=1) for name, group in TYPES.items()})
    names = scores.idxmax(axis=1).where(scores.max(axis=1) >= 0.8, "unnamed")
    # second rule, added after reading the grid: CD138 also marks epithelial cells, so a CD138 cluster
    # that is also high in cytokeratin or MUC-1 is epithelium, not plasma cells
    epithelial = (names == "plasma cells") & (means[["Cytokeratin", "MUC-1"]].max(axis=1) >= 0.8)
    fixed = names.where(~epithelial, "tumour / epithelium")
    return cluster, means, fixed, fixed.loc[cluster].to_numpy(), names.loc[cluster].to_numpy()


def score(called):
    t, c = authors[compared].to_numpy(), called[compared]
    return float((t == c).mean()), float(adjusted_rand_score(t, c))


runs = {(name, seed): analyse(name, seed) for name in TRANSFORMS for seed in range(3)}
sensitivity = []
for name in TRANSFORMS:
    results = [score(runs[name, seed][3]) for seed in range(3)]
    agreement, ari = zip(*results)
    sensitivity.append((name, min(agreement), max(agreement), min(ari), max(ari),
                        max(len(runs[name, s][2]) for s in range(3))))

cluster, means, names, called, first_called = runs["arcsinh, then z-score", 0]
first_agreement = score(first_called)[0]
wrong_plasma = int(((first_called == "plasma cells") & (authors == "tumour / epithelium").to_numpy()).sum())
first_plasma = int(((first_called == "plasma cells") & compared).sum())
per_type = []
for name in TYPES:
    theirs, ours = (authors == name).to_numpy(), (called == name) & compared
    both = int((theirs & ours).sum())
    per_type.append((name, int(theirs.sum()), int(ours.sum()),
                     both / theirs.sum() if theirs.sum() else 0, both / ours.sum() if ours.sum() else 0))
overall = score(called)[0]
unnamed = float((called == "unnamed").mean())

# ---------------- figures ----------------
plt.rcParams.update({"figure.facecolor": "#0b0f15", "axes.facecolor": "#0b0f15", "savefig.facecolor": "#0b0f15",
                     "text.color": "#e8edf5", "axes.labelcolor": "#e8edf5", "xtick.color": "#e8edf5",
                     "ytick.color": "#e8edf5", "font.size": 10})
order = np.argsort([list(TYPES).index(n) if n in TYPES else 99 for n in names])
fig, ax = plt.subplots(figsize=(11, 0.32 * len(order) + 1.8), constrained_layout=True)
shown = ax.imshow(means.to_numpy()[order], aspect="auto", cmap="magma", vmin=-0.5, vmax=3)
ax.set_xticks(range(len(MARKERS)), MARKERS, rotation=60, ha="right")
sizes = np.bincount(cluster)
ax.set_yticks(range(len(order)), [f"{names[i]}  ({sizes[i]:,})" for i in order])
plt.colorbar(shown, ax=ax, fraction=0.025, label="mean z-score")
fig.savefig(OUT / "codex-heatmap.png", dpi=110)
plt.close(fig)

# Two tissue cores, all their cells (each takes the name of the closest cluster average): a typical
# one, and one rich in cell types that agrees poorly. Both are chosen by rule from the clustered cells.
per_core = pd.DataFrame({"core": cells["spots"][compared], "ok": called[compared] == authors[compared].to_numpy()})
per_core = per_core.groupby("core")["ok"].agg(["mean", "size"])
per_core = per_core[per_core["size"] >= 50]
median_core = float(per_core["mean"].median())
varied = table.groupby("spots")["ClusterName"].agg(lambda s: int((s.map(broad).value_counts() > 60).sum()))
eligible = per_core[varied.reindex(per_core.index) >= 4]
typical = (eligible["mean"] - median_core).abs().idxmin()
hard = table.groupby("spots")["ClusterName"].agg(lambda s: (s.map(broad).value_counts() > 60).sum() * 10000 + len(s)).idxmax()
base = np.arcsinh(raw / 50)


def assign(core):
    inside = table[table["spots"] == core]
    z = np.clip((np.arcsinh(inside[[column[m] for m in MARKERS]].to_numpy(float) / 50) - base.mean(0)) / base.std(0), -3, 5)
    nearest = ((z[:, None, :] - means.to_numpy()[None]) ** 2).sum(-1).argmin(1)
    return inside, z, names.to_numpy()[nearest], inside["ClusterName"].map(broad).fillna("not compared").to_numpy()


shown_cores = {"typical": (typical, *assign(typical)), "hard": (hard, *assign(hard))}
_, inside, z, ours_hard, theirs_hard = shown_cores["hard"]
missed = theirs_hard == "tumour / epithelium"
missed_levels = {m: float(z[missed, MARKERS.index(m)].mean()) for m in TYPES["tumour / epithelium"]}
missed_found = float((ours_hard[missed] == "tumour / epithelium").mean())
COLOURS = {"tumour / epithelium": "#ffd84a", "T cells": "#47d7ff", "B cells": "#ff6bd0", "plasma cells": "#c4e86e",
           "macrophages": "#ff9d5c", "granulocytes": "#9a8ce0", "smooth muscle": "#6ee7a0", "vasculature": "#ff6b6b",
           "unnamed": "#5b6678", "not compared": "#5b6678"}
fig, axes = plt.subplots(2, 2, figsize=(12, 10.4), constrained_layout=True)
for row, (kind, (core, inside, _, ours, theirs)) in zip(axes, shown_cores.items()):
    for ax, labels, title in ((row[0], theirs, "authors' labels"), (row[1], ours, "this example's clusters")):
        for name, colour in COLOURS.items():
            mask = labels == name
            if mask.any():
                ax.scatter(inside["X:X"].to_numpy()[mask], inside["Y:Y"].to_numpy()[mask], s=4, color=colour, linewidths=0, label=name)
        ax.set_title(f"{kind} core {core}: {title}")
        ax.set_aspect("equal")
        ax.invert_yaxis()
        ax.set_axis_off()
handles = [plt.Line2D([], [], marker="o", linestyle="", color=c, label=n) for n, c in COLOURS.items() if n != "not compared"]
axes[0, 1].legend(handles=handles, loc="upper left", bbox_to_anchor=(1.0, 1.0), frameon=False)
fig.savefig(OUT / "codex-core.png", dpi=110)
plt.close(fig)

# ---------------- text for the chapter ----------------
type_rows = "\n".join(f"| {n} | {theirs:,} | {ours:,} | {100 * recall:.0f}% | {100 * precision:.0f}% |"
                      for n, theirs, ours, recall, precision in per_type)
sens_rows = "\n".join(f"| {n} | {100 * a:.0f}% to {100 * b:.0f}% | {c:.2f} to {d:.2f} |" for n, a, b, c, d, _ in sensitivity)
weakest = min(per_type, key=lambda r: r[3])
strongest = max(per_type, key=lambda r: r[3])

text = f"""This was run on a published table of measurements from colorectal cancer tissue microarrays[@schurch2020]: {n_cells:,} cells from {n_cores} tissue cores of {n_patients} patients, each with the average intensity of every antibody. The data are shared under CC BY 4.0. The script is `examples/05_codex_phenotyping.py`; segmentation had already been done by the authors.

**1. Choose markers.** {len(MARKERS)} antibodies that mark cell lineage are used. Markers of cell state, such as checkpoint proteins, are left out, because they would split one type into several.

**2. Transform.** Intensities are very skewed: most cells have little of most proteins and a few have a lot. Each value is passed through `arcsinh(x / 50)`, which behaves like a logarithm for large values, then each marker is shifted and scaled to mean 0 and standard deviation 1.

**3. Cluster and name.** A random {N_CELLS:,} cells are linked to their nearest neighbours and grouped by the Leiden method. Each cluster is named by a written rule: the type whose best marker has the highest average, if that average is at least 0.8; otherwise it stays unnamed.

```python
z = zscore(np.arcsinh(raw / 50))
sc.pp.neighbors(a, use_rep="X", n_neighbors=15)
sc.tl.leiden(a, resolution=1.0)
scores = {{type: means[markers].max(axis=1) for type, markers in TYPES.items()}}
```

<figure><img src="assets/img/codex-heatmap.png" alt="A grid with one row per cluster and one column per antibody; each named cluster is bright in the antibodies for its type" loading="lazy"><figcaption>Average marker level in each cluster, with the number of cells. Check the names against this grid, not the other way round. Computed from the data of Schürch and colleagues.</figcaption></figure>

**4. Read the grid and correct the rule.** The first version of the rule named a large cluster "plasma cells" because its best marker was CD138. The grid shows that the same cluster is also high in cytokeratin and MUC-1, which mark epithelium, and CD138 occurs on epithelial cells too {{{{tag:general}}}}. Of {first_plasma:,} compared cells first called plasma cells, the authors had {wrong_plasma:,} as tumour. A second rule was added to catch this. Agreement went from {100 * first_agreement:.0f}% to {100 * overall:.0f}%. The rule was changed **after** seeing the result, which is normal in cell typing and must be reported.

**5. Compare with the authors.** The authors labelled every cell, by clustering followed by manual curation. After collapsing their labels to the same broad types, the two agree for {100 * overall:.0f}% of the compared cells; {100 * unnamed:.0f}% of all cells here fall in unnamed clusters.

| Type | Cells in authors' labels | Cells named here | Authors' cells found here | Cells named here that authors agree with |
| --- | --- | --- | --- | --- |
{type_rows}

Best recovered: {strongest[0]} ({100 * strongest[3]:.0f}%). Worst: {weakest[0]} ({100 * weakest[3]:.0f}%). This agreement is **not** a measure of correctness: both labellings come from the same intensities, and the authors' version had manual review that this one lacks.

<figure><img src="assets/img/codex-core.png" alt="Two tissue cores, each mapped twice. In the typical core the two maps share much of their pattern with many local differences. In the hard core, a tumour region in the authors' map is missing from this example's map" loading="lazy"><figcaption>Every cell of two cores. Top: a core whose agreement is close to the median of {100 * median_core:.0f}%. Bottom: a core with many cell types where the method fails visibly. Each cell here takes the name of the closest cluster average. Grey cells are unnamed, or have a label that was not compared.</figcaption></figure>

Look at the lower pair. The authors mark a tumour region that this analysis almost entirely misses: it names only {100 * missed_found:.0f}% of those cells as epithelium. Their average z-scores for the three epithelial markers are {", ".join(f"{m} {v:+.1f}" for m, v in missed_levels.items())}, none above the dataset average, so no marker rule could call them. The authors' dataset description says their labels also drew on cell shape and position in the tissue[@schurch2020data]. A table of average intensities has lost the first and was not used here for the second. Always look at maps and images, not only at a percentage.

**6. Change the analysis and see what moves.** The same steps with a different transform and three random seeds:

| Transform | Agreement with authors | Adjusted Rand index |
| --- | --- | --- |
{sens_rows}

Report such a table with any cell typing. A type that appears under one transform and vanishes under another needs a closer look at the images.
"""
(OUT / "codex.md").write_text(text, encoding="utf-8")

print(f"typical core {typical}, hard core {hard}, median per-core {median_core:.3f}, tumour found in hard {missed_found:.3f}", {k: round(v, 2) for k, v in missed_levels.items()})
print(f"cells {n_cells}, patients {n_patients}, cores {n_cores}")
print(f"before second rule {first_agreement:.3f}, plasma called {first_plasma}, of them tumour {wrong_plasma}")
print(f"agreement {overall:.3f}, unnamed {unnamed:.3f}, clusters {len(names)}")
for row in per_type:
    print("%-22s theirs %6d ours %6d recall %.2f precision %.2f" % row)
for row in sensitivity:
    print("%-24s agree %.3f-%.3f ari %.3f-%.3f clusters %d" % row)
