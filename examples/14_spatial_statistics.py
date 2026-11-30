"""Worked example 14: spatially variable genes with Moran's I, on one cortex section.

Data: sample 151673, human dorsolateral prefrontal cortex (Maynard et al. 2021, Nature
Neuroscience, doi 10.1038/s41593-020-00787-0). Files are downloaded to data/dlpfc/ if missing
and stay on this machine. The statistics are written out here with NumPy and SciPy so that every
step can be read and changed.

Needs: scanpy, scipy, matplotlib.   Run:  python examples/14_spatial_statistics.py
It writes spatial.md (shown in chapter 35), two figures, and two small files in data/dlpfc/ that
14_spatial_statistics_check.R reads to repeat part of the calculation with the R package spdep.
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
from scipy import sparse, stats
from scipy.spatial import cKDTree
from scipy.spatial.distance import cdist

ROOT = Path(__file__).resolve().parent.parent
DATA, OUT = ROOT / "data" / "dlpfc", ROOT / "examples" / "output"
SAMPLE = "151673"
MIN_FRACTION = 0.10     # keep genes detected in at least this share of spots
RINGS = 1               # neighbours: 1 = the six touching spots, 2 = eighteen, and so on
OTHER_RINGS = (2, 4)    # neighbourhoods to compare with
N_PERM = 999            # shuffles for the permutation test of a few genes
FDR = 0.05
N_TOP = 10
N_SIM = 1000            # pairs of unrelated made-up patterns
SMOOTH = 3.0            # width of the smoothing of those patterns, in spot spacings


def fetch(url, path):
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(url, path)
    return path


def load():
    a = sc.read_10x_h5(fetch(f"https://spatial-dlpfc.s3.us-east-2.amazonaws.com/h5/{SAMPLE}_filtered_feature_bc_matrix.h5",
                             DATA / f"{SAMPLE}_filtered_feature_bc_matrix.h5"))
    a.var_names_make_unique()
    # the position file kept in data/dlpfc/ without a sample number in its name is the one for 151673
    name = "tissue_positions_list.txt" if SAMPLE == "151673" else f"tissue_positions_list_{SAMPLE}.txt"
    pos = pd.read_csv(fetch(f"https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X/{SAMPLE}/tissue_positions_list.txt",
                            DATA / name), header=None,
                      names=["barcode", "in_tissue", "row", "col", "y", "x"]).set_index("barcode")
    layers = pd.read_csv(fetch("https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X/barcode_level_layer_map.tsv",
                               DATA / "barcode_level_layer_map.tsv"), sep="\t", header=None,
                         names=["barcode", "sample", "layer"], dtype={"sample": str})
    layer = layers[layers["sample"] == SAMPLE].set_index("barcode")["layer"].reindex(a.obs_names)
    a = a[layer.notna().to_numpy()].copy()          # keep spots that have a hand-drawn layer
    layer = layer.dropna().to_numpy()
    total = np.asarray(a.X.sum(1)).ravel()
    keep = (np.asarray((a.X > 0).mean(0)).ravel() >= MIN_FRACTION) & ~a.var_names.str.startswith("MT-")
    sc.pp.normalize_total(a, target_sum=1e4)
    sc.pp.log1p(a)
    X = a.X[:, keep].toarray().astype(np.float64)
    return (X, np.array(a.var_names[keep]), pos.loc[a.obs_names, ["x", "y"]].to_numpy(float), layer, total,
            np.array(a.obs_names))


def spacing(xy):
    """Typical distance between neighbouring spots."""
    return float(np.median(cKDTree(xy).query(xy, k=2)[0][:, 1]))


def weights(xy, rings):
    """Neighbours within `rings` spot spacings; each row adds to 1. Returns the matrix and the radius."""
    radius = (rings + 0.05) * spacing(xy)
    pairs = cKDTree(xy).query_pairs(radius, output_type="ndarray")
    i = np.concatenate([pairs[:, 0], pairs[:, 1]])
    j = np.concatenate([pairs[:, 1], pairs[:, 0]])
    W = sparse.csr_matrix((np.ones(len(i)), (i, j)), shape=(len(xy), len(xy)))
    n_near = np.asarray(W.sum(1)).ravel()
    return sparse.diags(1 / np.maximum(n_near, 1)) @ W, radius


def centred(X):
    Z = X - X.mean(0)
    return Z, np.maximum((Z ** 2).sum(0), 1e-12)


def moran(W, X):
    Z, ss = centred(X)
    return len(Z) / W.sum() * (Z * (W @ Z)).sum(0) / ss


def geary(W, X):
    Z, ss = centred(X)
    both = np.asarray(W.sum(1)).ravel() + np.asarray(W.sum(0)).ravel()
    total = (both[:, None] * Z ** 2).sum(0) - 2 * (Z * (W @ Z)).sum(0)   # sum of w_ij (x_i - x_j)^2
    return (len(Z) - 1) / (2 * W.sum()) * total / ss


def analytic_p(W, I):
    """One-sided p-value for Moran's I under the usual normality assumption."""
    n, S0 = W.shape[0], W.sum()
    S1 = 0.5 * ((W + W.T).power(2)).sum()
    S2 = ((np.asarray(W.sum(1)).ravel() + np.asarray(W.sum(0)).ravel()) ** 2).sum()
    expected = -1 / (n - 1)
    variance = (n * n * S1 - n * S2 + 3 * S0 * S0) / ((n * n - 1) * S0 * S0) - expected ** 2
    return stats.norm.sf((I - expected) / np.sqrt(variance))


