"""Worked example 6: ion images from a real MALDI imaging run (mouse kidney, peptides).

Data: Moritz, Föll and colleagues, "MALDI imaging of mouse kidney peptides - test dataset",
Zenodo doi:10.5281/zenodo.1560646, MIT licence. Put both files in data/msi/:
  mouse_kidney_cut.imzML  mouse_kidney_cut.ibd
The record says: a formalin-fixed section, digested with trypsin, 150 µm pixels, m/z 1220 to 1625,
about half a kidney plus one bombesin control spot placed beside the tissue; calibrant peptides were
mixed into the matrix. These are peptides, not metabolites.

Needs: pyimzml.   Run:  python examples/06_msi_ion_images.py
It writes two figures and msi.md (the text shown in chapter 24) to examples/output/.
"""
import warnings
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from pyimzml.ImzMLParser import ImzMLParser
from scipy.signal import find_peaks
from sklearn.cluster import KMeans

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "examples" / "output"
OUT.mkdir(exist_ok=True)
TOL = 0.25  # half width of the m/z window summed for an ion image

# singly protonated monoisotopic masses of the peptides the record names (standard values)
CALIBRANTS = {"angiotensin I": 1296.685, "substance P": 1347.735, "[Glu]-fibrinopeptide B": 1570.677}
# bombesin and what trypsin leaves of it, computed from standard residue masses
RESIDUE = {"pE": 111.03203, "Q": 128.05858, "R": 156.10111, "L": 113.08406, "G": 57.02146, "N": 114.04293,
           "W": 186.07931, "A": 71.03711, "V": 99.06841, "H": 137.05891, "M": 131.04049}
WATER, PROTON, AMIDE, SODIUM, POTASSIUM = 18.010565, 1.007276, -0.984016, 21.981944, 37.955882
BOMBESIN = ["pE", "Q", "R", "L", "G", "N", "Q", "W", "A", "V", "G", "H", "L", "M"]
whole = sum(RESIDUE[a] for a in BOMBESIN) + WATER + AMIDE + PROTON
fragment = sum(RESIDUE[a] for a in BOMBESIN[3:]) + WATER + AMIDE + PROTON     # trypsin cuts after R
EXPECTED = dict(CALIBRANTS)
EXPECTED.update({"intact bombesin": whole, "fragment, sodium form": fragment + SODIUM,
                 "fragment, potassium form": fragment + POTASSIUM})

with warnings.catch_warnings():
    warnings.simplefilter("ignore")
    parser = ImzMLParser(str(ROOT / "data" / "msi" / "mouse_kidney_cut.imzML"))
mz = np.asarray(parser.getspectrum(0)[0])
spectra = np.array([parser.getspectrum(i)[1] for i in range(len(parser.coordinates))], dtype=float)
assert all(len(parser.getspectrum(i)[0]) == len(mz) for i in range(0, len(parser.coordinates), 97))
xy = np.array(parser.coordinates)[:, :2]
xy -= xy.min(axis=0)
width, height = xy.max(axis=0) + 1
n_pixels = len(xy)


def image(values):
    out = np.full((height, width), np.nan)
    out[xy[:, 1], xy[:, 0]] = values
    return out


def window(centre):
    return spectra[:, (mz >= centre - TOL) & (mz <= centre + TOL)].sum(axis=1)


tic = spectra.sum(axis=1)
mean = spectra.mean(axis=0)
peaks, found = find_peaks(mean, prominence=mean.max() * 0.01, distance=8)
peaks = peaks[np.argsort(found["prominences"])[::-1]]

# group pixels by their whole peak pattern, after dividing by each pixel's total signal
table = np.stack([window(mz[p]) for p in peaks[:60]], axis=1)
normalised = np.sqrt(table / np.maximum(tic, 1e-12)[:, None])
groups = {k: KMeans(k, n_init=10, random_state=0).fit_predict(normalised) for k in (2, 3, 4)}

# how much does dividing by the total change a picture?
strongest = [float(mz[p]) for p in peaks[:6]]
change = {m: float(np.corrcoef(window(m), window(m) / tic)[0, 1]) for m in strongest}

