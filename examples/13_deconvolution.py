"""Worked example 13: deconvolution of cortex spots, scored on mixtures whose make-up is known.

Reference: single-nucleus RNA-seq of human dorsolateral prefrontal cortex, Nagy et al. 2020
(Nature Neuroscience, doi 10.1038/s41593-020-0621-y), GEO GSE144136.
Spots: Visium section 151673 of Maynard et al. 2021 (doi 10.1038/s41593-020-00787-0), the same
brain region from a different study. Files go to data/snrna/ and data/dlpfc/ and stay on this machine.

Three steps, in this order:
    python examples/13_deconvolution.py prepare     (spatial-py: reference, test mixtures, inputs for R)
    Rscript examples/13_deconvolution_rctd.R        (spatial-r: RCTD, a published method)
    python examples/13_deconvolution.py report      (spatial-py: NNLS, scores, figures, deconv.md)

Settings were fixed before looking at the scores.
"""
import gzip
import sys
import urllib.request
from importlib.metadata import version
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import scanpy as sc
from scipy import io, sparse
from scipy.optimize import nnls

ROOT = Path(__file__).resolve().parent.parent
REF, DLPFC, OUT = ROOT / "data" / "snrna", ROOT / "data" / "dlpfc", ROOT / "examples" / "output"
WORK = REF / "work"
GEO = "https://ftp.ncbi.nlm.nih.gov/geo/series/GSE144nnn/GSE144136/suppl/"
FILES = ["GSE144136_CellNames.csv.gz", "GSE144136_GeneNames.csv.gz", "GSE144136_GeneBarcodeMatrix_Annotated.mtx.gz"]
LAYERS = ["L1", "L2", "L3", "L4", "L5", "L6", "WM"]
# the authors' cluster names grouped into nine broad types; "Mix" clusters are left out
TYPES = {
    "Excitatory L2-4": ["Ex_10_L2_4"],
    "Excitatory L4-6": ["Ex_3_L4_5", "Ex_6_L4_6", "Ex_7_L4_6"],
    "Excitatory L5-6": ["Ex_1_L5_6", "Ex_2_L5", "Ex_4_L_6", "Ex_5_L5", "Ex_8_L5_6", "Ex_9_L5_6"],
    "Inhibitory": ["Inhib_1", "Inhib_2_VIP", "Inhib_3_SST", "Inhib_4_SST", "Inhib_5", "Inhib_6_SST",
                   "Inhib_7_PVALB", "Inhib_8_PVALB"],
    "Astrocyte": ["Astros_1", "Astros_2", "Astros_3"],
    "Oligodendrocyte": ["Oligos_1", "Oligos_2", "Oligos_3"],
    "OPC": ["OPCs_1", "OPCs_2"],
    "Microglia": ["Micro/Macro"],
    "Endothelial": ["Endo"],
}
NAMES = list(TYPES)
N_REF_DONORS, N_REF_PER_TYPE, N_SPOTS, N_MARKERS, DROPPED = 22, 1000, 1000, 100, "Oligodendrocyte"


def fetch(url, path):
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(url, path)
    return path


def read_columns(path, keep):
    """Read only the wanted nuclei (columns) of the large gene x nucleus Matrix Market file."""
    with gzip.open(path, "rt") as f:
        f.readline()
        n_genes, n_cells, _ = map(int, f.readline().split())
    new = np.full(n_cells, -1, np.int64)
    new[keep] = np.arange(len(keep))
    rows, cols, vals = [], [], []
    for chunk in pd.read_csv(path, sep=" ", skiprows=2, header=None, names=["g", "c", "v"],
                             dtype=np.int32, chunksize=5_000_000):
        c = new[chunk["c"].to_numpy() - 1]
        m = c >= 0
        rows.append(chunk["g"].to_numpy()[m] - 1)
        cols.append(c[m])
        vals.append(chunk["v"].to_numpy()[m])
    return sparse.csc_matrix((np.concatenate(vals), (np.concatenate(rows), np.concatenate(cols))),
                             shape=(n_genes, len(keep)))


