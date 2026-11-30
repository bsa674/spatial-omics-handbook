"""Worked example 19: comparing conditions, with the donor (not the cell) as the unit.

Part 1 (SIMULATED): two groups of donors; most genes do not differ, a few do. Cell-level testing is
compared with pseudobulk testing, where the truth is known.
Part 2 (SIMULATED): one cell type becomes more common. Testing raw proportions is compared with
testing centred log-ratios, to show that proportions are tied to each other.
Part 3 (REAL, optional): layer 4 against layer 5 in three people's cortex sections
(Maynard et al. 2021, doi:10.1038/s41593-020-00787-0). Uses data/dlpfc/ if the files are there
(see chapter 32); skipped otherwise. Nothing is downloaded.

Needs: numpy, scipy, pandas, matplotlib, scanpy (part 3 only).
Run:   python examples/19_comparing_conditions.py
It writes comparing.md (the text shown in chapter 55) and one figure to examples/output/.
"""
import argparse
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy import stats

ROOT = Path(__file__).resolve().parent.parent
parser = argparse.ArgumentParser()
parser.add_argument("--out", default=ROOT / "examples" / "output", type=Path)
parser.add_argument("--data", default=ROOT / "data" / "dlpfc", type=Path)
args = parser.parse_args()

# ---------------- settings ----------------
DONORS = 4            # donors in each group
CELLS = 300           # cells per donor
GENES = 1000          # genes measured
CHANGED = 50          # genes that really differ between the groups
FOLD = 2.0            # their true fold change
DONOR_SD = 0.3        # how much donors differ from each other (log scale)
ALPHA = 0.05          # false discovery rate threshold
DONOR_SWEEP = [3, 4, 6, 10]
TYPES = ["tumour", "T cell", "macrophage", "fibroblast", "endothelium"]
BASE = np.array([0.30, 0.15, 0.15, 0.25, 0.15])   # usual share of each type
BOOST = 2.0           # the first type becomes this many times more abundant in group B
SAMPLES = ["151507", "151669", "151673"]
LAYER_A, LAYER_B = "L4", "L5"
SEED = 0
rng = np.random.default_rng(SEED)


def bh(p):
    """Benjamini-Hochberg adjusted p-values."""
    p = np.nan_to_num(np.asarray(p, float), nan=1.0)
    return stats.false_discovery_control(p, method="bh")


def table(rows, header):
    lines = ["| " + " | ".join(header) + " |", "| " + " | ".join("---" for _ in header) + " |"]
    lines += ["| " + " | ".join(str(v) for v in r) + " |" for r in rows]
    return "\n".join(lines)


# ---------------- part 1: expression ----------------
def simulate(donors):
    """Counts for 2 x donors people. Returns counts (cells x genes), donor of each cell, group of each donor, truth."""
    mean = rng.lognormal(0.0, 1.0, GENES)
    truth = np.zeros(GENES, bool)
    truth[rng.choice(GENES, CHANGED, replace=False)] = True
    effect = np.where(truth, np.where(rng.random(GENES) < 0.5, FOLD, 1 / FOLD), 1.0)
    group = np.repeat([0, 1], donors)
    counts = []
    for g in group:
        level = mean * (effect if g == 1 else 1.0) * rng.lognormal(0.0, DONOR_SD, GENES)
        noise = rng.gamma(2.0, 0.5, (CELLS, GENES))          # cell-to-cell spread
        counts.append(rng.poisson(level * noise))
    return np.vstack(counts), np.repeat(np.arange(2 * donors), CELLS), group, truth


def log_cpm(counts, scale):
    return np.log1p(counts / counts.sum(axis=1, keepdims=True) * scale)


def per_cell(counts, donor, group):
    """The mistake: every cell counted as a replicate."""
    x = log_cpm(counts, 1e4)
    in_b = group[donor] == 1
    return stats.mannwhitneyu(x[~in_b], x[in_b], axis=0).pvalue


def pseudobulk(counts, donor, group):
    """Add up each donor's counts first, then compare donors."""
    summed = np.vstack([counts[donor == d].sum(axis=0) for d in range(len(group))])
    x = log_cpm(summed, 1e6)
    return stats.ttest_ind(x[group == 0], x[group == 1], axis=0, equal_var=False).pvalue


def score(p, truth):
    called = bh(p) < ALPHA
    true_hits, false_hits = int((called & truth).sum()), int((called & ~truth).sum())
    share = false_hits / max(called.sum(), 1)
    return int(called.sum()), true_hits, false_hits, f"{share:.0%}"


counts, donor, group, truth = simulate(DONORS)
part1 = [("every cell is a replicate", *score(per_cell(counts, donor, group), truth)),
         ("pseudobulk, one value per donor", *score(pseudobulk(counts, donor, group), truth))]

sweep = []
for n in DONOR_SWEEP:
    c, d, g, t = simulate(n)
    cell, bulk = score(per_cell(c, d, g), t), score(pseudobulk(c, d, g), t)
    sweep.append((n, f"{cell[1]} / {cell[2]}", f"{bulk[1]} / {bulk[2]}"))

# ---------------- part 2: abundance ----------------
boost = BASE.copy()
boost[0] *= BOOST
boost /= boost.sum()
shares = []
for p in (BASE, boost):
    for _ in range(DONORS * 2):                         # more donors here: five tests, small numbers
        own = rng.dirichlet(p * 80)                     # this donor's true mix
        shares.append(rng.multinomial(1000, own))
