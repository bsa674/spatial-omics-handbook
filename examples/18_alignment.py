"""Worked example 18: aligning two sections, first with a known answer and then for real.

Data: sections 151673 and 151674 of Maynard et al. 2021 (Nature Neuroscience,
doi 10.1038/s41593-020-00787-0): serial sections from one person. Files are downloaded to
data/dlpfc/ if missing and stay on this machine. Layers are used only to score.

Only rigid alignment (turn and shift) is tried, with code written here:
  outline axes       - match centres and long axes of the two outlines
  closest points     - iterative closest point on the spot positions alone, from several start angles
  expression guided  - match each spot to the most similar spot in expression, then find the rigid
                       move that most matches agree on (random sampling), and refine

Needs: scanpy, scikit-learn, scipy.   Run:  python examples/18_alignment.py
It writes alignment.md and a figure to examples/output/.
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
from scipy.spatial import cKDTree
from sklearn.decomposition import PCA

ROOT = Path(__file__).resolve().parent.parent
DATA, OUT = ROOT / "data" / "dlpfc", ROOT / "examples" / "output"
FIXED, MOVING = "151673", "151674"
ANGLE = 137.0           # turn applied in the known-answer test, degrees
KEEP_FRACTION = 0.5     # share of counts kept in the made-up second copy
CROP = 0.2              # share of spots cut off one side of that copy
N_HVG, N_PCS = 2000, 20
N_TRIES = 4000          # random samples in the expression-guided fit
INLIER = 3.0            # a match "agrees" if it lands within this many spot spacings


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
    return {"counts": a.X[keep].toarray(), "genes": np.array(a.var_names), "xy": pos[["x", "y"]].to_numpy(float)[keep],
            "layer": layer.to_numpy()[keep]}


def embed(counts_a, counts_b):
    """Joint principal components of two spot-by-gene count tables with the same genes."""
    both = np.vstack([counts_a, counts_b]).astype(np.float32)
    both = np.log1p(both / np.maximum(both.sum(1, keepdims=True), 1) * 1e4)
    chosen = np.argsort(both.var(0))[::-1][:N_HVG]
    z = both[:, chosen]
    z = np.clip((z - z.mean(0)) / np.maximum(z.std(0), 1e-9), -10, 10)
    pcs = PCA(N_PCS, svd_solver="randomized", random_state=0).fit_transform(z)
    return pcs[:len(counts_a)], pcs[len(counts_a):]


def rigid_fit(source, target):
    """Turn and shift (no mirroring) that moves source points closest to target points."""
    s, t = source - source.mean(0), target - target.mean(0)
    u, _, vt = np.linalg.svd(s.T @ t)
    d = np.sign(np.linalg.det(u @ vt))
    R = (u @ np.diag([1, d]) @ vt).T
    return R, target.mean(0) - source.mean(0) @ R.T


def apply(move, xy):
    return xy @ move[0].T + move[1]


def rotation(degrees):
    a = np.deg2rad(degrees)
    return np.array([[np.cos(a), -np.sin(a)], [np.sin(a), np.cos(a)]])


def icp(moving, fixed, start, rounds=60):
    tree = cKDTree(fixed)
    move = start
    for _ in range(rounds):
        now = apply(move, moving)
        d, j = tree.query(now)
        keep = d <= np.quantile(d, 0.8)                      # ignore the worst fifth (unmatched edges)
        move = rigid_fit(moving[keep], fixed[j[keep]])
    d, _ = tree.query(apply(move, moving))
    return move, float(np.sort(d)[: int(0.8 * len(d))].mean())


def about_centres(angle, moving, fixed):
    R = rotation(angle)
    return R, fixed.mean(0) - moving.mean(0) @ R.T


def by_axes(moving, fixed):
    def axis(p):
        v = np.linalg.eigh(np.cov((p - p.mean(0)).T))[1][:, -1]
        return np.degrees(np.arctan2(v[1], v[0]))
    options = [about_centres(axis(fixed) - axis(moving) + flip, moving, fixed) for flip in (0, 180)]
    tree = cKDTree(fixed)
    return min(options, key=lambda m: tree.query(apply(m, moving))[0].mean())


def by_closest_points(moving, fixed):
    fits = [icp(moving, fixed, about_centres(angle, moving, fixed)) for angle in range(0, 360, 30)]
    return min(fits, key=lambda f: f[1])[0]


def by_expression(moving, fixed, pcs_moving, pcs_fixed, spacing, rng):
    unit = lambda m: m / np.maximum(np.linalg.norm(m, axis=1, keepdims=True), 1e-9)
    match = (unit(pcs_moving) @ unit(pcs_fixed).T).argmax(1)
    target = fixed[match]
    best, best_count = None, -1
    for _ in range(N_TRIES):
        pick = rng.choice(len(moving), 2, replace=False)
        length_m = np.linalg.norm(moving[pick[0]] - moving[pick[1]])
        length_t = np.linalg.norm(target[pick[0]] - target[pick[1]])
        if length_m < 10 * spacing or abs(length_m - length_t) > 2 * INLIER * spacing:
            continue                                         # a rigid move keeps distances
        move = rigid_fit(moving[pick], target[pick])
        count = int((np.linalg.norm(apply(move, moving) - target, axis=1) < INLIER * spacing).sum())
        if count > best_count:
            best, best_count = move, count
    if best is None:
        raise SystemExit("No agreeing matches found; raise INLIER or N_TRIES.")
    for _ in range(10):
        agree = np.linalg.norm(apply(best, moving) - target, axis=1) < INLIER * spacing
        best = rigid_fit(moving[agree], target[agree])
    return best


def methods(moving_xy, fixed_xy, pcs_moving, pcs_fixed, rng):
    spacing = float(np.median(cKDTree(fixed_xy).query(fixed_xy, k=2)[0][:, 1]))
    return spacing, {"Outline axes": by_axes(moving_xy, fixed_xy),
                     "Closest points": by_closest_points(moving_xy, fixed_xy),
                     "Expression guided": by_expression(moving_xy, fixed_xy, pcs_moving, pcs_fixed, spacing, rng)}


def same_layer(aligned, fixed_xy, layer_moving, layer_fixed, spacing):
    d, j = cKDTree(fixed_xy).query(aligned)
    overlap = d <= spacing
    return float(overlap.mean()), float((layer_moving[overlap] == layer_fixed[j[overlap]]).mean()) if overlap.any() else float("nan")


def analyse(fixed, moving, out=OUT):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(0)
    shared = np.intersect1d(fixed["genes"], moving["genes"])
    for d in (fixed, moving):
        order = {g: i for i, g in enumerate(d["genes"])}
        d["counts"] = d["counts"][:, [order[g] for g in shared]]
        d["genes"] = shared

    # ---------- 1. known answer: a thinned, cropped, turned copy of the fixed section ----------
    keep = fixed["xy"][:, 0] <= np.quantile(fixed["xy"][:, 0], 1 - CROP)
    copy_counts = rng.binomial(fixed["counts"][keep].astype(np.int64), KEEP_FRACTION)
    centre = fixed["xy"].mean(0)
    copy_xy = (fixed["xy"][keep] - centre) @ rotation(ANGLE).T + centre + np.array([0.25, -0.15]) * np.ptp(fixed["xy"], axis=0)
    pcs_copy, pcs_fixed = embed(copy_counts, fixed["counts"])
    spacing, found = methods(copy_xy, fixed["xy"], pcs_copy, pcs_fixed, rng)
    known = {name: float(np.median(np.linalg.norm(apply(move, copy_xy) - fixed["xy"][keep], axis=1)) / spacing)
             for name, move in found.items()}

    # ---------- 2. the real neighbouring section ----------
    pcs_moving, pcs_fixed = embed(moving["counts"], fixed["counts"])
    spacing, found = methods(moving["xy"], fixed["xy"], pcs_moving, pcs_fixed, rng)
    real = {name: same_layer(apply(move, moving["xy"]), fixed["xy"], moving["layer"], fixed["layer"], spacing)
            for name, move in found.items()}
    chance = float(sum((moving["layer"] == v).mean() * (fixed["layer"] == v).mean() for v in np.unique(fixed["layer"])))

    fig, axes = plt.subplots(1, 4, figsize=(14, 3.8), dpi=130)
    codes = {v: i for i, v in enumerate(sorted(set(fixed["layer"]) | set(moving["layer"])))}
    colour = lambda l: [codes[v] for v in l]
    views = [("Before", moving["xy"])] + [(name, apply(move, moving["xy"])) for name, move in found.items()]
    for ax, (title, xy) in zip(axes, views):
        ax.scatter(*fixed["xy"].T, c=colour(fixed["layer"]), s=6, cmap="viridis", alpha=0.35)
        ax.scatter(*xy.T, c=colour(moving["layer"]), s=1.5, cmap="viridis", marker="x", linewidths=0.4)
        ax.set_title(title, fontsize=10)
        ax.set_aspect("equal")
        ax.invert_yaxis()
        ax.axis("off")
    fig.tight_layout()
    fig.savefig(out / "alignment.png", facecolor="white")
    plt.close(fig)

    T = [f"**Run:** scanpy {version('scanpy')}. Sections {FIXED} (stays) and {MOVING} (moves). Rigid moves only.", "",
         f"**1. Known answer.** A copy of section {FIXED} with {KEEP_FRACTION:.0%} of the counts, {CROP:.0%} of spots cut from one side, "
         f"turned by {ANGLE:.0f} degrees and shifted. Error is the median distance between where a spot lands and where it came from, "
         "in spot spacings. {{tag:teach}}", "",
         "| Method | Median error (spot spacings) |", "|---|---|"]
    T += [f"| {name} | {v:.2f} |" for name, v in known.items()]
    T += ["", f"**2. The real neighbouring section.** The true move is unknown. As a check: the share of moved spots that have a spot of "
          f"{FIXED} within one spacing, and how often the two carry the same hand-drawn layer. Matching layers by chance: about {chance:.0%}.", "",
          "| Method | Spots with a partner | Same layer, among those |", "|---|---|---|"]
    T += [f"| {name} | {a:.0%} | {b:.0%} |" for name, (a, b) in real.items()]
    T += ["", "A high layer match is necessary, not sufficient: sliding along a layer would not lower it.", "",
          '<figure><img src="assets/img/alignment.png" alt="Two sections drawn on top of each other before alignment and after each of three methods" loading="lazy"><figcaption>Large faint dots: the fixed section. Small crosses: the moving one. Colour marks the hand-drawn layer.</figcaption></figure>']
    (out / "alignment.md").write_text("\n".join(T) + "\n", encoding="utf-8")
    print("\n".join(T))


if __name__ == "__main__":
    analyse(load(FIXED), load(MOVING))