# the round patch: with two groups, the smaller one. Taken to be the control spot from its shape.
spot = groups[2] == np.argmin(np.bincount(groups[2]))

# for each expected peptide: the nearest strong peak, and its mean signal inside and outside the patch
overall_peaks, _ = find_peaks(spectra.max(axis=0), prominence=spectra.max() * 0.002, distance=4)
known = []
for name, expected in EXPECTED.items():
    near = overall_peaks[np.abs(mz[overall_peaks] - expected) <= 0.2]
    observed = float(mz[near[np.argmax(mean[near] + spectra[spot].mean(axis=0)[near])]]) if len(near) else expected
    values = window(observed)
    known.append((name, expected, observed, (observed - expected) / expected * 1e6,
                  float(values[spot].mean()), float(values[~spot].mean())))
by_name = {row[0]: row for row in known}

# ---------------- figures ----------------
plt.rcParams.update({"figure.facecolor": "#0b0f15", "axes.facecolor": "#0b0f15", "savefig.facecolor": "#0b0f15",
                     "text.color": "#e8edf5", "axes.labelcolor": "#e8edf5", "xtick.color": "#e8edf5",
                     "ytick.color": "#e8edf5", "font.size": 10})


def show(ax, values, title, cmap="magma", top=99):
    ax.imshow(image(values), cmap=cmap, vmin=0, vmax=np.percentile(values, top) or values.max(), interpolation="nearest")
    ax.set_title(title, fontsize=10)
    ax.set_axis_off()


fig = plt.figure(figsize=(13, 7.6), constrained_layout=True)
grid = fig.add_gridspec(2, 4, height_ratios=[1, 2])
ax = fig.add_subplot(grid[0, :])
ax.plot(mz, mean, color="#47d7ff", linewidth=0.7)
for p in peaks[:8]:
    ax.annotate(f"{mz[p]:.1f}", (mz[p], mean[p]), color="#ffd84a", fontsize=8, ha="center", va="bottom")
ax.set_title("average spectrum of all pixels")
ax.set_xlabel("m/z")
ax.set_yticks([])
for spine in ("top", "right", "left"):
    ax.spines[spine].set_visible(False)
for i, m in enumerate(strongest[:4]):
    show(fig.add_subplot(grid[1, i]), window(m) / tic, f"m/z {m:.2f}, share of total")
fig.savefig(OUT / "msi-spectrum.png", dpi=110)
plt.close(fig)

fig, axes = plt.subplots(2, 4, figsize=(13, 8.6), constrained_layout=True)
show(axes[0, 0], tic, "total signal per pixel", cmap="viridis")
panels = [("angiotensin I", "reference peptide"), ("fragment, potassium form", "bombesin fragment + K"),
          ("intact bombesin", "intact bombesin's mass")]
for ax, (name, title) in zip(axes[0, 1:], panels):
    show(ax, window(by_name[name][2]), f"{title}\nm/z {by_name[name][2]:.2f}", top=99.5)
for ax, k in zip(axes[1], (2, 3, 4)):
    ax.imshow(image(groups[k]), cmap=matplotlib.colors.ListedColormap(["#47d7ff", "#ffd84a", "#ff6bd0", "#6ee7a0"][:k]), interpolation="nearest")
    ax.set_title(f"pixels grouped into {k}")
    ax.set_axis_off()
show(axes[1, 3], window(strongest[0]), f"m/z {strongest[0]:.2f}, raw (not divided)")
fig.savefig(OUT / "msi-images.png", dpi=110)
plt.close(fig)

# ---------------- text for the chapter ----------------
known_rows = "\n".join(f"| {n} | {e:.3f} | {o:.3f} | {ppm:+.0f} | {inside:.0f} | {outside:.0f} |"
                       for n, e, o, ppm, inside, outside in known)
k_form, intact, substance = by_name["fragment, potassium form"], by_name["intact bombesin"], by_name["substance P"]

