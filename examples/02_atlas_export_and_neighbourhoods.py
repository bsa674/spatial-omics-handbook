"""Worked example 2: cell neighbourhoods in a real MERFISH section, plus the 3D viewer's data.

Data: Zhuang-ABCA-1 (Zhang et al. 2023, Nature, doi:10.1038/s41586-023-06808-9), CC BY 4.0,
from the Allen Brain Cell Atlas. Put these two files in data/zhuang/:
  cells.csv  metadata/Zhuang-ABCA-1/20241115/views/cell_metadata_with_cluster_annotation.csv
  ccf.csv    metadata/Zhuang-ABCA-1-CCF/20230830/ccf_coordinates.csv
under https://allen-brain-cell-atlas.s3.us-west-2.amazonaws.com/

Run:  python examples/02_atlas_export_and_neighbourhoods.py
"""
import base64
import json
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from scipy.spatial import cKDTree
from sklearn.cluster import KMeans

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "examples" / "output"
OUT.mkdir(exist_ok=True)
N_VIEW, K, N_NICHES = 150_000, 20, 8
rng = np.random.default_rng(0)

cells = pd.read_csv(ROOT / "data/zhuang/cells.csv",
                    usecols=["cell_label", "brain_section_label", "x", "y", "class", "class_color"],
                    dtype={"cell_label": str})
ccf = pd.read_csv(ROOT / "data/zhuang/ccf.csv", usecols=["cell_label", "x", "y", "z"], dtype={"cell_label": str})
both = cells.merge(ccf.rename(columns={"x": "x_ccf", "y": "y_ccf", "z": "z_ccf"}), on="cell_label")
print(f"cells in metadata: {len(cells):,}   with atlas (CCF) coordinates: {len(both):,}")
print(f"sections: {cells.brain_section_label.nunique()}   cell classes: {cells['class'].nunique()}")

# ---------------- viewer export ----------------
view = both.iloc[np.sort(rng.choice(len(both), min(N_VIEW, len(both)), replace=False))]
xyz = view[["x_ccf", "y_ccf", "z_ccf"]].to_numpy() * 1000            # mm -> micrometres
xyz -= (xyz.max(0) + xyz.min(0)) / 2
assert np.abs(xyz).max() < 32767
counts = view["class"].value_counts()
names = sorted(counts.index)
colour_of = view.drop_duplicates("class").set_index("class")["class_color"]


def readable(hex_colour):
    """Lift very dark atlas colours so they show on a black ground."""
    rgb = np.array([int(hex_colour[i:i + 2], 16) for i in (1, 3, 5)], float)
    luma = rgb @ [0.2126, 0.7152, 0.0722]
    if luma < 90:
        rgb += (255 - rgb) * (90 - luma) / (255 - luma)
    return "#" + "".join(f"{int(v):02x}" for v in rgb)


# CCF x runs front to back; section index ordered along it.
order = view.groupby("brain_section_label")["x_ccf"].median().sort_values().index
section = view["brain_section_label"].map({s: i for i, s in enumerate(order)}).to_numpy()
assert len(order) < 256
b64 = lambda a: base64.b64encode(a.tobytes()).decode()
atlas = {
    "xyz": b64(xyz.round().astype("<i2")),
    "cls": b64(view["class"].map({n: i for i, n in enumerate(names)}).to_numpy().astype(np.uint8)),
    "sec": b64(section.astype(np.uint8)),
    "sections": len(order),
    "classes": [{"name": n, "colour": readable(colour_of[n]), "count": int(counts[n])} for n in names],
}
(OUT / "atlas-data.js").write_text("window.ATLAS=" + json.dumps(atlas) + ";", encoding="utf-8")
print(f"viewer: {len(view):,} cells, {len(order)} sections, "
      f"{(OUT / 'atlas-data.js').stat().st_size / 1e6:.1f} MB")

