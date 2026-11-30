"""Worked example 10: three ways to find nuclei, scored against expert outlines, then assignment.

Data: Kromp et al. 2020 (Scientific Data, doi 10.1038/s41597-020-00608-w), BioStudies S-BSST265,
CC0: DNA-stained nuclei outlined by experts. The 37 images the authors mark as "test" are used.
The script downloads the archive (about 76 MB) to data/nuclei/ if it is not there.
Part 2 uses the nuclei image and decoded.csv from example 9 (data/iss/).

All settings below were fixed before looking at any score; nothing was tuned.

Needs: numpy, scipy, matplotlib, scikit-image, cellpose<4, in an environment of its own (here
"spatial-seg", installed with pip only: mixing pip's PyTorch with conda's libraries fails on Windows).
Run:  python examples/10_segment_and_assign.py
It writes segmentation.md (the text shown in chapter 31) and two figures to examples/output/.
"""
import csv
import time
import urllib.request
import zipfile
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from cellpose import models, version as cellpose_version
from PIL import Image
from scipy import ndimage as ndi
from skimage import feature, filters, measure, morphology, segmentation

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "nuclei"
OUT = ROOT / "examples" / "output"
URL = "https://ftp.ebi.ac.uk/biostudies/fire/S-BSST/265/S-BSST265/Files/dataset.zip"
MIN_SIZE = 50          # objects smaller than this many pixels are dropped (threshold and watershed)

if not (DATA / "set" / "image_description.csv").exists():
    DATA.mkdir(parents=True, exist_ok=True)
    if not (DATA / "dataset.zip").exists():
        urllib.request.urlretrieve(URL, DATA / "dataset.zip")
    zipfile.ZipFile(DATA / "dataset.zip").extractall(DATA / "set")


def grey(path):
    a = np.array(Image.open(path))
    return (a[..., :3].max(-1) if a.ndim == 3 else a).astype(float)


def drop_small(labels, size=MIN_SIZE):
    counts = np.bincount(labels.ravel())
    small = counts < size
    small[0] = False
    return segmentation.relabel_sequential(np.where(small[labels], 0, labels))[0]


def foreground(img):
    smooth = filters.gaussian(img, 1, preserve_range=True)
    return ndi.binary_fill_holes(smooth > filters.threshold_otsu(smooth))


def by_threshold(img):
    return drop_small(measure.label(foreground(img)))


def by_watershed(img):
    mask = foreground(img)
    sizes = [r.equivalent_diameter_area for r in measure.regionprops(measure.label(mask)) if r.area >= MIN_SIZE]
    gap = max(3, int(round(0.35 * np.median(sizes)))) if sizes else 5     # smallest spacing of two seeds
    distance = ndi.distance_transform_edt(mask)
    peaks = feature.peak_local_max(distance, min_distance=gap, labels=measure.label(mask), exclude_border=False)
    seeds = np.zeros(img.shape, int)
    seeds[tuple(peaks.T)] = np.arange(1, len(peaks) + 1)
    return drop_small(segmentation.watershed(-distance, seeds, mask=mask))


net = models.Cellpose(gpu=False, model_type="nuclei")


def by_cellpose(img):
    return net.eval(img, diameter=None, channels=[0, 0])[0]


METHODS = [("Threshold", by_threshold), ("Threshold and watershed", by_watershed),
           ("Cellpose `nuclei` model", by_cellpose)]


def overlaps(truth, pred):
    """Intersection over union of every (true, predicted) pair of objects."""
    truth, pred = truth.astype(np.int64), pred.astype(np.int64)      # label images may be 16-bit
    n, m = int(truth.max()) + 1, int(pred.max()) + 1
    joint = np.bincount(truth.ravel() * m + pred.ravel(), minlength=n * m).reshape(n, m)
    union = joint.sum(1)[:, None] + joint.sum(0)[None, :] - joint
    return (joint / np.maximum(union, 1))[1:, 1:]


def score(iou, cut):
    """Matched pairs at an overlap above `cut` (0.5 or more, so no object can match twice)."""
    return int((iou > cut).sum())


rows = list(csv.DictReader(open(DATA / "set" / "image_description.csv", encoding="utf-8", errors="replace"),
                           delimiter=";"))
test = [r for r in rows if r["Train-/Testset split"] == "test"]
kind = lambda r: ("Tissue sections" if r["Testset class"] in ("GNB-I", "GNB-II", "TS") else
                  "Tumour touch imprints and marrow" if r["Testset class"] in ("NB-I", "NB-IV") else
                  "Cells (lines and normal)")