def simulate(counts, types, depths, rng):
    """Pool held-out nuclei into spots; return spot counts, share of cells, share of RNA."""
    by_type = [np.flatnonzero(types == i) for i in range(len(NAMES))]
    spots, cells, rna, n_cells = [], [], [], []
    for _ in range(N_SPOTS):
        n = rng.integers(3, 11)
        present = rng.choice(len(NAMES), size=rng.integers(1, 5), replace=False)
        kinds = rng.choice(present, size=n)
        picked = np.array([rng.choice(by_type[k]) for k in kinds])
        sub = counts[:, picked]
        total = np.asarray(sub.sum(0)).ravel()
        pooled = np.asarray(sub.sum(1)).ravel().astype(np.int64)
        target = rng.choice(depths)
        if target < pooled.sum():                      # thin to a depth seen in the real section
            pooled = rng.binomial(pooled, target / pooled.sum())
        spots.append(pooled)
        cells.append(np.bincount(kinds, minlength=len(NAMES)) / n)
        rna.append(np.bincount(kinds, weights=total, minlength=len(NAMES)) / total.sum())
        n_cells.append(n)
    return np.array(spots).T, np.array(cells), np.array(rna)


def save_counts(name, dense_or_sparse):
    io.mmwrite(str(WORK / f"{name}.mtx"), sparse.coo_matrix(dense_or_sparse), field="integer")


def prepare():
    WORK.mkdir(parents=True, exist_ok=True)
    for f in FILES:
        fetch(GEO + f, REF / f)
    rng = np.random.default_rng(0)
    cell_names = pd.read_csv(REF / FILES[0])["x"]
    cluster = cell_names.str.split(".", n=1).str[0]
    donor = cell_names.str.split(".", n=1).str[1].str.split("_").str[0].astype(int)
    lookup = {c: i for i, t in enumerate(NAMES) for c in TYPES[t]}
    label = cluster.map(lookup)
    donors = rng.permutation(np.sort(donor.unique()))
    ref_donors, test_donors = donors[:N_REF_DONORS], donors[N_REF_DONORS:]

    def sample(donor_set, per_type):
        idx = []
        for i in range(len(NAMES)):
            pool = np.flatnonzero((label == i) & donor.isin(donor_set))
            idx.append(rng.choice(pool, min(per_type, len(pool)), replace=False))
        return np.sort(np.concatenate(idx))

    ref_idx, test_idx = sample(ref_donors, N_REF_PER_TYPE), sample(test_donors, 2000)
    keep = np.concatenate([ref_idx, test_idx])
    counts = read_columns(REF / FILES[2], keep)

    visium = sc.read_10x_h5(fetch("https://spatial-dlpfc.s3.us-east-2.amazonaws.com/h5/151673_filtered_feature_bc_matrix.h5",
                                  DLPFC / "151673_filtered_feature_bc_matrix.h5"))
    visium.var_names_make_unique()
    genes = pd.read_csv(REF / FILES[1])["x"]
    shared = [g for g in pd.unique(genes) if g in set(visium.var_names) and not g.startswith("MT-")]
    first = pd.Series(np.arange(len(genes)), index=genes).groupby(level=0).first()
    counts = counts.tocsr()[first.loc[shared].to_numpy()].tocsc()
    real = visium[:, shared].X.T.tocsc().astype(np.int64)

    n_ref = len(ref_idx)
    ref, test = counts[:, :n_ref], counts[:, n_ref:]
    depths = np.asarray(real.sum(0)).ravel()
    sim, truth_cells, truth_rna = simulate(test, label.to_numpy()[test_idx].astype(int), depths, rng)
    # same mixtures, but every gene is captured more or less efficiently than in the reference (invented distortion)
    factor = np.exp(rng.normal(0, 1, len(shared)))
    shifted = sim * factor[:, None]
    shifted = rng.poisson(shifted * (sim.sum(0) / np.maximum(shifted.sum(0), 1))[None, :])

    save_counts("ref", ref)
    save_counts("sim", sim)
    save_counts("shifted", shifted)
    save_counts("real", real)
    pd.Series(shared).to_csv(WORK / "genes.txt", index=False, header=False)
    pd.Series(visium.obs_names).to_csv(WORK / "barcodes.txt", index=False, header=False)
    pd.DataFrame({"type": np.array(NAMES)[label.to_numpy()[ref_idx].astype(int)]}).to_csv(WORK / "ref_labels.csv", index=False)
    nuclei_total = np.asarray(counts.sum(0)).ravel()
    per_type = pd.Series(nuclei_total).groupby(np.array(NAMES)[label.to_numpy()[keep].astype(int)]).median()
    np.savez_compressed(WORK / "truth.npz", truth_cells=truth_cells, truth_rna=truth_rna,
                        barcodes=np.array(visium.obs_names, dtype=str), median_umi=per_type.reindex(NAMES).to_numpy(),
                        info=np.array([len(donors), len(ref_donors), len(test_donors), n_ref, len(test_idx), len(shared)]))
    print("donors", len(donors), "reference nuclei", n_ref, "held-out", len(test_idx), "genes", len(shared))
    print(per_type)


