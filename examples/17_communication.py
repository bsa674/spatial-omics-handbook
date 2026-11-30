"""Worked example 17: ligand-receptor pairs in space, tested against two different nulls.

Data: section 151673 of Maynard et al. 2021 (Nature Neuroscience, doi 10.1038/s41593-020-00787-0),
and the "consensus" ligand-receptor table distributed with the LIANA package (Dimitrov et al.).
The table is read from data/lr/omni_resource.csv; if missing, the LIANA wheel is downloaded from
PyPI and only that file is taken out of it (nothing is installed).

Score for a pair: a spatial cross-correlation, high when spots with much ligand have neighbours
(and themselves) with much receptor. It is written out here and is not the score of any package.
Two nulls: ligand values shuffled across the whole section, and shuffled only within each layer.
Matched random gene pairs are scored the same way.

Needs: scanpy, scipy, matplotlib.   Run:  python examples/17_communication.py
It writes communication.md and a figure to examples/output/.
"""
import io
import json
import urllib.request
import zipfile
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

ROOT = Path(__file__).resolve().parent.parent
DATA, LR, OUT = ROOT / "data" / "dlpfc", ROOT / "data" / "lr", ROOT / "examples" / "output"
SAMPLE = "151673"
MIN_FRACTION = 0.10     # a gene must be detected in this share of spots
NEIGHBOURS = 6          # neighbours of a spot (the spot itself is added)
N_PERM = 1000
ALPHA = 0.01            # a pair "passes" if its permutation p-value is at most this
N_TOP = 10


def fetch(url, path):
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(url, path)
    return path


def lr_table():
    path = LR / "omni_resource.csv"
    if not path.exists():
        index = json.loads(urllib.request.urlopen("https://pypi.org/pypi/liana/2.1.2/json", timeout=60).read())
        url = next(u["url"] for u in index["urls"] if u["filename"].endswith(".whl"))
        wheel = zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(url, timeout=120).read()))
        LR.mkdir(parents=True, exist_ok=True)
        path.write_bytes(wheel.read("liana/resource/omni_resource.csv"))
    table = pd.read_csv(path)
    return table[table["resource"] == "consensus"][["source_genesymbol", "target_genesymbol"]].drop_duplicates()


def load():
    a = sc.read_10x_h5(fetch(f"https://spatial-dlpfc.s3.us-east-2.amazonaws.com/h5/{SAMPLE}_filtered_feature_bc_matrix.h5",
                             DATA / f"{SAMPLE}_filtered_feature_bc_matrix.h5"))
    a.var_names_make_unique()
    name = "tissue_positions_list.txt" if SAMPLE == "151673" else f"tissue_positions_list_{SAMPLE}.txt"
    pos = pd.read_csv(fetch(f"https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X/{SAMPLE}/tissue_positions_list.txt",
                            DATA / name), header=None,
                      names=["barcode", "in_tissue", "row", "col", "y", "x"]).set_index("barcode").loc[a.obs_names]
    layers = pd.read_csv(fetch("https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X/barcode_level_layer_map.tsv",
                               DATA / "barcode_level_layer_map.tsv"), sep="\t", header=None,
                         names=["barcode", "sample", "layer"], dtype={"sample": str})
    layer = layers[layers["sample"] == SAMPLE].set_index("barcode")["layer"].reindex(a.obs_names)
    keep = layer.notna().to_numpy()
    a = a[keep].copy()
    sc.pp.normalize_total(a, target_sum=1e4)
    sc.pp.log1p(a)
    detected = np.asarray((a.X > 0).mean(0)).ravel() >= MIN_FRACTION
    X = a.X[:, detected].toarray().astype(np.float64)
    return X, np.array(a.var_names[detected]), pos[["x", "y"]].to_numpy(float)[keep], layer.to_numpy()[keep], lr_table()


def usable_pairs(table, genes):
    """Pairs whose every subunit is detected; a complex is written A_B and takes its smallest subunit."""
    have = {g: i for i, g in enumerate(genes)}
    pairs = []
    for ligand, receptor in table.itertuples(index=False):
        a, b = ligand.split("_"), receptor.split("_")
        if all(g in have for g in a + b):
            pairs.append((ligand, receptor, [have[g] for g in a], [have[g] for g in b]))
    return pairs


def standardise(v):
    v = v - v.mean(0)
    return v / np.maximum(v.std(0), 1e-12)


def score_pairs(X, W, pairs):
    L = standardise(np.column_stack([X[:, a].min(1) for _, _, a, _ in pairs]))
    R = standardise(np.column_stack([X[:, b].min(1) for _, _, _, b in pairs]))
    return L, W @ R, (L * (W @ R)).mean(0)