totals = {}                     # (method, group) -> [matched at .5, matched at .8, predicted, true]
seconds = {name: 0.0 for name, _ in METHODS}
per_image = {name: [] for name, _ in METHODS}
kept = {}
for r in test:
    name = r["Image_Name"]
    img = grey(DATA / "set" / "rawimages" / f"{name}.tif")
    truth = segmentation.relabel_sequential(np.array(Image.open(DATA / "set" / "groundtruth" / f"{name}.tif")))[0]
    for label, method in METHODS:
        t0 = time.time()
        pred = segmentation.relabel_sequential(method(img))[0]
        seconds[label] += time.time() - t0
        iou = overlaps(truth, pred)
        row = [score(iou, 0.5), score(iou, 0.8), int(pred.max()), int(truth.max())]
        for group in ("All", kind(r)):
            totals[label, group] = [a + b for a, b in zip(totals.get((label, group), [0] * 4), row)]
        per_image[label].append(2 * row[0] / max(row[2] + row[3], 1))
        kept[name, label] = pred
    kept[name, "truth"], kept[name, "img"] = truth, img
    print(name, int(truth.max()), [int(kept[name, m].max()) for m, _ in METHODS], flush=True)

f1 = lambda m, p, t: 2 * m / max(p + t, 1)
groups = ["All", "Tissue sections", "Tumour touch imprints and marrow", "Cells (lines and normal)"]
n_images = {g: sum(g == "All" or kind(r) == g for r in test) for g in groups}

# ---- figure 1: one tissue section, the first in the list ----
show = next(r["Image_Name"] for r in test if kind(r) == "Tissue sections")
truth = kept[show, "truth"]
cy, cx = ndi.center_of_mass(truth > 0)
h, w = truth.shape
size = min(360, h, w)
y0 = int(np.clip(cy - size / 2, 0, h - size))
x0 = int(np.clip(cx - size / 2, 0, w - size))
crop = (slice(y0, y0 + size), slice(x0, x0 + size))
base = np.clip(kept[show, "img"][crop] / np.percentile(kept[show, "img"], 99.5), 0, 1)
plt.style.use("dark_background")
plt.rcParams.update({"figure.facecolor": "#0b0f15", "axes.facecolor": "#0b0f15", "font.size": 10})
fig, axes = plt.subplots(1, 4, figsize=(11, 3.1), layout="constrained")
for ax, (title, lab) in zip(axes, [("expert outlines", truth)] +
                            [(m.replace("`", ""), kept[show, m]) for m, _ in METHODS]):
    ax.imshow(segmentation.mark_boundaries(np.dstack([base] * 3), lab[crop], color=(1, 0.85, 0.29), mode="thick"))
    ax.set_title(title, fontsize=10)
    ax.axis("off")
fig.savefig(OUT / "segmentation-methods.png", dpi=170)
plt.close(fig)

# ---- part 2: give the molecules of example 9 to nuclei ----
iss = ROOT / "data" / "iss"
stain = np.load(iss / "nuclei-X0-Y0-Z0-H0-C0.npy", allow_pickle=False).astype(float)
nuclei = by_cellpose(stain)
spots = [s for s in csv.DictReader(open(iss / "decoded.csv", encoding="utf-8")) if s["gene"]]
ys = np.array([int(s["y"]) for s in spots])
xs = np.array([int(s["x"]) for s in spots])
grown = []
for d in (0, 5, 10, 20, 40):
    lab = segmentation.expand_labels(nuclei, d) if d else nuclei
    who = lab[ys, xs]
    grown.append((d, int((who > 0).sum()), len(np.unique(who[who > 0])), float((lab > 0).mean())))

fig, axes = plt.subplots(1, 3, figsize=(10, 2.9), layout="constrained")
shown = np.clip(stain / np.percentile(stain, 99.5), 0, 1)
for ax, d in zip(axes, (0, 10, 40)):
    lab = segmentation.expand_labels(nuclei, d) if d else nuclei
    ax.imshow(segmentation.mark_boundaries(np.dstack([shown] * 3), lab, color=(0.28, 0.84, 1.0)))
    inside = lab[ys, xs] > 0
    ax.scatter(xs[inside], ys[inside], s=22, marker="o", color="#ffd84a", label="assigned")
    ax.scatter(xs[~inside], ys[~inside], s=22, marker="x", color="#ff6bd0", label="not assigned")
    ax.set_title("nucleus only" if d == 0 else f"grown by {d} pixels")
    ax.axis("off")