# ------------------------------------------------------------------ NNLS and scoring

def load(name):
    return io.mmread(str(WORK / f"{name}.mtx")).tocsc().astype(float)


def per_total(m):
    total = np.asarray(m.sum(0)).ravel()
    return m @ sparse.diags(1 / np.maximum(total, 1))


def run_nnls(spots, profiles, kept):
    y = per_total(spots).toarray()
    out = np.zeros((y.shape[1], len(NAMES)))
    for s in range(y.shape[1]):
        w, _ = nnls(profiles[:, kept], y[:, s], maxiter=1000)
        out[s, kept] = w / w.sum() if w.sum() > 0 else 0
    return out


def markers(profiles, kept):
    chosen = set()
    for i in kept:
        others = profiles[:, [j for j in kept if j != i]].mean(1)
        score = np.log2((profiles[:, i] + 1e-5) / (others + 1e-5))
        score[profiles[:, i] < 5e-5] = -np.inf
        chosen.update(np.argsort(score)[::-1][:N_MARKERS])
    return np.sort(list(chosen))


def rctd(name):
    w = pd.read_csv(WORK / f"rctd_{name}.csv", index_col=0)
    w = w.reindex(columns=NAMES).fillna(0)
    return w


def wrong_share(est, truth):
    """Share of a spot assigned to the wrong type (half the sum of absolute differences), mean over spots."""
    return float((np.abs(est - truth).sum(1) / 2).mean())


