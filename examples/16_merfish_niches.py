"""Worked example 16: cell neighbourhoods (niches) in imaged mouse brain cells, with a null control.

Data: the hypothalamic preoptic region MERFISH set of Moffitt et al. 2018 (Science,
doi 10.1126/science.aau5324) as distributed by Squidpy: 73,655 cells from one female mouse, 12
sections, with the authors' cell classes. Downloaded to data/merfish/ if missing (about 52 MB).

For every cell: the make-up, by cell class, of its nearest cells in the same section. Cells with
similar make-up are grouped into niches. The same is then done with class labels shuffled.

Needs: anndata, scipy, scikit-learn.   Run:  python examples/16_merfish_niches.py
It writes merfish-niches.md and a figure to examples/output/.
"""
import urllib.request
from importlib.metadata import version
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from scipy.spatial import cKDTree
from sklearn.cluster import KMeans
from sklearn.metrics import adjusted_rand_score

ROOT = Path(__file__).resolve().parent.parent
FILE, OUT = ROOT / "data" / "merfish" / "merfish.h5ad", ROOT / "examples" / "output"
URL = "https://exampledata.scverse.org/squidpy/merfish.h5ad"
K = 20                  # nearest cells that make up a neighbourhood
OTHER_K = (10, 50)      # sizes to compare with
N_NICHES = 8
N_SHUFFLE = 200         # shuffles for the pair enrichment
SHOW_SECTION = None     # a Bregma value to draw; None draws the middle section


def broad(name):
    for stem in ("OD Mature", "OD Immature", "Endothelial"):
        if name.startswith(stem):
            return stem
    return name


def load():
    import anndata as ad
    if not FILE.exists():
        FILE.parent.mkdir(parents=True, exist_ok=True)
        urllib.request.urlretrieve(URL, FILE)
    a = ad.read_h5ad(FILE)
    label = np.array([broad(v) for v in a.obs["Cell_class"].astype(str)])
    section = a.obs["Bregma"].to_numpy().round().astype(int)
    return np.asarray(a.obsm["spatial"], float)[:, :2], label, section


def neighbour_index(xy, section, k):
    """For every cell, the k nearest other cells of its own section."""
    near = np.zeros((len(xy), k), np.int64)
    for s in np.unique(section):
        here = np.flatnonzero(section == s)
        found = cKDTree(xy[here]).query(xy[here], k=k + 1)[1][:, 1:]
        near[here] = here[found]
    return near


def composition(code, near, n_types):
    return np.stack([(code[near] == t).mean(1) for t in range(n_types)], 1)


def niches(comp):
    return KMeans(N_NICHES, n_init=10, random_state=0).fit_predict(comp)


def shuffled_within(code, section, rng):
    out = code.copy()
    for s in np.unique(section):
        here = np.flatnonzero(section == s)
        out[here] = rng.permutation(code[here])
    return out


def spread(comp):
    """How far neighbourhood make-up differs from cell to cell (summed variance of the shares)."""
    return float(comp.var(0).sum())


