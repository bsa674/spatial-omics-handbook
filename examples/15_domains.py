"""Worked example 15: finding tissue domains, scored against hand-drawn cortex layers.

Data: Maynard et al. 2021 (Nature Neuroscience, doi 10.1038/s41593-020-00787-0), sections 151507,
151669 and 151673 (one per person). Files are downloaded to data/dlpfc/ if missing and stay on this
machine. Hand-drawn layers are used to choose the NUMBER of groups and to score, never to group.

Three groupings, all written out here (none is a published package):
  expression only      - k-means on principal components of each spot
  with neighbours      - k-means on each spot's components joined to its neighbours' average
                         (the idea behind BANKSY, much simplified)
  smoothed labels      - "expression only" labels replaced by the commonest label among neighbours

Needs: scanpy, scikit-learn.   Run:  python examples/15_domains.py
It writes domains.md and a figure, and inputs in data/dlpfc/domains/ for 15_domains_bayesspace.R.
"""
import urllib.request
from importlib.metadata import version
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import scanpy as sc
from scipy import sparse
from scipy.spatial import cKDTree
from sklearn.cluster import KMeans
from sklearn.decomposition import PCA
from sklearn.metrics import adjusted_rand_score

ROOT = Path(__file__).resolve().parent.parent
DATA, OUT = ROOT / "data" / "dlpfc", ROOT / "examples" / "output"
SAMPLES = ["151507", "151669", "151673"]
N_HVG = 2000        # variable genes
N_PCS = 15          # principal components
NEIGHBOURS = 18     # spots around each spot (two rings on the Visium grid)
WEIGHT = 0.8        # share given to the neighbours' average, between 0 and 1
SEEDS = 5           # repeats of k-means
LAYERS = ["L1", "L2", "L3", "L4", "L5", "L6", "WM"]


def fetch(url, path):
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(url, path)
    return path


def load(sample):
    a = sc.read_10x_h5(fetch(f"https://spatial-dlpfc.s3.us-east-2.amazonaws.com/h5/{sample}_filtered_feature_bc_matrix.h5",
                             DATA / f"{sample}_filtered_feature_bc_matrix.h5"))
    a.var_names_make_unique()
    name = "tissue_positions_list.txt" if sample == "151673" else f"tissue_positions_list_{sample}.txt"
    pos = pd.read_csv(fetch(f"https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X/{sample}/tissue_positions_list.txt",
                            DATA / name), header=None,
                      names=["barcode", "in_tissue", "row", "col", "y", "x"]).set_index("barcode").loc[a.obs_names]
    layers = pd.read_csv(fetch("https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X/barcode_level_layer_map.tsv",
                               DATA / "barcode_level_layer_map.tsv"), sep="\t", header=None,
                         names=["barcode", "sample", "layer"], dtype={"sample": str})
    layer = layers[layers["sample"] == sample].set_index("barcode")["layer"].reindex(a.obs_names)
    keep = layer.notna().to_numpy()
    sc.pp.filter_genes(a, min_cells=3)
    a = a[keep].copy()
    sc.pp.normalize_total(a, target_sum=1e4)
    sc.pp.log1p(a)
    sc.pp.highly_variable_genes(a, n_top_genes=N_HVG)
    x = a[:, a.var["highly_variable"]].copy()
    sc.pp.scale(x, max_value=10)
    pcs = PCA(N_PCS, svd_solver="arpack", random_state=0).fit_transform(x.X)
    return {"pcs": pcs, "xy": pos[["x", "y"]].to_numpy(float)[keep], "grid": pos[["row", "col"]].to_numpy()[keep],
            "layer": layer.to_numpy()[keep], "barcode": np.array(a.obs_names)}


def groupings(pcs, near, k, seed):
    """near: for every spot, the indices of its neighbours (without itself)."""
    own = KMeans(k, n_init=10, random_state=seed).fit_predict(pcs)
    mixed = np.hstack([np.sqrt(1 - WEIGHT) * pcs, np.sqrt(WEIGHT) * pcs[near].mean(1)])
    with_neighbours = KMeans(k, n_init=10, random_state=seed).fit_predict(mixed)
    around = np.hstack([own[:, None], own[near]])
    smoothed = np.array([np.bincount(row, minlength=k).argmax() for row in around])
    return {"Expression only": own, "With neighbours": with_neighbours, "Smoothed labels": smoothed}


