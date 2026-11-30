"""Worked example 4: quality control and clustering of one real Visium section.

Data: sample 151673, human dorsolateral prefrontal cortex (Maynard et al. 2021, Nature
Neuroscience, doi:10.1038/s41593-020-00787-0). The study repository is under the Artistic License
2.0 and states no separate licence for the data, so the files stay on this machine and are not
copied into the site. Put these three files in data/dlpfc/:

  151673_filtered_feature_bc_matrix.h5
      https://spatial-dlpfc.s3.us-east-2.amazonaws.com/h5/151673_filtered_feature_bc_matrix.h5
  tissue_positions_list.txt
      https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X/151673/tissue_positions_list.txt
  barcode_level_layer_map.tsv
      https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X/barcode_level_layer_map.tsv

Needs: scanpy, h5py, igraph, leidenalg.   Run:  python examples/04_visium_qc_clustering.py
It writes two figures and visium.md (the text shown in chapter 18) to examples/output/.
"""
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import scanpy as sc
from scipy.spatial import cKDTree
from sklearn.metrics import adjusted_rand_score

ROOT = Path(__file__).resolve().parent.parent
DATA, OUT = ROOT / "data" / "dlpfc", ROOT / "examples" / "output"
OUT.mkdir(exist_ok=True)
SAMPLE = "151673"

# ---------------- load ----------------
adata = sc.read_10x_h5(DATA / f"{SAMPLE}_filtered_feature_bc_matrix.h5")
adata.var_names_make_unique()
positions = pd.read_csv(DATA / "tissue_positions_list.txt", header=None,
                        names=["barcode", "in_tissue", "row", "col", "y", "x"]).set_index("barcode")
adata.obsm["spatial"] = positions.loc[adata.obs_names, ["x", "y"]].to_numpy(float)
layers = pd.read_csv(DATA / "barcode_level_layer_map.tsv", sep="\t", header=None,
                     names=["barcode", "sample", "layer"], dtype={"sample": str})
layers = layers[layers["sample"] == SAMPLE].set_index("barcode")["layer"]
adata.obs["layer"] = layers.reindex(adata.obs_names)
n_spots, n_genes_all, n_labelled = adata.n_obs, adata.n_vars, int(adata.obs["layer"].notna().sum())

# ---------------- quality control ----------------
adata.var["mito"] = adata.var_names.str.startswith("MT-")
sc.pp.calculate_qc_metrics(adata, qc_vars=["mito"], percent_top=None, log1p=False, inplace=True)
median_umi = int(adata.obs["total_counts"].median())
median_genes = int(adata.obs["n_genes_by_counts"].median())
median_mito = float(adata.obs["pct_counts_mito"].median())
by_layer = adata.obs.groupby("layer", observed=True)["total_counts"].median().round().astype(int)
sc.pp.filter_genes(adata, min_cells=3)
n_genes_kept = adata.n_vars

# ---------------- normalise, reduce, cluster ----------------
sc.pp.normalize_total(adata, target_sum=1e4)
sc.pp.log1p(adata)
logged = adata.copy()
sc.pp.highly_variable_genes(adata, n_top_genes=2000)
variable = adata[:, adata.var["highly_variable"]].copy()
sc.pp.scale(variable, max_value=10)
sc.pp.pca(variable, n_comps=30)
pcs = variable.obsm["X_pca"]

# a second version of each spot: its own components averaged with those of its 18 nearest spots
tree = cKDTree(adata.obsm["spatial"])
_, near = tree.query(adata.obsm["spatial"], k=19)   # itself and two rings of six and twelve
smoothed = pcs[near].mean(axis=1)

labelled = adata.obs["layer"].notna().to_numpy()
truth = adata.obs["layer"].to_numpy()[labelled]


def cluster(matrix, resolution, seed):
    holder = sc.AnnData(obs=adata.obs[[]].copy())
    holder.obsm["X_use"] = matrix
    sc.pp.neighbors(holder, use_rep="X_use", n_neighbors=15, random_state=seed)
    sc.tl.leiden(holder, resolution=resolution, flavor="igraph", n_iterations=2, directed=False, random_state=seed)
    return holder.obs["leiden"].astype(int).to_numpy()


def sweep(matrix):
    rows = []
    for resolution in (0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.0, 1.2):
        for seed in range(5):
            found = cluster(matrix, resolution, seed)
            rows.append((resolution, seed, found.max() + 1, adjusted_rand_score(truth, found[labelled])))
    return pd.DataFrame(rows, columns=["resolution", "seed", "clusters", "ari"])