def analyse(xy, label, section, out=OUT):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(0)
    names, code = np.unique(label, return_inverse=True)
    n_types = len(names)
    near = neighbour_index(xy, section, K)
    comp = composition(code, near, n_types)
    group = niches(comp)
    order = np.argsort(-np.bincount(group, minlength=N_NICHES))
    rank = np.empty(N_NICHES, int)
    rank[order] = np.arange(N_NICHES)
    group = rank[group]

    null_code = shuffled_within(code, section, rng)
    null_comp = composition(null_code, near, n_types)
    null_group = niches(null_comp)

    # pair enrichment: how often type b is among the neighbours of type a, against shuffles within sections
    def pair_share(c):
        m = np.zeros((n_types, n_types))
        share = composition(c, near, n_types)
        for a in range(n_types):
            if (c == a).any():
                m[a] = share[c == a].mean(0)
        return m

    observed = pair_share(code)
    null = np.stack([pair_share(shuffled_within(code, section, rng)) for _ in range(N_SHUFFLE)])
    ratio = observed / np.maximum(null.mean(0), 1e-9)

    sizes = []
    for k in OTHER_K:
        other = niches(composition(code, neighbour_index(xy, section, k), n_types))
        sizes.append((k, adjusted_rand_score(group, other)))

    # ---------- figure ----------
    sections = np.unique(section)
    show = SHOW_SECTION if SHOW_SECTION is not None else sections[len(sections) // 2]
    here = section == show
    fig, axes = plt.subplots(1, 3, figsize=(14, 4.6), dpi=130)
    for ax, values, title in ((axes[0], code[here], "Cell class"), (axes[1], group[here], f"Niche (k = {K})"),
                              (axes[2], null_group[here], "Niches after shuffling the labels")):
        ax.scatter(xy[here, 0], xy[here, 1], c=values, s=2, cmap="tab20", vmin=0, vmax=19)
        ax.set_title(title, fontsize=10)
        ax.set_aspect("equal")
        ax.axis("off")
    fig.tight_layout()
    fig.savefig(out / "merfish-niches.png", facecolor="white")
    plt.close(fig)

    # ---------- text ----------
    L = [f"**Run:** scikit-learn {version('scikit-learn')}. {len(code):,} cells, {len(sections)} sections, {n_types} classes. "
         f"Neighbourhood: the {K} nearest cells in the same section. {N_NICHES} niches by k-means.", "",
         "**1. The niches.** Numbered from largest to smallest.", "",
         "| Niche | Cells | Three commonest classes among neighbours | Sections where it holds at least 1% of cells |",
         "|---|---|---|---|"]
    for g in range(N_NICHES):
        members = group == g
        mix = comp[members].mean(0)
        main = ", ".join(f"{names[t]} {mix[t]:.0%}" for t in np.argsort(-mix)[:3])
        present = sum((members[section == s]).mean() >= 0.01 for s in sections)
        L.append(f"| {g + 1} | {members.sum():,} | {main} | {present} of {len(sections)} |")
    L += ["", "**2. The control.** With class labels shuffled inside each section, positions mean nothing, yet k-means "
          f"still returns {len(np.unique(null_group))} \"niches\". Summed variance of neighbourhood make-up: {spread(comp):.3f} as measured, "
          f"{spread(null_comp):.3f} shuffled.", "",
          "**3. Neighbourhood size.** Agreement (adjusted Rand index) of the niches with those from other sizes: "
          + ", ".join(f"{k} cells {v:.2f}" for k, v in sizes) + ".", "",
          f"**4. Which classes sit together.** Observed share of class B among the neighbours of class A, divided by the share after "
          f"shuffling ({N_SHUFFLE} shuffles). Above 1 means more often than chance. The strongest pairs among classes with at least 500 cells:", "",
          "| Class A | Class B | Ratio | Share observed | Share shuffled |", "|---|---|---|---|---|"]
    big = np.bincount(code, minlength=n_types) >= 500
    pairs = [(ratio[a, b], a, b) for a in range(n_types) for b in range(n_types) if big[a] and big[b]]
    for r, a, b in sorted(pairs, reverse=True)[:8]:
        L.append(f"| {names[a]} | {names[b]} | {r:.2f} | {observed[a, b]:.0%} | {null.mean(0)[a, b]:.0%} |")
    L += ["", '<figure><img src="assets/img/merfish-niches.png" alt="One section drawn three times: cell classes, niches, and niches found after shuffling the labels" loading="lazy"><figcaption>One section. Colours are arbitrary. The third panel is what grouping returns when there is nothing spatial to find.</figcaption></figure>']
    (out / "merfish-niches.md").write_text("\n".join(L) + "\n", encoding="utf-8")
    print("\n".join(L))


if __name__ == "__main__":
    analyse(*load())
