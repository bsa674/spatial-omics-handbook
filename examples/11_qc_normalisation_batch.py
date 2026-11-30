"""Worked example 11: quality cut-offs, normalisation and batch correction on three people's sections.

Data: Maynard et al. 2021 (Nature Neuroscience, doi 10.1038/s41593-020-00787-0), one cortex
section from each of three donors: 151507, 151669, 151673. Hand-drawn layers are used only to
score. Files are downloaded to data/dlpfc/ if missing and stay on this machine.

Settings were fixed before looking at the scores.

Needs: scanpy, scikit-learn, h5py, harmonypy 0.0.10 (pure Python; 2.x needs a C++ compiler).   Run:  python examples/11_qc_normalisation_batch.py
It writes batch.md (the text shown in chapter 32) and two figures to examples/output/.
"""
import urllib.request
from pathlib import Path

from importlib.metadata import version

import harmonypy
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import scanpy as sc
from sklearn.decomposition import PCA
from sklearn.neighbors import NearestNeighbors

ROOT = Path(__file__).resolve().parent.parent
DATA, OUT = ROOT / "data" / "dlpfc", ROOT / "examples" / "output"
SAMPLES = ["151507", "151669", "151673"]
LAYERS = ["L1", "L2", "L3", "L4", "L5", "L6", "WM"]
H5 = "https://spatial-dlpfc.s3.us-east-2.amazonaws.com/h5/{}_filtered_feature_bc_matrix.h5"
LAYER_URL = "https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X/barcode_level_layer_map.tsv"
K, N_PCS, N_HVG, CUT = 30, 30, 2000, 1500


def fetch(url, path):
    if not path.exists():
        DATA.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(url, path)
    return path


layer_map = pd.read_csv(fetch(LAYER_URL, DATA / "barcode_level_layer_map.tsv"), sep="\t", header=None,
                        names=["barcode", "sample", "layer"], dtype={"sample": str})
parts = []
for s in SAMPLES:
    a = sc.read_10x_h5(fetch(H5.format(s), DATA / f"{s}_filtered_feature_bc_matrix.h5"))
    a.var_names_make_unique()
    own = layer_map[layer_map["sample"] == s].set_index("barcode")["layer"]
    a.obs["layer"] = own.reindex(a.obs_names).to_numpy()
    a.obs["sample"] = s
    a.obs_names = [f"{s}:{b}" for b in a.obs_names]
    parts.append(a)
assert all(list(p.var_names) == list(parts[0].var_names) for p in parts)
raw = sc.concat(parts)
raw.var["mito"] = raw.var_names.str.startswith("MT-")
sc.pp.calculate_qc_metrics(raw, qc_vars=["mito"], percent_top=None, log1p=False, inplace=True)
sc.pp.filter_genes(raw, min_cells=3)

# ---------------- 1. quality control ----------------
qc = raw.obs.groupby("sample")[["total_counts", "n_genes_by_counts", "pct_counts_mito"]].median()
n_spots = raw.obs["sample"].value_counts()
low_fixed = raw.obs["total_counts"] < CUT


def mad_low(x):
    """Low outliers of one section: more than 3 median absolute deviations under the median (log scale)."""
    v = np.log(x)
    return v < v.median() - 3 * (v - v.median()).abs().median()


low_mad = raw.obs.groupby("sample")["total_counts"].transform(mad_low).astype(bool)
has = raw.obs["layer"].notna()
by_layer = pd.DataFrame({"fixed": low_fixed[has], "mad": low_mad[has], "layer": raw.obs["layer"][has]})
by_layer = by_layer.groupby("layer")[["fixed", "mad"]].mean().reindex(LAYERS)

# ---------------- representations ----------------
labelled = raw[has].copy()
sample = labelled.obs["sample"].to_numpy()
layer = labelled.obs["layer"].to_numpy()
log_total = np.log(labelled.obs["total_counts"].to_numpy())


def pca_of(adata):
    """Highly variable genes (chosen within sections), scaled, 30 principal components."""
    sc.pp.highly_variable_genes(adata, n_top_genes=N_HVG, batch_key="sample")
    x = adata[:, adata.var["highly_variable"]].copy()
    sc.pp.scale(x, max_value=10)
    return PCA(N_PCS, svd_solver="arpack", random_state=0).fit_transform(x.X)