def permutation_p(W, x, n_perm, rng):
    observed = moran(W, x[:, None])[0]
    shuffled = np.column_stack([rng.permutation(x) for _ in range(n_perm)])
    return observed, (1 + (moran(W, shuffled) >= observed).sum()) / (n_perm + 1), shuffled.shape[1]


def significant(p, fdr):
    """Number of genes passing Benjamini-Hochberg at the given false discovery rate."""
    ordered = np.sort(p)
    below = np.flatnonzero(ordered <= fdr * np.arange(1, len(p) + 1) / len(p))
    return int(below[-1] + 1) if len(below) else 0


def local_moran(W, x):
    z = x - x.mean()
    return z * (W @ z) / (z ** 2).mean()


def unrelated_patterns(xy, rng):
    """Share of 'significant' correlations between patterns made independently of each other."""
    n = len(xy)
    d = spacing(xy)
    kernel = np.exp(-0.5 * (cdist(xy, xy).astype(np.float32) / np.float32(SMOOTH * d)) ** 2)
    out = {}
    for label, smooth in (("independent noise in every spot", False), ("smooth patterns", True)):
        pair = []
        for _ in range(2):
            field = rng.standard_normal((n, N_SIM)).astype(np.float32)
            if smooth:
                field = kernel @ field
            field -= field.mean(0)
            field /= np.linalg.norm(field, axis=0)
            pair.append(field)
        r = (pair[0] * pair[1]).sum(0).astype(float)
        t = r * np.sqrt((n - 2) / np.maximum(1 - r ** 2, 1e-12))
        p = 2 * stats.t.sf(np.abs(t), n - 2)
        out[label] = (float((p < 0.05).mean()), float((p < 1e-6).mean()), float(np.abs(r).max()), r, pair[0][:, 0], pair[1][:, 0])
    return out


def scatter(ax, xy, values, title, cmap="magma", **kw):
    points = ax.scatter(xy[:, 0], xy[:, 1], c=values, s=3, cmap=cmap, **kw)
    ax.set_title(title, fontsize=10)
    ax.set_aspect("equal")
    ax.invert_yaxis()
    ax.axis("off")
    return points