axes[0].legend(loc="upper center", bbox_to_anchor=(0.5, -0.01), frameon=False, ncols=2, fontsize=9)
fig.savefig(OUT / "segmentation-assign.png", dpi=170)
plt.close(fig)

# ---- text ----
main = "\n".join(
    f"| {m} | {totals[m, 'All'][2]:,} | {totals[m, 'All'][0] / max(totals[m, 'All'][2], 1):.2f} | "
    f"{totals[m, 'All'][0] / totals[m, 'All'][3]:.2f} | {f1(*[totals[m, 'All'][i] for i in (0, 2, 3)]):.2f} | "
    f"{f1(*[totals[m, 'All'][i] for i in (1, 2, 3)]):.2f} | {np.median(per_image[m]):.2f} |"
    for m, _ in METHODS)
by_group = "\n".join(
    f"| {g} | {n_images[g]} | {totals[METHODS[0][0], g][3]:,} | " +
    " | ".join(f"{f1(*[totals[m, g][i] for i in (0, 2, 3)]):.2f}" for m, _ in METHODS) + " |"
    for g in groups[1:])
assign = "\n".join(f"| {'nucleus only' if d == 0 else f'{d} pixels'} | {a} of {len(spots)} | {c} | {100 * f:.0f}% |"
                   for d, a, c, f in grown)
total_true = totals[METHODS[0][0], "All"][3]
times = ", ".join(f"{m.replace('`', '')} {s / len(test):.1f} s" for m, s in seconds.items())

(OUT / "segmentation.md").write_text(f"""**Part 1: find nuclei.** The data are DNA-stained images with every nucleus outlined by experts[@kromp2020]. The authors set aside {len(test)} of the 79 images for testing; those {len(test)}, holding {total_true:,} nuclei, are used here. The script is `examples/10_segment_and_assign.py`. Settings were fixed in advance and nothing was tuned.

Why not the better known 2018 competition images? Cellpose's nucleus model was trained on them[@stringer2021], so scoring it there would partly test its memory. The set used here is not among the sources that paper's methods name for the model. Its reference outlines were started with a machine-learning annotation tool and then corrected by experts[@kromp2020].

Three methods: a brightness threshold; the same followed by watershed to split touching objects; and the pretrained Cellpose `nuclei` model (version {cellpose_version}, size estimated automatically).

A predicted nucleus counts as found if its intersection over union with a true one exceeds 0.5.

| Method | Objects predicted | Precision | Recall | F1 | F1 at overlap 0.8 | Median F1 per image |
| --- | --- | --- | --- | --- | --- | --- |
{main}

There are {total_true:,} true nuclei. By kind of sample (F1 at 0.5):

| Samples | Images | Nuclei | {' | '.join(m for m, _ in METHODS)} |
| --- | --- | --- | --- | --- | --- |
{by_group}

<figure><img src="assets/img/segmentation-methods.png" alt="The same crop of a tissue section four times, with yellow outlines from experts and from three methods" loading="lazy"><figcaption>One tissue section test image (the first in the list, not chosen for its result). Computed from the data of Kromp and colleagues.</figcaption></figure>

Average run time per image on this laptop's processor: {times}. Your times will differ.

**Part 2: assign molecules.** The nuclei of the [chapter 30](30-decoding.html) image were segmented with the same Cellpose model ({int(nuclei.max())} objects), and its {len(spots)} gene-labelled spots were assigned while growing the masks.

| Masks grown by | Spots assigned | Nuclei that received any | Share of the picture inside a mask |
| --- | --- | --- | --- |
{assign}

<figure><img src="assets/img/segmentation-assign.png" alt="A nuclear stain with mask outlines at three sizes; more decoded spots fall inside the larger masks" loading="lazy"><figcaption>The same spots, three choices of border. Computed from the images of Ke and colleagues[@ke2013].</figcaption></figure>

The number of molecules per cell is set largely by a distance that someone chose. Nothing in these images says which choice is right.

**What this does not show.**

- These are scores for one set of images from one laboratory group, mostly of cells spread or grown on slides; they are not a ranking of methods.
- Threshold and watershed could be tuned for each kind of image and might then do better.
- Newer and larger models, including later Cellpose versions, were not tried.
- Only nuclei were scored, not whole cells.
- Part 2 has no reference at all, and assumes the nuclear image lines up with the spot images.
""", encoding="utf-8", newline="\n")

for m, _ in METHODS:
    print(m, totals[m, "All"], [round(f1(*[totals[m, g][i] for i in (0, 2, 3)]), 2) for g in groups], round(seconds[m], 1))
print("grown", grown, "nuclei", int(nuclei.max()), "shown", show)