def normalised(counts):
    a = counts.copy()
    sc.pp.normalize_total(a, target_sum=1e4)
    sc.pp.log1p(a)
    return a


def pearson(counts):
    a = counts.copy()
    sc.experimental.pp.highly_variable_genes(a, n_top_genes=N_HVG, batch_key="sample", flavor="pearson_residuals")
    a = a[:, a.var["highly_variable"]].copy()
    sc.experimental.pp.normalize_pearson_residuals(a)
    return PCA(N_PCS, svd_solver="arpack", random_state=0).fit_transform(a.X)


def logged_only(counts):
    a = counts.copy()
    sc.pp.log1p(a)
    return pca_of(a)


def corrected(counts, method):
    a = normalised(counts)
    if method == "none":
        return pca_of(a)
    if method == "scale":                                  # centre and scale every gene inside each section
        sc.pp.highly_variable_genes(a, n_top_genes=N_HVG, batch_key="sample")
        x = a[:, a.var["highly_variable"]].X.toarray()
        s = a.obs["sample"].to_numpy()
        for name in np.unique(s):
            block = x[s == name]
            x[s == name] = np.clip((block - block.mean(0)) / np.where(block.std(0) > 0, block.std(0), 1), -10, 10)
        return PCA(N_PCS, svd_solver="arpack", random_state=0).fit_transform(x)
    if method == "combat":
        sc.pp.highly_variable_genes(a, n_top_genes=N_HVG, batch_key="sample")
        x = a[:, a.var["highly_variable"]].copy()
        sc.pp.combat(x, key="sample")
        x.X = np.array(x.X, dtype=np.float32, copy=True)       # ComBat can return a read-only array
        sc.pp.scale(x, max_value=10)
        return PCA(N_PCS, svd_solver="arpack", random_state=0).fit_transform(x.X)
    if method == "harmony":
        pcs = pca_of(a)
        z = np.asarray(harmonypy.run_harmony(pcs, a.obs[["sample"]], "sample", random_state=0).Z_corr)
        return z if z.shape[0] == pcs.shape[0] else z.T
    raise ValueError(method)


def neighbours(x, from_idx, to_idx, k=K):
    nn = NearestNeighbors(n_neighbors=k + 1).fit(x[to_idx])
    found = to_idx[nn.kneighbors(x[from_idx])[1]]
    # drop each point itself where it is among the candidates
    return np.array([row[row != i][:k] for i, row in zip(from_idx, found)])


def evaluate(x, sample, layer):
    everyone = np.arange(len(x))
    same = float(np.mean(sample[neighbours(x, everyone, everyone)] == sample[:, None]))
    expected = float(sum((sample == s).mean() ** 2 for s in np.unique(sample)))
    guess = np.empty(len(x), dtype=object)
    for s in np.unique(sample):                            # predict layers using only other people's spots
        here, there = np.flatnonzero(sample == s), np.flatnonzero(sample != s)
        near = layer[neighbours(x, here, there)]
        guess[here] = [max(LAYERS, key=lambda name: (row == name).sum()) for row in near]
    right = guess == layer
    balanced = float(np.mean([right[layer == name].mean() for name in LAYERS if (layer == name).any()]))
    return same, expected, float(right.mean()), balanced


# ---------------- 2. normalisation ----------------
norm_rows = []
reps = [("Log of raw counts", logged_only(labelled)), ("Scaled to the same total, then log", corrected(labelled, "none")),
        ("Analytic Pearson residuals", pearson(labelled))]
for name, x in reps:
    r = [abs(np.corrcoef(x[:, i], log_total)[0, 1]) for i in range(N_PCS)]
    same, expected, acc, bal = evaluate(x, sample, layer)
    norm_rows.append((name, r[0], int(np.argmax(r)) + 1, max(r), same, acc, bal))
    print("norm", name, [round(float(v), 2) for v in r[:5]], round(same, 3), round(acc, 3), round(bal, 3), flush=True)

# ---------------- 3. batch correction ----------------
METHODS = [("No correction", "none"), ("Scale genes within each section", "scale"), ("ComBat", "combat"),
           ("Harmony", "harmony")]
batch, spaces = [], {}
for name, key in METHODS:
    spaces[name] = corrected(labelled, key)
    batch.append((name, *evaluate(spaces[name], sample, layer)))
    print("batch", batch[-1], flush=True)