shares = np.array(shares, float)
group2 = np.repeat([0, 1], DONORS * 2)
prop = shares / shares.sum(axis=1, keepdims=True)
logs = np.log(shares + 0.5)
clr = logs - logs.mean(axis=1, keepdims=True)           # centred log-ratio
p_prop = bh(stats.ttest_ind(prop[group2 == 0], prop[group2 == 1], equal_var=False).pvalue)
p_clr = bh(stats.ttest_ind(clr[group2 == 0], clr[group2 == 1], equal_var=False).pvalue)
part2 = [(name, "yes" if i == 0 else "no", f"{prop[group2 == 0, i].mean():.1%}", f"{prop[group2 == 1, i].mean():.1%}",
          f"{p_prop[i]:.3g}", f"{p_clr[i]:.3g}") for i, name in enumerate(TYPES)]


# ---------------- part 3: real layers ----------------
def real_part():
    needed = [args.data / f"{s}_filtered_feature_bc_matrix.h5" for s in SAMPLES] + [args.data / "barcode_level_layer_map.tsv"]
    missing = [p.name for p in needed if not p.exists()]
    if missing:
        return f"Part 3 was skipped because these files are not in `data/dlpfc/`: {', '.join(missing)}."
    import scanpy as sc

    layers = pd.read_csv(needed[-1], sep="\t", header=None, names=["barcode", "sample", "layer"], dtype={"sample": str})
    bulk, spots, which, genes = [], [], [], None
    for s, path in zip(SAMPLES, needed):
        a = sc.read_10x_h5(path)
        a.var_names_make_unique()
        genes = a.var_names if genes is None else genes
        assert list(a.var_names) == list(genes), "sections list different genes"
        own = layers[layers["sample"] == s].set_index("barcode")["layer"].reindex(a.obs_names).to_numpy()
        for layer in (LAYER_A, LAYER_B):
            x = a.X[own == layer].toarray().astype(float)
            assert len(x), f"no {layer} spots in {s}"
            bulk.append(x.sum(axis=0))
            spots.append(x)
            which.append(layer)
    bulk, which = np.vstack(bulk), np.array(which)
    keep = bulk.sum(axis=0) >= 50                       # drop very rare genes
    x = log_cpm(bulk[:, keep], 1e6)
    paired = stats.ttest_rel(x[which == LAYER_B], x[which == LAYER_A], axis=0).pvalue
    ca = np.vstack([m[:, keep] for m, w in zip(spots, which) if w == LAYER_A])
    cb = np.vstack([m[:, keep] for m, w in zip(spots, which) if w == LAYER_B])
    na, nb = len(ca), len(cb)
    spot_p = np.concatenate([stats.mannwhitneyu(log_cpm_cols(ca, i), log_cpm_cols(cb, i), axis=0).pvalue
                             for i in range(0, ca.shape[1], 500)])
    diff = (x[which == LAYER_B] - x[which == LAYER_A]).mean(axis=0)
    names = np.asarray(genes)[keep]
    top = np.argsort(paired)[:10]
    q_paired, q_spot = bh(paired), bh(spot_p)
    out = [f"{keep.sum():,} genes; {na:,} spots in {LAYER_A} and {nb:,} in {LAYER_B}, from {len(SAMPLES)} people.", "",
           table([("spots as replicates (Mann-Whitney)", f"{(q_spot < ALPHA).sum():,}"),
                  ("one value per person and layer (paired t-test)", f"{(q_paired < ALPHA).sum():,}")],
                 ["Test", f"Genes with adjusted p below {ALPHA}"]), "",
           f"The ten smallest paired p-values (positive means higher in {LAYER_B}):", "",
           table([(names[i], f"{diff[i]:+.2f}", f"{paired[i]:.2g}", f"{q_paired[i]:.2g}") for i in top],
                 ["Gene", "Mean difference (log CPM)", "p", "Adjusted p"])]
    return "\n".join(out)


def log_cpm_cols(counts, start, width=500):
    """Log counts per 10,000 for a block of genes, using each spot's total over all kept genes."""
    return np.log1p(counts[:, start:start + width] / np.maximum(counts.sum(axis=1, keepdims=True), 1) * 1e4)


part3 = real_part()

# ---------------- figure and text ----------------
args.out.mkdir(parents=True, exist_ok=True)
fig, ax = plt.subplots(1, 2, figsize=(9, 3.4))
for a, (title, p) in zip(ax, (("cells as replicates", per_cell(counts, donor, group)),
                              ("pseudobulk", pseudobulk(counts, donor, group)))):
    a.hist(np.nan_to_num(p[~truth], nan=1.0), bins=20, range=(0, 1), color="#4878a8")
    a.set_title(f"{title}: genes that do NOT differ")
    a.set_xlabel("p-value")
ax[0].set_ylabel("genes")
fig.tight_layout()
fig.savefig(args.out / "comparing-pvalues.png", dpi=150)

text = f"""**Part 1, simulated expression.** {DONORS} donors per group, {CELLS} cells each, {GENES} genes of which {CHANGED} differ by {FOLD}-fold.

{table(part1, ["Analysis", "Genes called", "Truly changed", "False calls", "Share of calls that are false"])}

![Histograms of p-values for genes that do not differ, with cells as replicates and with pseudobulk](assets/img/comparing-pvalues.png)

Changing the number of donors per group (truly changed genes found / false calls):

{table(sweep, ["Donors per group", "Cells as replicates", "Pseudobulk"])}

**Part 2, simulated abundance.** {DONORS * 2} donors per group, 1,000 cells each. Only the first type was made more abundant.

{table(part2, ["Cell type", "Really changed", "Mean share, A", "Mean share, B", "Adjusted p, shares", "Adjusted p, log-ratios"])}

**Part 3, real sections: {LAYER_A} against {LAYER_B}.**

{part3}
"""
(args.out / "comparing.md").write_text(text, encoding="utf-8")
print(text)
print("wrote", args.out / "comparing.md")