# ---------------- neighbourhoods in one section ----------------
label = cells.brain_section_label.value_counts().idxmax()
sec = cells[cells.brain_section_label == label].reset_index(drop=True)
pos = sec[["x", "y"]].to_numpy()
codes, classes = pd.factorize(sec["class"])
_, nb = cKDTree(pos).query(pos, k=K + 1)
nb = nb[:, 1:]                                   # drop the cell itself
radius = np.median(np.linalg.norm(pos[nb[:, -1]] - pos, axis=1)) * 1000
print(f"\nsection {label}: {len(sec):,} cells; median distance to {K}th neighbour {radius:.0f} um")

composition = np.stack([(codes[nb] == c).mean(1) for c in range(len(classes))], 1)
niche = KMeans(N_NICHES, n_init=10, random_state=0).fit_predict(composition)

observed = (codes[nb] == codes[:, None]).mean(1)
shuffled = np.zeros((200, len(classes)))
for i in range(len(shuffled)):
    s = rng.permutation(codes)
    same = (s[nb] == s[:, None]).mean(1)
    shuffled[i] = np.bincount(s, same, len(classes)) / np.bincount(s, minlength=len(classes))
obs_by_class = np.bincount(codes, observed, len(classes)) / np.bincount(codes, minlength=len(classes))
top = np.argsort(-np.bincount(codes))[:8]
print("\nshare of a cell's 20 neighbours that belong to its own class")
print(f"{'class':32s}{'cells':>8s}{'observed':>10s}{'shuffled':>10s}{'ratio':>7s}")
for c in top:
    null = shuffled[:, c].mean()
    print(f"{classes[c][:31]:32s}{(codes == c).sum():8d}{obs_by_class[c]:10.1%}{null:10.1%}{obs_by_class[c] / null:7.1f}")

print("\nniches (k-means on neighbourhood composition)")
for k in range(N_NICHES):
    mix = composition[niche == k].mean(0)
    main = ", ".join(f"{classes[c]} {mix[c]:.0%}" for c in np.argsort(-mix)[:2])
    print(f"  niche {k + 1}: {(niche == k).sum():6,d} cells; {main}")

# ---------------- figure ----------------
plt.style.use("dark_background")
plt.rcParams.update({"figure.facecolor": "#0b0f15", "axes.facecolor": "#0b0f15", "font.size": 11})
fig, axes = plt.subplots(1, 2, figsize=(11, 5.2), layout="constrained")
hexes = sec.drop_duplicates("class").set_index("class")["class_color"]
axes[0].scatter(*pos.T, s=0.35, c=[readable(h) for h in sec["class_color"]], linewidths=0)
axes[0].set_title("Cells coloured by class")
palette = np.array(["#47d7ff", "#ffd84a", "#ff6bd0", "#6ee7a0", "#ff9f5a", "#b69cff", "#e8edf5", "#6b83a6"])
axes[1].scatter(*pos.T, s=0.35, c=palette[niche], linewidths=0)
axes[1].set_title("Same cells coloured by niche")
for k in range(N_NICHES):                       # number the niches so colour is not the only cue
    members = np.flatnonzero(niche == k)
    centre = np.median(pos[members], 0)
    at = pos[members[np.argmin(((pos[members] - centre) ** 2).sum(1))]]
    axes[1].text(*at, str(k + 1), ha="center", va="center", fontsize=11, color="black",
                 bbox={"boxstyle": "circle", "fc": palette[k], "ec": "black"})
for ax in axes:
    ax.set_aspect("equal")
    ax.invert_yaxis()
    ax.axis("off")
    ax.plot([pos[:, 0].min(), pos[:, 0].min() + 1], [pos[:, 1].max()] * 2, color="white", lw=2)
    ax.text(pos[:, 0].min() + 0.5, pos[:, 1].max() - 0.1, "1 mm", ha="center", va="bottom", fontsize=9)
fig.savefig(OUT / "niches.png", dpi=180)
print(f"\nfigure: {OUT / 'niches.png'}")