# a layer that only one section has: remove layer 1 from the other two
keep = ~((layer == "L1") & (sample != "151673"))
subset = labelled[keep].copy()
sub_sample, sub_layer = sample[keep], layer[keep]
only = np.flatnonzero(sub_layer == "L1")
unique_rows = []
for name, key in METHODS:
    x = corrected(subset, key)
    near = neighbours(x, only, np.arange(len(x)))
    unique_rows.append((name, float(np.mean(sub_layer[near] == "L1")), float(np.mean(sub_sample[near] == "151673"))))
    print("unique", unique_rows[-1], flush=True)
share_l1 = float((sub_layer == "L1").mean())

# ---------------- figures ----------------
plt.style.use("dark_background")
plt.rcParams.update({"figure.facecolor": "#0b0f15", "axes.facecolor": "#0b0f15", "font.size": 10})
SC = {"151507": "#47d7ff", "151669": "#ffd84a", "151673": "#ff6bd0"}
LC = ["#47d7ff", "#ffd84a", "#ff6bd0", "#6ee7a0", "#9a8ce0", "#ff9d5c", "#e8edf5"]

fig, ax = plt.subplots(figsize=(9, 3.2), layout="constrained")
bins = np.linspace(np.log10(raw.obs["total_counts"].min()), np.log10(raw.obs["total_counts"].max()), 60)
for s in SAMPLES:
    ax.hist(np.log10(raw.obs.loc[raw.obs["sample"] == s, "total_counts"]), bins=bins, histtype="step", lw=1.8,
            color=SC[s], label=f"section {s}")
ax.axvline(np.log10(CUT), color="#93a0b3", ls="--")
ax.set_xlabel("UMIs per spot (log10); dashed line = one fixed cut-off")
ax.set_ylabel("spots")
ax.legend(frameon=False)
ax.spines[["top", "right"]].set_visible(False)
fig.savefig(OUT / "batch-qc.png", dpi=150)
plt.close(fig)

fig, axes = plt.subplots(2, 4, figsize=(11, 5.4), layout="constrained")
order = np.random.default_rng(0).permutation(len(sample))
for col, (name, _) in enumerate(METHODS):
    x = spaces[name]
    axes[0, col].scatter(x[order, 0], x[order, 1], s=1.5, c=[SC[s] for s in sample[order]], linewidths=0)
    axes[1, col].scatter(x[order, 0], x[order, 1], s=1.5, c=[LC[LAYERS.index(v)] for v in layer[order]], linewidths=0)
    axes[0, col].set_title(name, fontsize=10)
for a in axes.ravel():
    a.set_xticks([])
    a.set_yticks([])
axes[0, 0].set_ylabel("coloured by section")
axes[1, 0].set_ylabel("coloured by layer")
handles = [plt.Line2D([], [], marker="o", ls="", color=c, label=n) for n, c in zip(LAYERS, LC)]
handles += [plt.Line2D([], [], marker="s", ls="", color=c, label=n) for n, c in SC.items()]
fig.legend(handles=handles, loc="outside lower center", ncols=10, frameon=False, fontsize=8)
fig.savefig(OUT / "batch-pca.png", dpi=150)
plt.close(fig)

# ---------------- text ----------------
qc_rows = "\n".join(f"| {s} | {n_spots[s]:,} | {qc.loc[s, 'total_counts']:,.0f} | {qc.loc[s, 'n_genes_by_counts']:,.0f} | "
                    f"{qc.loc[s, 'pct_counts_mito']:.1f}% | {low_fixed[raw.obs['sample'] == s].sum():,} | "
                    f"{low_mad[raw.obs['sample'] == s].sum():,} |" for s in SAMPLES)
layer_rows = "\n".join(f"| {n} | {100 * by_layer.loc[n, 'fixed']:.1f}% | {100 * by_layer.loc[n, 'mad']:.1f}% |"
                       for n in LAYERS)
norm_text = "\n".join(f"| {n} | {r1:.2f} | {rmax:.2f} (component {i}) | {same:.2f} | {acc:.2f} |"
                      for n, r1, i, rmax, same, acc, bal in norm_rows)
batch_text = "\n".join(f"| {n} | {same:.2f} | {acc:.2f} | {bal:.2f} |" for n, same, exp, acc, bal in batch)
unique_text = "\n".join(f"| {n} | {100 * l1:.0f}% | {100 * own:.0f}% |" for n, l1, own in unique_rows)
expected = batch[0][2]
harmony_version = version("harmonypy")