results = {"expression only": sweep(pcs), "neighbour-averaged": sweep(smoothed)}
inputs = {"expression only": pcs, "neighbour-averaged": smoothed}

# Compare the two inputs at the SAME number of clusters, otherwise the score mostly reflects how many
# groups were asked for. For the maps, both are shown at seven (six layers plus white matter): the
# first setting that gives seven. Wanting seven uses knowledge of the answer.
chosen = {}
for name, table in results.items():
    resolution, seed = table.loc[table["clusters"] == 7, ["resolution", "seed"]].iloc[0]
    chosen[name] = cluster(inputs[name], float(resolution), int(seed))
    assert chosen[name].max() + 1 == 7
shown = {name: adjusted_rand_score(truth, found[labelled]) for name, found in chosen.items()}
counts = [7, 8, 9, 10, 11]
by_count = {name: table.groupby("clusters")["ari"].agg(["size", "median", "min", "max"]) for name, table in results.items()}

# ---------------- figures ----------------
plt.rcParams.update({"figure.facecolor": "#0b0f15", "axes.facecolor": "#0b0f15", "savefig.facecolor": "#0b0f15",
                     "text.color": "#e8edf5", "axes.labelcolor": "#e8edf5", "font.size": 11})
xy = adata.obsm["spatial"]
PALETTE = ["#47d7ff", "#ffd84a", "#ff6bd0", "#6ee7a0", "#9a8ce0", "#ff9d5c", "#e8edf5", "#5c7cff",
           "#c4e86e", "#ff6b6b", "#7fd9c4", "#b08968"]


def panel(ax, title):
    ax.set_aspect("equal")
    ax.invert_yaxis()
    ax.set_axis_off()
    ax.set_title(title, fontsize=12)


def values(ax, v, title, cmap="viridis"):
    shown = ax.scatter(*xy.T, c=v, s=5, cmap=cmap, linewidths=0)
    panel(ax, title)
    bar = plt.colorbar(shown, ax=ax, fraction=0.04, pad=0.01)
    bar.ax.tick_params(colors="#e8edf5", labelsize=9)


def groups(ax, labels, names, title):
    for i, name in enumerate(names):
        mask = labels == name
        ax.scatter(*xy[mask].T, s=5, color=PALETTE[i % len(PALETTE)], linewidths=0, label=str(name))
    panel(ax, title)
    ax.legend(loc="upper left", bbox_to_anchor=(1.0, 1.0), frameon=False, markerscale=2.5, fontsize=9)


fig, axes = plt.subplots(1, 3, figsize=(13, 4.2), constrained_layout=True)
values(axes[0], adata.obs["total_counts"], "UMIs per spot")
values(axes[1], adata.obs["n_genes_by_counts"], "genes per spot")
values(axes[2], adata.obs["pct_counts_mito"], "% mitochondrial")
fig.savefig(OUT / "visium-qc.png", dpi=110)
plt.close(fig)

fig, axes = plt.subplots(2, 3, figsize=(13, 8.4), constrained_layout=True)
layer_names = ["L1", "L2", "L3", "L4", "L5", "L6", "WM"]
groups(axes[0, 0], adata.obs["layer"].fillna("none").to_numpy(), layer_names, "layers drawn by hand")
for ax, name in zip(axes[0, 1:], chosen):
    groups(ax, chosen[name], range(chosen[name].max() + 1), f"7 clusters, {name}")
for ax, gene in zip(axes[1], ["MBP", "PCP4", "SNAP25"]):
    values(ax, np.asarray(logged[:, gene].X.todense()).ravel(), f"{gene} (log normalised)", cmap="magma")
fig.savefig(OUT / "visium-clusters.png", dpi=110)
plt.close(fig)

marker_means = {}
for gene in ("MBP", "PCP4"):
    v = pd.Series(np.asarray(logged[:, gene].X.todense()).ravel(), index=adata.obs_names)
    marker_means[gene] = v.groupby(adata.obs["layer"], observed=True).mean()

# ---------------- text for the chapter ----------------
layer_rows = "\n".join(f"| {name} | {int((adata.obs['layer'] == name).sum()):,} | {by_layer[name]:,} |" for name in layer_names)
def cell(name, k):
    row = by_count[name].loc[k]
    return f"{row['median']:.2f} ({row['min']:.2f} to {row['max']:.2f}; {int(row['size'])} runs)"


score_rows = "\n".join(f"| {k} | {cell('expression only', k)} | {cell('neighbour-averaged', k)} |" for k in counts)
differences = [by_count["neighbour-averaged"].loc[k, "median"] - by_count["expression only"].loc[k, "median"] for k in counts]
best = max(table["ari"].max() for table in results.values())
top = {g: m.idxmax() for g, m in marker_means.items()}