def continuity(labels, near):
    """Share of neighbouring pairs that carry the same label."""
    return float((labels[near] == labels[:, None]).mean())


def analyse(samples, out=OUT, exchange=DATA / "domains"):
    """samples: {name: dict with pcs, xy, grid, layer, barcode}."""
    out, exchange = Path(out), Path(exchange)
    out.mkdir(parents=True, exist_ok=True)
    exchange.mkdir(parents=True, exist_ok=True)
    rows, maps = [], {}
    for name, d in samples.items():
        near = cKDTree(d["xy"]).query(d["xy"], k=NEIGHBOURS + 1)[1][:, 1:]
        k = len(np.unique(d["layer"]))
        runs = [groupings(d["pcs"], near, k, seed) for seed in range(SEEDS)]
        for method in runs[0]:
            ari = [adjusted_rand_score(d["layer"], r[method]) for r in runs]
            rows.append((name, k, method, float(np.median(ari)), min(ari), max(ari),
                         float(np.median([continuity(r[method], near) for r in runs]))))
        rows.append((name, k, "Hand-drawn layers", 1.0, 1.0, 1.0, continuity(d["layer"], near)))
        maps[name] = runs[0]
        table = pd.DataFrame(d["pcs"], columns=[f"PC{i + 1}" for i in range(d["pcs"].shape[1])])
        table.insert(0, "barcode", d["barcode"])
        table["row"], table["col"], table["layer"] = d["grid"][:, 0], d["grid"][:, 1], d["layer"]
        table["q"] = k
        table.to_csv(exchange / f"{name}.csv", index=False)

    methods = ["Expression only", "With neighbours", "Smoothed labels"]
    fig, axes = plt.subplots(len(samples), 4, figsize=(11, 2.9 * len(samples)), dpi=130, squeeze=False)
    for row, (name, d) in zip(axes, samples.items()):
        k = len(np.unique(d["layer"]))
        panels = [("Hand-drawn layers", pd.Categorical(d["layer"]).codes)] + [(m, maps[name][m]) for m in methods]
        for ax, (title, values) in zip(row, panels):
            ax.scatter(d["xy"][:, 0], d["xy"][:, 1], c=values, s=2.5, cmap="tab10", vmin=0, vmax=9)
            ax.set_title(f"{name}: {title}" + ("" if title.startswith("Hand") else f" ({k})"), fontsize=9)
            ax.set_aspect("equal")
            ax.invert_yaxis()
            ax.axis("off")
    fig.tight_layout()
    fig.savefig(out / "domains.png", facecolor="white")
    plt.close(fig)

    L = [f"**Run:** scanpy {version('scanpy')}, scikit-learn {version('scikit-learn')}. {N_HVG:,} variable genes, {N_PCS} principal components, "
         f"{NEIGHBOURS} neighbours, neighbour weight {WEIGHT}, {SEEDS} seeds. The number of groups is the number of hand-drawn layers in each section.",
         "",
         "**Agreement with the hand-drawn layers** (adjusted Rand index: 1 is identical, about 0 is chance) and **continuity** (share of neighbouring spots with the same label):",
         "",
         "| Section | Groups | Method | Agreement, median (range) | Continuity |",
         "|---|---|---|---|---|"]
    for name, k, method, med, low, high, cont in rows:
        agreement = "by definition" if method == "Hand-drawn layers" else f"{med:.2f} ({low:.2f} to {high:.2f})"
        L.append(f"| {name} | {k} | {method} | {agreement} | {cont:.0%} |")
    L += ["", "Group colours in the figure are arbitrary and do not correspond between panels.", "",
          '<figure><img src="assets/img/domains.png" alt="For three cortex sections, hand-drawn layers beside three computed groupings of the spots" loading="lazy"><figcaption>One seed is drawn. Compare the shapes of the regions, not their colours.</figcaption></figure>']
    (out / "domains.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print("\n".join(L))


if __name__ == "__main__":
    analyse({s: load(s) for s in SAMPLES})