(OUT / "batch.md").write_text(f"""This uses one cortex section from each of three people[@maynard2021]: 151507, 151669 and 151673. The script is `examples/11_qc_normalisation_batch.py`. The hand-drawn layers are used only to score. Settings were fixed in advance.

### 1. One cut-off for everything?

| Section | Spots | Median UMIs | Median genes | Median mitochondrial share | Under {CUT:,} UMIs | Low outliers within the section |
| --- | --- | --- | --- | --- | --- | --- |
{qc_rows}

<figure><img src="assets/img/batch-qc.png" alt="Three overlapping histograms of UMIs per spot, one per section, shifted relative to each other, with one dashed cut-off line" loading="lazy"><figcaption>Computed from the data of Maynard and colleagues.</figcaption></figure>

The last column marks spots more than three median absolute deviations below their own section's median, on a log scale. Now see *where* the removed spots are:

| Layer | Removed by the fixed cut-off | Removed by the within-section rule |
| --- | --- | --- |
{layer_rows}

The fixed cut-off removes {100 * by_layer.loc['L1', 'fixed']:.0f}% of layer 1 and {100 * by_layer.loc['L2', 'fixed']:.1f}% of layer 2. Judging each section against itself removes fewer, but still not evenly. A cut-off on counts is not neutral about anatomy: compare the layers before applying one.

### 2. What normalisation changes

The three sections are pooled and reduced to {N_PCS} principal components in three ways. "Depth" below is the logarithm of each spot's total UMIs. "Same section" is the share of a spot's {K} nearest neighbours that come from its own section; perfect mixing would give about {expected:.2f}. "Layer accuracy" asks whether a spot's layer can be read from its nearest neighbours **in the other two people**.

| Preparation | Correlation of component 1 with depth | Strongest correlation of any component | Same section | Layer accuracy |
| --- | --- | --- | --- | --- |
{norm_text}

With raw counts the first component is almost entirely depth. Scaling to the same total takes depth out of that component, but it stays visible in later ones, and layer accuracy falls. A likely reason is that layers really differ in total counts, so some of what was removed was information. This is not an argument for skipping normalisation: accuracy here is one narrow test.

### 3. Batch correction

All start from the scaled and logged counts.

| Method | Same section | Layer accuracy | Layer accuracy, each layer weighted equally |
| --- | --- | --- | --- |
{batch_text}

Harmony (harmonypy {harmony_version}) brings the sections close to full mixing, yet no method made layers easier to read across people. **Better mixing is not the same as better biology.**

<figure><img src="assets/img/batch-pca.png" alt="Eight scatter plots of the first two principal components for four methods, coloured by section in the top row and by layer in the bottom row" loading="lazy"><figcaption>Only the first two of {N_PCS} components are drawn, so mixing here need not match the table. Computed from the data of Maynard and colleagues.</figcaption></figure>

### 4. What if one section has something the others lack?

Layer 1 is now removed from two sections, leaving it only in 151673, as if one patient had a structure the others did not. Those spots make up {100 * share_l1:.0f}% of the data. A good result keeps their neighbours mostly layer 1.

| Method | Neighbours of these spots that are also layer 1 | Neighbours from section 151673 |
| --- | --- | --- |
{unique_text}

Even without correction only {100 * unique_rows[0][1]:.0f}% of these neighbours are layer 1 (blind choice would give {100 * share_l1:.0f}%), so the spots were never well set apart, which limits what this test can show. Harmony lowered the figure to {100 * unique_rows[3][1]:.0f}%: forcing sections to mix also mixed some of what only one of them had.

**What this does not show.**

- Three sections, one tissue, one technology and one setting per method: this does not rank the methods.
- Here "section" mixes up the person with everything done to that sample, so some of the removed difference may be real biology.
- The layers were drawn by hand from the same data and images, and layer prediction is only one thing one might want to preserve.
- Methods that use spatial position were not tried.
""", encoding="utf-8", newline="\n")

print(qc)
print(by_layer)
print("low", {s: (int(low_fixed[raw.obs['sample'] == s].sum()), int(low_mad[raw.obs['sample'] == s].sum())) for s in SAMPLES}, expected, share_l1)