def permutation_p(L, WR, observed, groups, n_perm, rng):
    """Share of shuffles of the ligand values (within `groups`) that score at least as high."""
    index = [np.flatnonzero(groups == g) for g in np.unique(groups)]
    at_least = np.zeros(L.shape[1])
    for _ in range(n_perm):
        order = np.arange(len(L))
        for here in index:
            order[here] = rng.permutation(here)
        at_least += (L[order] * WR).mean(0) >= observed
    return (at_least + 1) / (n_perm + 1)


def matched_random(X, pairs, rng):
    """Replace every gene of every pair by a random gene detected in a similar share of spots."""
    rate = (X > 0).mean(0)
    order = np.argsort(rate)
    where = np.empty_like(order)
    where[order] = np.arange(len(order))
    pick = lambda i: int(order[int(np.clip(where[i] + rng.integers(-50, 51), 0, len(order) - 1))])
    return [("random", "random", [pick(i) for i in a], [pick(i) for i in b]) for _, _, a, b in pairs]


def analyse(X, genes, xy, layer, table, out=OUT):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(0)
    n = len(X)
    near = cKDTree(xy).query(xy, k=NEIGHBOURS + 1)[1]            # includes the spot itself
    W = sparse.csr_matrix((np.full(near.size, 1 / near.shape[1]), (np.repeat(np.arange(n), near.shape[1]), near.ravel())),
                          shape=(n, n))
    pairs = usable_pairs(table, genes)
    if not pairs:
        raise SystemExit("No ligand-receptor pair has all its genes detected; lower MIN_FRACTION.")
    everywhere = np.zeros(n)

    results = {}
    for label, chosen in (("Listed ligand-receptor pairs", pairs), ("Random genes, matched for detection", matched_random(X, pairs, rng))):
        L, WR, observed = score_pairs(X, W, chosen)
        results[label] = (observed, permutation_p(L, WR, observed, everywhere, N_PERM, rng),
                          permutation_p(L, WR, observed, layer, N_PERM, rng))
    observed, p_all, p_layer = results["Listed ligand-receptor pairs"]
    order = np.argsort(observed)[::-1]

    top = order[0]
    ligand, receptor, a, b = pairs[top]
    L, WR, _ = score_pairs(X, W, [pairs[top]])
    local = L[:, 0] * WR[:, 0]
    fig, axes = plt.subplots(1, 4, figsize=(14, 3.8), dpi=130)
    panels = [("Hand-drawn layers", pd.Categorical(layer).codes, "viridis"), (f"Ligand: {ligand}", X[:, a].min(1), "magma"),
              (f"Receptor: {receptor}", X[:, b].min(1), "magma"), ("Local score of the pair", local, "coolwarm")]
    for ax, (title, values, cmap) in zip(axes, panels):
        limit = float(np.quantile(np.abs(values), 0.98)) if cmap == "coolwarm" else None
        points = ax.scatter(xy[:, 0], xy[:, 1], c=values, s=3, cmap=cmap, vmin=-limit if limit else None, vmax=limit)
        ax.set_title(title, fontsize=10)
        ax.set_aspect("equal")
        ax.invert_yaxis()
        ax.axis("off")
        fig.colorbar(points, ax=ax, shrink=0.7)
    fig.tight_layout()
    fig.savefig(out / "communication.png", facecolor="white")
    plt.close(fig)

    T = [f"**Run:** scanpy {version('scanpy')}. Section {SAMPLE}: {n:,} spots, {len(genes):,} genes detected in at least {MIN_FRACTION:.0%}. "
         f"Of {len(table):,} listed pairs, {len(pairs):,} have every gene detected. {N_PERM:,} permutations.", "",
         f"**1. How many pass (p at most {ALPHA}, not corrected for the number of pairs)?**", "",
         "| Pairs tested | Shuffled across the section | Shuffled within layers |", "|---|---|---|"]
    for label, (_, pa, pl) in results.items():
        T.append(f"| {label} | {(pa <= ALPHA).mean():.0%} | {(pl <= ALPHA).mean():.0%} |")
    T += ["", f"**2. The {min(N_TOP, len(order))} highest-scoring listed pairs.**", "",
          "| Ligand | Receptor | Score | p, whole section | p, within layers |", "|---|---|---|---|---|"]
    for k in order[:N_TOP]:
        T.append(f"| {pairs[k][0]} | {pairs[k][1]} | {observed[k]:.3f} | {p_all[k]:.3f} | {p_layer[k]:.3f} |")
    T += ["", "A high score says two genes are expressed in neighbouring places. It does not show that a molecule was released, bound or had an effect.", "",
          '<figure><img src="assets/img/communication.png" alt="One cortex section: layers, a ligand, a receptor and the local score of the pair" loading="lazy"><figcaption>The highest-scoring listed pair.</figcaption></figure>']
    (out / "communication.md").write_text("\n".join(T) + "\n", encoding="utf-8")
    print("\n".join(T))


if __name__ == "__main__":
    analyse(*load())