text = f"""This was run on a small public data set: part of a mouse kidney section, measured by MALDI imaging at 150 µm pixels over m/z 1220 to 1625, with one control spot of a known peptide, bombesin, placed beside the tissue[@moritz2018msi]. The section had been formalin fixed and digested with trypsin, so these are **peptides, not metabolites**. The steps are the same for metabolites. The script is `examples/06_msi_ion_images.py`.

**1. Load.** {n_pixels:,} pixels on a {width} × {height} grid, each a spectrum of {len(mz):,} values. All pixels share one m/z axis.

**2. Find peaks.** The spectra are averaged and peaks picked: {len(peaks)} stand out by at least 1% of the tallest.

<figure><img src="assets/img/msi-spectrum.png" alt="The average spectrum with its largest peaks labelled, and four ion images of the strongest peaks showing different patterns across the slide" loading="lazy"><figcaption>Average spectrum and four ion images, each shown as a share of the pixel's total signal. Computed from the Zenodo test data set (MIT licence).</figcaption></figure>

**3. Make an ion image.** Sum a narrow m/z window in every pixel and put each value back at its position.

```python
def window(centre, tol={TOL}):
    return spectra[:, (mz >= centre - tol) & (mz <= centre + tol)].sum(axis=1)

image[y, x] = window(m) / spectra.sum(axis=1)   # divided by the pixel's total
```

**4. Group pixels.** Each pixel's 60 strongest peaks, divided by its total and square-root transformed, were grouped by k-means. With two groups, a round patch of {int(spot.sum())} pixels at the lower left separates from everything else. From its shape and its signals we take it to be the control spot {{{{tag:general}}}}; the data file does not label it.

**5. Check against what should be there.** The record says reference peptides were mixed into the matrix, and that the section and spot were treated with trypsin. Trypsin cuts after arginine, and bombesin has one, so the spot should hold a shorter **fragment**, often carrying sodium or potassium instead of a proton. Expected masses are computed from standard values {{{{tag:general}}}}.

| Peptide | Expected m/z | Observed | Difference (ppm) | Mean signal in the round patch | Mean elsewhere |
| --- | --- | --- | --- | --- | --- |
{known_rows}

<figure><img src="assets/img/msi-images.png" alt="Total signal, a reference peptide seen across the slide, the bombesin fragment bright only in the round patch, the intact bombesin mass bright outside the patch, pixel groupings with two, three and four groups, and one raw ion image" loading="lazy"><figcaption>Top: total signal, a reference peptide, the bombesin fragment and the mass of intact bombesin. Bottom: pixels grouped by their whole peak pattern, and one image without division by the total.</figcaption></figure>

Two lessons:

- **The fragment is where it should be.** The potassium form averages {k_form[4]:.1f} in the round patch against {k_form[5]:.1f} elsewhere.
- **A matching mass is not an identification.** There is a peak at the mass of intact bombesin, but it averages {intact[5]:.0f} outside the patch and only {intact[4]:.0f} inside it. Most likely it is mostly something else with nearly the same mass. Likewise the peak at substance P's mass, the strongest in the data, is far stronger outside the patch ({substance[5]:.0f}) than inside ({substance[4]:.0f}), more than a sprayed reference peptide alone would explain.

The observed masses sit below the expected ones by tens of parts per million, which is why the window is as wide as ±{TOL}. Matches at this accuracy are consistent with the named peptide, not proof of it.

**6. Choices that change pictures.** The number of pixel groups is yours to choose, and k-means returns that many whether or not the tissue has them. Dividing by the total signal is common; for the six strongest peaks, the correlation between raw and divided images ran from {min(change.values()):.2f} to {max(change.values()):.2f}, so the picture depends on that choice.
"""
(OUT / "msi.md").write_text(text, encoding="utf-8")

print(f"pixels {n_pixels}, grid {width}x{height}, mz {len(mz)}, peaks {len(peaks)}")
print("strongest", [round(m, 2) for m in strongest])
print("round patch pixels", int(spot.sum()))
for row in known:
    print(row)
print("raw vs divided correlation", {round(k, 2): round(v, 2) for k, v in change.items()})
for k, g in groups.items():
    print(k, np.bincount(g))