text = f"""This was run on one real section, number {SAMPLE} of the cortex study described above[@maynard2021]. The script is `examples/04_visium_qc_clustering.py` (Python, using Scanpy). It needs three files downloaded from the study's own hosting; they stay on your machine.

**1. Load.** The count table has {n_spots:,} spots under tissue and {n_genes_all:,} genes. The authors also drew the cortical layers by hand, and {n_labelled:,} spots carry one of those labels. That gives something to check the computer against.

**2. Quality control.** The median spot has {median_umi:,} UMIs, {median_genes:,} genes and {median_mito:.1f}% of counts from mitochondrial genes. Genes seen in fewer than 3 spots are dropped, leaving {n_genes_kept:,}. No spot is removed.

<figure><img src="assets/img/visium-qc.png" alt="Three maps of one cortex section showing UMIs per spot, genes per spot and mitochondrial percentage, each varying in bands across the tissue" loading="lazy"><figcaption>Quality measures drawn on the tissue. Computed from the data of Maynard and colleagues.</figcaption></figure>

Look at the maps before setting any cut-off. The totals differ between layers, so a single threshold on UMIs would remove more spots from some layers than others:

| Layer | Spots | Median UMIs per spot |
| --- | --- | --- |
{layer_rows}

**3. Cluster.** Counts are scaled to the same total per spot and log transformed; the 2,000 most variable genes are reduced to 30 principal components; spots with similar components are linked and grouped by the Leiden method. This uses no positions at all. A second run first averages each spot's components with those of its 18 nearest spots.

```python
sc.pp.normalize_total(adata, target_sum=1e4)
sc.pp.log1p(adata)
sc.pp.highly_variable_genes(adata, n_top_genes=2000)
variable = adata[:, adata.var["highly_variable"]].copy()
sc.pp.scale(variable, max_value=10)
sc.pp.pca(variable, n_comps=30)
smoothed = variable.obsm["X_pca"][nearest_spots].mean(axis=1)
```

<figure><img src="assets/img/visium-clusters.png" alt="Six maps of the section. The hand-drawn layers form parallel bands; clusters from expression alone are speckled; clusters after neighbour averaging are smooth patches that do not follow the thin bands. MBP, PCP4 and SNAP25 expression are shown below" loading="lazy"><figcaption>Top: the hand-drawn layers and two computer groupings. Colours in the three panels are not matched to each other. Bottom: three genes. Computed from the data of Maynard and colleagues.</figcaption></figure>

**4. Score.** The adjusted Rand index compares two groupings of the same spots: 1 means identical, and about 0 means no better than chance. The two maps above, each with seven clusters, score {shown["expression only"]:.2f} (expression only) and {shown["neighbour-averaged"]:.2f} (neighbour-averaged).

One map is one choice of settings. So each input was also clustered at eleven settings with five random seeds each, and runs with the same number of clusters were compared:

| Clusters found | Expression only: median score (range) | Neighbour-averaged: median score (range) |
| --- | --- | --- |
{score_rows}

What this does and does not show:

- Agreement with the hand-drawn layers is modest in every run; the best of all runs scored {best:.2f}.
- Averaging over neighbours has **no consistent effect** here. The difference in median score runs from {min(differences):+.2f} to {max(differences):+.2f} as the number of clusters changes. Anyone who tried one setting could have reported either that it helps or that it harms.
- Averaging also blurs real sharp edges and thin structures. Methods built for finding tissue domains use position more carefully than this simple average {{{{tag:general}}}}; none was tried here.
- Wanting seven clusters uses knowledge of the answer. On a new tissue you would not have it.
- This is one section from one person, and it says nothing about how methods rank in general.

**5. Check with genes.** MBP, a gene of the myelin around nerve fibres, averages highest in {top["MBP"]}; PCP4 averages highest in {top["PCP4"]}. The study uses these as markers of white matter and layer 5[@maynard2021], so the labels, the genes and the image agree on the broad plan.
"""
(OUT / "visium.md").write_text(text, encoding="utf-8")

print(f"spots {n_spots}, genes {n_genes_all} -> {n_genes_kept}, labelled {n_labelled}")
print(f"median UMIs {median_umi}, genes {median_genes}, mito {median_mito:.1f}%")
print(by_layer.to_string())
print("shown at 7 clusters:", {k: round(v, 3) for k, v in shown.items()})
for name, table in by_count.items():
    print(name)
    print(table.loc[counts].round(3).to_string())
for gene, means in marker_means.items():
    print(gene, means.round(2).to_dict())