def analyse(X, genes, xy, layer, total, barcodes, out=OUT, exchange=DATA):
    out, exchange = Path(out), Path(exchange)
    out.mkdir(parents=True, exist_ok=True)
    exchange.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(0)
    n, g = X.shape
    W, radius = weights(xy, RINGS)
    neighbours = float(np.median(np.diff(W.indptr)))

    I = moran(W, X)
    C = geary(W, X)
    order = np.argsort(I)[::-1]
    p = analytic_p(W, I)

    # layer means removed: what is left is variation inside layers
    inside = X.copy()
    for name in np.unique(layer):
        inside[layer == name] -= X[layer == name].mean(0)
    I_inside = moran(W, inside)

    # a control in which spot positions mean nothing
    shuffle = rng.permutation(n)
    p_shuffled = analytic_p(W, moran(W, X[shuffle]))

    middle = order[len(order) // 2]
    perm_rows = [(genes[k], *permutation_p(W, X[:, k], N_PERM, rng)[:2], p[k]) for k in (order[0], order[N_TOP - 1], middle, order[-1])]

    sizes = []
    top50 = set(order[:50])
    for rings in (RINGS,) + tuple(OTHER_RINGS):
        Wr, _ = weights(xy, rings)
        Ir = moran(Wr, X)
        sizes.append((rings, float(np.median(np.diff(Wr.indptr))), float(np.median(Ir)), float(Ir.max()),
                      len(top50 & set(np.argsort(Ir)[::-1][:50]))))

    log_total = np.log(total)
    I_total = moran(W, log_total[:, None])[0]
    fields = unrelated_patterns(xy, rng)

    # ---------- figures ----------
    top = order[0]
    local = local_moran(W, X[:, top])
    fig, axes = plt.subplots(1, 4, figsize=(14, 3.8), dpi=130)
    codes = pd.Categorical(layer).codes
    scatter(axes[0], xy, codes, "Hand-drawn layers", cmap="viridis")
    fig.colorbar(scatter(axes[1], xy, X[:, top], f"{genes[top]} (I = {I[top]:.2f})"), ax=axes[1], shrink=0.7)
    limit = float(np.quantile(np.abs(local), 0.98))
    fig.colorbar(scatter(axes[2], xy, local, f"Local Moran's I of {genes[top]}", cmap="coolwarm", vmin=-limit, vmax=limit),
                 ax=axes[2], shrink=0.7)
    fig.colorbar(scatter(axes[3], xy, X[:, middle], f"{genes[middle]} (I = {I[middle]:.2f}, middle of the list)"), ax=axes[3], shrink=0.7)
    fig.tight_layout()
    fig.savefig(out / "spatial-genes.png", facecolor="white")
    plt.close(fig)

    smooth = fields["smooth patterns"]
    fig, axes = plt.subplots(1, 3, figsize=(12, 3.8), dpi=130)
    scatter(axes[0], xy, smooth[4], "Made-up pattern A", cmap="viridis")
    scatter(axes[1], xy, smooth[5], "Made-up pattern B, made separately", cmap="viridis")
    bins = np.linspace(-1, 1, 61)
    axes[2].hist(smooth[3], bins=bins, color="#245a8d", label="smooth patterns")
    axes[2].hist(fields["independent noise in every spot"][3], bins=bins, histtype="step", color="black", label="noise in every spot")
    axes[2].set_xlabel("correlation between two unrelated patterns")
    axes[2].set_ylabel("pairs")
    axes[2].set_title("Smoothness alone spreads correlations", fontsize=10)
    axes[2].legend(fontsize=8)
    fig.tight_layout()
    fig.savefig(out / "spatial-fields.png", facecolor="white")
    plt.close(fig)

    # ---------- files for the R check ----------
    chosen = list(order[:5]) + [middle]
    table = pd.DataFrame({"barcode": barcodes, "x": xy[:, 0], "y": xy[:, 1]})
    for k in chosen:
        table[genes[k]] = X[:, k]
    table.to_csv(exchange / "moran_values.csv", index=False)
    pd.DataFrame({"gene": genes[chosen], "I": I[chosen], "C": C[chosen], "radius": radius}).to_csv(exchange / "moran_python.csv", index=False)

    # ---------- text ----------
    L = []
    L.append(f"**Run:** scanpy {version('scanpy')}, SciPy {version('scipy')}. Section {SAMPLE}: {n:,} spots with a hand-drawn layer and "
             f"{g:,} genes detected in at least {MIN_FRACTION:.0%} of them (mitochondrial genes left out). Values are log of counts scaled "
             f"to 10,000 per spot. Neighbours: spots within {RINGS} ring{'s' if RINGS > 1 else ''} (median {neighbours:.0f}), equal weights.")
    L.append("")
    L.append(f"**1. The {N_TOP} genes with the highest Moran's I.** Geary's C works the other way round: 1 means no pattern and smaller values mean neighbours are alike.")
    L.append("")
    L.append("| Gene | Moran's I | Geary's C | Spots with the gene | Moran's I after removing layer means |")
    L.append("|---|---|---|---|---|")
    for k in order[:N_TOP]:
        L.append(f"| {genes[k]} | {I[k]:.2f} | {C[k]:.2f} | {(X[:, k] > 0).mean():.0%} | {I_inside[k]:.2f} |")
    L.append("")
    L.append(f"Median over all {g:,} genes: {np.median(I):.3f}, and {np.median(I_inside):.3f} after removing layer means. "
             f"The logarithm of total UMIs per spot, which is not a gene, has I = {I_total:.2f}.")
    L.append("")
    L.append(f"**2. How many genes are \"significant\"?** At a false discovery rate of {FDR:.0%}:")
    L.append("")
    L.append("| Data | Genes passing |")
    L.append("|---|---|")
    L.append(f"| As measured | {significant(p, FDR):,} of {g:,} |")
    L.append(f"| After removing layer means | {significant(analytic_p(W, I_inside), FDR):,} of {g:,} |")
    L.append(f"| Spot positions shuffled (nothing to find) | {significant(p_shuffled, FDR):,} of {g:,}; "
             f"{(p_shuffled < 0.05).mean():.1%} have an uncorrected p below 0.05 |")
    L.append("")
    L.append(f"Permutation test with {N_PERM:,} shuffles, beside the formula's p-value, for the first, the {N_TOP}th, the middle and the last gene by I:")
    L.append("")
    L.append("| Gene | Moran's I | Permutation p | Formula p |")
    L.append("|---|---|---|---|")
    for name, value, pp, pa in perm_rows:
        L.append(f"| {name} | {value:.3f} | {pp:.3f} | {pa:.2g} |")
    L.append("")
    L.append("**3. The neighbourhood is a choice.**")
    L.append("")
    L.append("| Rings | Median neighbours | Median I | Highest I | Of the first 50 genes, also in the first 50 above |")
    L.append("|---|---|---|---|---|")
    for rings, near, med, high, shared in sizes:
        L.append(f"| {rings} | {near:.0f} | {med:.3f} | {high:.2f} | {shared} |")
    L.append("")
    L.append(f"**4. Two patterns that have nothing to do with each other.** {N_SIM:,} pairs of made-up maps were drawn on the same spot "
             "positions, each member separately, and correlated with an ordinary Pearson test. {{tag:teach}}")
    L.append("")
    L.append("| Maps | Pairs with p below 0.05 | Pairs with p below 0.000001 | Largest correlation, either sign |")
    L.append("|---|---|---|---|")
    for label, v in fields.items():
        L.append(f"| {label.capitalize()} | {v[0]:.0%} | {v[1]:.0%} | {v[2]:.2f} |")
    L.append("")
    L.append('<figure><img src="assets/img/spatial-genes.png" alt="Four maps of one cortex section: hand-drawn layers, the gene with the highest Moran\'s I, its local Moran values, and a gene from the middle of the list" loading="lazy"><figcaption>Local Moran\'s I shows where a gene\'s neighbours resemble each other, high with high or low with low.</figcaption></figure>')
    L.append("")
    L.append('<figure><img src="assets/img/spatial-fields.png" alt="Two smooth made-up maps and a histogram of correlations between many such pairs, compared with pairs of unsmoothed noise" loading="lazy"><figcaption>Pairs of maps made independently. The patterns are invented.</figcaption></figure>')
    (out / "spatial.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print("\n".join(L))


if __name__ == "__main__":
    analyse(*load())