def report():
    t = np.load(WORK / "truth.npz")
    n_donors, n_ref_d, n_test_d, n_ref, n_test, n_genes = t["info"]
    truth_cells, truth_rna = t["truth_cells"], t["truth_rna"]
    ref = per_total(load("ref")).tocsr()
    labels = pd.read_csv(WORK / "ref_labels.csv")["type"].to_numpy()
    profiles = np.column_stack([np.asarray(ref[:, labels == n].mean(1)).ravel() for n in NAMES])
    everyone = list(range(len(NAMES)))
    without = [i for i in everyone if NAMES[i] != DROPPED]
    g_all, g_without = markers(profiles, everyone), markers(profiles, without)

    est = {}
    for name in ["sim", "shifted", "real"]:
        est["NNLS", name] = run_nnls(load(name).tocsr()[g_all], profiles[g_all], everyone)
    for name in ["sim", "real"]:
        est["NNLS", name + "_dropped"] = run_nnls(load(name).tocsr()[g_without], profiles[g_without], without)
    for name in ["sim", "shifted", "real", "sim_dropped", "real_dropped"]:
        w = rctd(name)
        est["RCTD", name] = w
    barcodes = t["barcodes"]
    for name in ["sim", "shifted", "sim_dropped"]:
        w = est["RCTD", name]
        assert len(w) == N_SPOTS, (name, len(w))
        est["RCTD", name] = w.loc[[f"s{i}" for i in range(N_SPOTS)]].to_numpy()

    # ---------- scores on known mixtures ----------
    methods = ["NNLS", "RCTD"]
    guess = np.tile(truth_rna.mean(0), (N_SPOTS, 1))
    rows = []
    for m in methods:
        e = est[m, "sim"]
        r = [np.corrcoef(e[:, i], truth_rna[:, i])[0, 1] for i in everyone]
        false = ((e > 0.05) & (truth_cells == 0)).sum() / (e > 0.05).sum()
        rows.append((m, wrong_share(e, truth_rna), wrong_share(e, truth_cells),
                     wrong_share(est[m, "shifted"], truth_rna), np.mean(r), min(r), NAMES[int(np.argmin(r))], false))
    rows_guess = (wrong_share(guess, truth_rna), wrong_share(np.tile(truth_cells.mean(0), (N_SPOTS, 1)), truth_cells))
    cell_total, rna_total = truth_cells.mean(0), truth_rna.mean(0)

    # ---------- a type missing from the reference ----------
    d = NAMES.index(DROPPED)
    mostly = truth_rna[:, d] >= 0.5
    missing = {}
    for m in methods:
        gain = est[m, "sim_dropped"][mostly].mean(0) - est[m, "sim"][mostly].mean(0)
        gain[d] = 0
        order = np.argsort(gain)[::-1][:3]
        missing[m] = [(NAMES[i], gain[i]) for i in order]

    # ---------- the real section ----------
    layer_map = pd.read_csv(fetch("https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X/barcode_level_layer_map.tsv",
                                  DLPFC / "barcode_level_layer_map.tsv"), sep="\t", header=None,
                            names=["barcode", "sample", "layer"], dtype={"sample": str})
    layer = layer_map[layer_map["sample"] == "151673"].set_index("barcode")["layer"].reindex(barcodes)
    real = {m: pd.DataFrame(est[m, "real"] if m == "NNLS" else est[m, "real"].reindex(barcodes).to_numpy(),
                            index=barcodes, columns=NAMES) for m in methods}
    scored = real["RCTD"].notna().all(axis=1).to_numpy()
    by_layer = {m: real[m][scored].groupby(layer[scored].to_numpy()).mean().reindex(LAYERS) for m in methods}
    a, b = real["NNLS"][scored].to_numpy(), real["RCTD"][scored].to_numpy()
    agree = wrong_share(a, b)
    agree_r = {NAMES[i]: np.corrcoef(a[:, i], b[:, i])[0, 1] for i in everyone}
    real_dropped_wm = {}
    wm = (layer == "WM").to_numpy() & scored
    for m in methods:
        e = est[m, "real_dropped"]
        e = pd.DataFrame(e, index=barcodes, columns=NAMES) if m == "NNLS" else e.reindex(barcodes)
        full, less = real[m][wm].mean(), e[wm].mean()
        gain = (less - full).drop(DROPPED).sort_values(ascending=False)[:3]
        real_dropped_wm[m] = (full[DROPPED], list(gain.items()))

    # ---------- figures ----------
    pos = pd.read_csv(DLPFC / "tissue_positions_list.txt", header=None,
                      names=["barcode", "in_tissue", "row", "col", "y", "x"]).set_index("barcode").loc[barcodes]
    show = ["Excitatory L2-4", "Excitatory L5-6", "Astrocyte", "Oligodendrocyte"]
    fig, axes = plt.subplots(2, 5, figsize=(14, 6), dpi=130)
    codes = pd.Categorical(layer, categories=LAYERS).codes
    for row, m in enumerate(methods):
        ax = axes[row, 0]
        ax.scatter(pos.x, pos.y, c=np.where(codes < 0, np.nan, codes), s=2.5, cmap="viridis")
        ax.set_title("Hand-drawn layers" if row == 0 else "Hand-drawn layers (again)", fontsize=10)
        for ax, name in zip(axes[row, 1:], show):
            vmax = max(np.nanquantile(real[x][name], 0.99) for x in methods)
            pts = ax.scatter(pos.x, pos.y, c=real[m][name], s=2.5, cmap="magma", vmin=0, vmax=vmax)
            ax.set_title(f"{m}: {name}", fontsize=10)
            fig.colorbar(pts, ax=ax, shrink=0.7)
    for ax in axes.flat:
        ax.set_aspect("equal")
        ax.invert_yaxis()
        ax.axis("off")
    fig.tight_layout()
    fig.savefig(OUT / "deconv-maps.png", facecolor="white")
    plt.close(fig)

    fig, axes = plt.subplots(2, 3, figsize=(12, 7.5), dpi=130)
    for row, m in enumerate(methods):
        for col, (e, truth, title) in enumerate([
                (est[m, "sim"], truth_rna, "known mixtures, against share of RNA"),
                (est[m, "sim"], truth_cells, "known mixtures, against share of cells"),
                (est[m, "shifted"], truth_rna, "gene capture distorted, share of RNA")]):
            ax = axes[row, col]
            ax.scatter(truth.ravel(), e.ravel(), s=2, alpha=0.15, color="#245a8d")
            ax.plot([0, 1], [0, 1], color="black", lw=0.8)
            ax.set_title(f"{m}: {title}", fontsize=9)
            ax.set_xlabel("true share")
            ax.set_ylabel("estimated share")
    fig.tight_layout()
    fig.savefig(OUT / "deconv-accuracy.png", facecolor="white")
    plt.close(fig)

    # ---------- text ----------
    pct = lambda v: f"{100 * v:.0f}%"
    L = []
    L.append(f"**Run:** scanpy {version('scanpy')}, SciPy {version('scipy')} (NNLS); R with spacexr {(WORK / 'spacexr_version.txt').read_text().strip()} (RCTD, full mode). "
             f"Reference: {n_ref:,} nuclei from {n_ref_d} of the {n_donors} people (at most {N_REF_PER_TYPE:,} per type, nine types). "
             f"Test mixtures: {N_SPOTS:,} artificial spots of 3 to 10 nuclei from the other {n_test_d} people, one to four types each, "
             f"thinned to the depths seen in the real section. Genes shared with the section: {n_genes:,}.")
    L.append("")
    L.append("**1. Known mixtures.** \"Wrong\" is the share of a spot given to the wrong type, averaged over spots; 0% would be perfect.")
    L.append("")
    L.append("| Method | Wrong, against share of RNA | Wrong, against share of cells | Wrong after distorting gene capture (RNA) | Correlation per type, mean (lowest) |")
    L.append("|---|---|---|---|---|")
    for m, w1, w2, w3, r, rmin, rname, _ in rows:
        L.append(f"| {m} | {pct(w1)} | {pct(w2)} | {pct(w3)} | {r:.2f} ({rmin:.2f}, {rname}) |")
    L.append(f"| Same average mix for every spot | {pct(rows_guess[0])} | {pct(rows_guess[1])} | | |")
    L.append("")
    L.append("Of all estimates above 5% of a spot, the share for a type that was not in the spot at all: "
             + ", ".join(f"{m} {pct(row[-1])}" for m, row in zip(methods, rows)) + ".")
    L.append("")
    L.append("**2. RNA is not cells.** Median UMI counts per nucleus differ by type, so a type's share of the RNA differs from its share of the nuclei. Over all artificial spots:")
    L.append("")
    L.append("| Type | Median UMIs per nucleus | Share of nuclei | Share of RNA |")
    L.append("|---|---|---|---|")
    for i, n in enumerate(NAMES):
        L.append(f"| {n} | {t['median_umi'][i]:,.0f} | {100 * cell_total[i]:.1f}% | {100 * np.average(truth_rna[:, i]):.1f}% |")
    L.append("")
    L.append(f"**3. A type missing from the reference.** {DROPPED}s were removed from the reference. In the {int(mostly.sum())} artificial spots where they supplied at least half the RNA, their share went mainly to:")
    L.append("")
    for m in methods:
        L.append(f"- {m}: " + ", ".join(f"{n} (+{100 * g:.0f} points)" for n, g in missing[m]))
    L.append("")
    L.append(f"**4. The real section** ({scored.sum():,} spots scored by both). Mean estimated share by hand-drawn layer (NNLS / RCTD):")
    L.append("")
    L.append("| Type | " + " | ".join(LAYERS) + " |")
    L.append("|---" * (len(LAYERS) + 1) + "|")
    for n in NAMES:
        L.append(f"| {n} | " + " | ".join(f"{100 * by_layer['NNLS'].loc[l, n]:.0f} / {100 * by_layer['RCTD'].loc[l, n]:.0f}" for l in LAYERS) + " |")
    L.append("")
    L.append(f"There is no truth for these spots. The two methods placed {pct(agree)} of the average spot differently from each other. "
             f"Spot by spot, their estimates correlate from {min(agree_r.values()):.2f} ({min(agree_r, key=agree_r.get)}) to {max(agree_r.values()):.2f} ({max(agree_r, key=agree_r.get)}).")
    L.append("")
    L.append(f"With {DROPPED.lower()}s removed from the reference, white-matter spots changed as follows:")
    L.append("")
    for m in methods:
        full, gain = real_dropped_wm[m]
        L.append(f"- {m}: {pct(full)} had been oligodendrocyte; most went to " + ", ".join(f"{n} (+{100 * g:.0f} points)" for n, g in gain))
    L.append("")
    L.append("![Four cell types mapped by two methods beside the hand-drawn layers](assets/img/deconv-maps.png)")
    L.append("")
    L.append("![Estimated against true shares in artificial spots, for two methods](assets/img/deconv-accuracy.png)")
    (OUT / "deconv.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print("\n".join(L))
    print({k: round(v, 2) for k, v in agree_r.items()})


if __name__ == "__main__":
    {"prepare": prepare, "report": report}[sys.argv[1]]()
