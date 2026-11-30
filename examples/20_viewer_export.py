"""Data for the 2D map viewers of chapters 22 (CODEX) and 24 (mass spectrometry imaging).

Reads files already in data/ (see chapters 22 and 24) and writes two small JavaScript files to
examples/output/. Nothing is downloaded. The ATAC viewer has its own script,
20_viewer_export_atac.R.

Needs: numpy, pandas, scipy, pyimzml.   Run:  python examples/20_viewer_export.py
"""
import json
import warnings
from pathlib import Path

import numpy as np
import pandas as pd
from pyimzml.ImzMLParser import ImzMLParser
from scipy.signal import find_peaks

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "examples" / "output"
CORES_PER_GROUP = 3     # CODEX: tissue cores shown from each of the study's two patient groups
N_IONS = 12             # MSI: how many of the strongest peaks can be chosen
TOL = 0.25              # MSI: half width of the m/z window, as in example 6


def ints(values):
    return [int(v) for v in values]


def scaled(values, top):
    """0..255 with `top` as the brightest value."""
    return ints(np.round(255 * np.clip(values / top, 0, 1))) if top > 0 else [0] * len(values)


def write(name, variable, data):
    path = OUT / name
    path.write_text(f"window.{variable}={json.dumps(data, separators=(',', ':'))};", encoding="utf-8")
    print(f"{path.name}: {path.stat().st_size / 1e6:.2f} MB, {len(data['panels'])} panel(s)")


# ---------------- CODEX ----------------
CLASSES = [("tumour / epithelium", "#ffd84a"), ("T cells", "#47d7ff"), ("B cells", "#ff6bd0"), ("plasma cells", "#c4e86e"),
           ("macrophages", "#ff9d5c"), ("granulocytes", "#9a8ce0"), ("smooth muscle", "#6ee7a0"), ("vasculature", "#ff6b6b"),
           ("other or unlabelled", "#7b879b")]
MARKERS = ["Cytokeratin", "CD3", "CD4", "CD8", "CD20", "CD68", "CD31", "aSMA", "Ki67"]


def broad(label):
    """The authors' cell labels collapsed to broad types, as in example 5."""
    if label == "tumor cells":
        return "tumour / epithelium"
    if label in ("CD8+ T cells", "CD4+ T cells CD45RO+", "CD4+ T cells", "Tregs", "CD3+ T cells", "CD4+ T cells GATA3+"):
        return "T cells"
    if "macrophage" in label:
        return "macrophages"
    known = {"B cells", "plasma cells", "granulocytes", "smooth muscle", "vasculature"}
    return label if label in known else "other or unlabelled"


def codex():
    table = pd.read_csv(ROOT / "data" / "codex" / "CRC_clusters_neighborhoods_markers.csv")
    column = {m: next(c for c in table.columns if c.startswith(f"{m} - ")) for m in MARKERS}
    # by rule, not by eye: the cores with the most cells in each patient group, one per patient
    size = table.groupby(["groups", "patients", "spots"]).size().rename("n").reset_index()
    size = size.sort_values("n", ascending=False).drop_duplicates("patients")
    chosen = size.groupby("groups").head(CORES_PER_GROUP).sort_values(["groups", "patients"])
    top = {m: float(np.percentile(np.arcsinh(table[column[m]] / 50), 99)) for m in MARKERS}
    order = {name: i for i, (name, _) in enumerate(CLASSES)}
    panels = []
    for row in chosen.itertuples():
        cells = table[table["spots"] == row.spots]
        layers = [{"name": "cell type (authors' labels)", "kind": "cat", "values": [order[broad(v)] for v in cells["ClusterName"]]}]
        for m in MARKERS:
            layers.append({"name": f"{m} intensity", "kind": "num", "values": scaled(np.arcsinh(cells[column[m]].to_numpy() / 50), top[m])})
        panels.append({"name": f"group {row.groups}, patient {row.patients}, core {row.spots} ({len(cells):,} cells)",
                       "x": ints(cells["X:X"]), "y": ints(cells["Y:Y"]), "layers": layers})
    write("codex-map-data.js", "MAP_CODEX", {
        "categories": [{"name": n, "colour": c} for n, c in CLASSES], "dot": "round",
        "scale": "arcsinh(intensity / 50); brightest is the 99th percentile of the whole table",
        "panels": panels})


# ---------------- mass spectrometry imaging ----------------
def msi():
    with warnings.catch_warnings():
        warnings.simplefilter("ignore")
        parser = ImzMLParser(str(ROOT / "data" / "msi" / "mouse_kidney_cut.imzML"))
    mz = np.asarray(parser.getspectrum(0)[0])
    spectra = np.array([parser.getspectrum(i)[1] for i in range(len(parser.coordinates))], dtype=float)
    xy = np.array(parser.coordinates)[:, :2]
    xy -= xy.min(axis=0)
    tic = spectra.sum(axis=1)
    mean = spectra.mean(axis=0)
    peaks, found = find_peaks(mean, prominence=mean.max() * 0.01, distance=8)
    peaks = peaks[np.argsort(found["prominences"])[::-1]][:N_IONS]
    layers = [{"name": "total signal", "kind": "num", "values": scaled(tic, float(np.percentile(tic, 99)))}]
    for p in sorted(peaks, key=lambda i: mz[i]):
        share = spectra[:, (mz >= mz[p] - TOL) & (mz <= mz[p] + TOL)].sum(axis=1) / np.maximum(tic, 1e-12)
        layers.append({"name": f"m/z {mz[p]:.2f}, share of total", "kind": "num",
                       "values": scaled(share, float(np.percentile(share, 99)))})
    write("msi-map-data.js", "MAP_MSI", {
        "categories": [], "dot": "square",
        "scale": "each ion is scaled to its own 99th percentile, so brightness cannot be compared between ions",
        "panels": [{"name": f"mouse kidney, {len(xy):,} pixels of 150 µm", "x": ints(xy[:, 0]), "y": ints(xy[:, 1]), "layers": layers}]})


codex()
msi()
