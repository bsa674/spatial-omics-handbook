"""Worked example 9: from raw images to gene names, on real in situ sequencing images.

Data: the small test field of the starfish package, a 140 x 200 pixel crop of human breast cancer
tissue from Ke et al. 2013 (Nature Methods, doi 10.1038/nmeth.2563): 4 rounds x 4 colours, one
reference image of all spots, and a list of 31 gene barcodes. The script downloads it (about 1 MB)
to data/iss/ and checks each image against the published hash. The decoding below is written out
by hand; it does not use or reproduce starfish.

Needs: numpy, scipy, matplotlib.   Run:  python examples/09_register_detect_decode.py
It writes iss.md (the text shown in chapter 30) and two figures to examples/output/.
"""
import hashlib
import json
import urllib.request
from collections import Counter
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from scipy import ndimage as ndi

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "iss"
OUT = ROOT / "examples" / "output"
URL = "https://d2nhj9g34unfro.cloudfront.net/20181005/ISS-TEST/"


def fetch():
    DATA.mkdir(parents=True, exist_ok=True)
    get = lambda p: urllib.request.urlopen(URL + p, timeout=60).read()
    if not (DATA / "codebook.json").exists():
        (DATA / "codebook.json").write_bytes(get("codebook.json"))
    for name in ("hybridization", "dots"):
        manifest = DATA / f"{name}.json"
        if not manifest.exists():
            manifest.write_bytes(get(f"fov_001/{name}.json"))
        for tile in json.loads(manifest.read_text())["tiles"]:
            path = DATA / tile["file"]
            if not path.exists():
                path.write_bytes(get("fov_001/" + tile["file"]))
            assert hashlib.sha256(path.read_bytes()).hexdigest() == tile["sha256"], path.name


fetch()
load = lambda n: np.load(DATA / f"{n}-C0.npy" if n.startswith("dots") else DATA / f"{n}.npy",
                         allow_pickle=False).astype(float)
raw = np.array([[load(f"hybridization-X0-Y0-Z0-H{r}-C{c}") for c in range(4)] for r in range(4)])
dots = load("dots-X0-Y0-Z0-H0")
H, W = dots.shape

# the code book: word (colour in round 1, 2, 3, 4) -> gene
book = {}
for entry in json.loads((DATA / "codebook.json").read_text())["mappings"]:
    word = [None] * 4
    for e in entry["codeword"]:
        word[e["r"]] = e["c"]
    book[tuple(word)] = entry["target"]
keys = list(book)
dist = Counter(sum(a != b for a, b in zip(u, v)) for i, u in enumerate(keys) for v in keys[i + 1:])
N_CODES, N_WORDS = len(book), 4 ** 4


def disk(r):
    y, x = np.mgrid[-r:r + 1, -r:r + 1]
    return x * x + y * y <= r * r


def tophat(a, r=5):
    """Remove everything wider than the disk: keeps small spots, drops smooth background."""
    return ndi.white_tophat(a, footprint=disk(r))


def find_shift(ref, mov):
    """Translation that moves `mov` onto `ref`, from the peak of their cross-correlation."""
    cc = np.fft.ifft2(np.fft.fft2(ref - ref.mean()) * np.conj(np.fft.fft2(mov - mov.mean()))).real
    peak = np.unravel_index(cc.argmax(), cc.shape)
    out = []
    for axis in (0, 1):
        n = cc.shape[axis]
        v = []
        for d in (-1, 0, 1):
            q = list(peak)
            q[axis] = (peak[axis] + d) % n
            v.append(cc[tuple(q)])
        s = peak[axis] + 0.5 * (v[0] - v[2]) / (v[0] - 2 * v[1] + v[2])   # sub-pixel, by a parabola
        out.append(s - n if s > n / 2 else s)
    return np.array(out)


ref = tophat(dots)
maxproj = [tophat(raw[r].max(0)) for r in range(4)]
shifts = [find_shift(ref, m) for m in maxproj]
corr = lambda a, b: np.corrcoef(a.ravel(), b.ravel())[0, 1]
corr_before = [corr(ref, m) for m in maxproj]
corr_after = [corr(ref, ndi.shift(m, s, order=1)) for m, s in zip(maxproj, shifts)]

# pixels that every round still covers after shifting
common = np.ones((H, W), bool)
for s in shifts:
    common &= ndi.shift(np.ones((H, W)), s, order=1) > 0.999


def detect(threshold):
    """Local maxima of a Laplacian-of-Gaussian filtered reference image."""
    scaled = ref / np.percentile(ref, 99.5)
    resp = -ndi.gaussian_laplace(scaled, 1.5)
    peaks = np.argwhere((resp == ndi.maximum_filter(resp, 5)) & (resp > threshold))
    inside = common[peaks[:, 0], peaks[:, 1]]
    return peaks[inside], int((~inside).sum())


def prepare(register=True, background=True):
    img = np.empty_like(raw)
    for r in range(4):
        for c in range(4):
            a = tophat(raw[r, c]) if background else raw[r, c]
            if register:
                a = ndi.shift(a, shifts[r], order=1)
            img[r, c] = a / np.percentile(a, 99.5)       # put the 16 images on one scale
    return img


def decode(img, peaks, window=3):
    """Brightest colour in each round; quality = brightest / sum, taken at the worst round."""
    big = ndi.maximum_filter(img, size=(1, 1, window, window))
    trace = big[:, :, peaks[:, 0], peaks[:, 1]].transpose(2, 0, 1)        # spot, round, colour
    call = trace.argmax(2)
    quality = (trace.max(2) / (trace.sum(2) + 1e-9)).min(1)
    genes = np.array([book.get(tuple(w), "") for w in call])
    return trace, call, genes, quality


THRESHOLD = 0.05
peaks, outside = detect(THRESHOLD)
img = prepare()
trace, call, genes, quality = decode(img, peaks)
listed = genes != ""
n, n_listed = len(peaks), int(listed.sum())

# variations
variants = []
for label, kw, window in [("As described", {}, 3), ("No registration", {"register": False}, 3),
                          ("No background removal", {"background": False}, 3),
                          ("Read one pixel, not 3 x 3", {}, 1), ("Read 5 x 5", {}, 5)]:
    _, _, g, q = decode(prepare(**kw), peaks, window)
    keep = q >= 0.5
    variants.append((label, int((g != "").sum()), int(keep.sum()), int((keep & (g != "")).sum())))

# control: the same decoding at random positions
rng = np.random.default_rng(0)
pool = np.argwhere(common)
random_pos = pool[rng.choice(len(pool), 2000, replace=False)]
_, _, random_genes, random_q = decode(img, random_pos)
random_listed = float((random_genes != "").mean())
random_pass = float((random_q >= 0.5).mean())

cuts = []
for cut in (0.0, 0.4, 0.5, 0.6, 0.7):
    keep = quality >= cut
    cuts.append((cut, int(keep.sum()), int((keep & listed).sum())))
thresholds = []
for t in (0.02, 0.05, 0.1, 0.2):
    p, _ = detect(t)
    _, _, g, q = decode(img, p)
    thresholds.append((t, len(p), int((g != "").sum()), int(((q >= 0.5) & (g != "")).sum())))

# junk estimate from unused words (assumes junk is spread evenly over all words)
unused = n - n_listed
junk_on_listed = unused * N_CODES / (N_WORDS - N_CODES)
keep = quality >= 0.5
counts = Counter(genes[keep & listed]).most_common(6)

# one spot to show: the median-quality spot among those kept
chosen = np.flatnonzero(keep & listed)
one = chosen[np.argsort(quality[chosen])[len(chosen) // 2]]

# the decoded molecules, for chapter 31's assignment step
(DATA / "decoded.csv").write_text("y,x,gene,quality\n" + "".join(
    f"{y},{x},{g},{q:.3f}\n" for (y, x), g, q in zip(peaks, genes, quality)), encoding="utf-8")

# ---- figures ----
plt.style.use("dark_background")
plt.rcParams.update({"figure.facecolor": "#0b0f15", "axes.facecolor": "#0b0f15", "font.size": 11})
norm = lambda a: np.clip(a / np.percentile(a, 99), 0, 1)


def overlay(a, b):
    """a in magenta, b in green: where they coincide the result is white."""
    return np.dstack([norm(a), norm(b), norm(a)])


fig, ax = plt.subplots(1, 2, figsize=(10, 3.9), layout="constrained")
ax[0].imshow(overlay(ref, maxproj[0]))
ax[0].set_title("Round 1 as recorded")
ax[1].imshow(overlay(ref, ndi.shift(maxproj[0], shifts[0], order=1)))
ax[1].set_title("Round 1 after shifting")
for a in ax:
    a.axis("off")
fig.savefig(OUT / "iss-registration.png", dpi=170)

fig, (a, b) = plt.subplots(1, 2, figsize=(10, 4), layout="constrained", width_ratios=[1.35, 1])
a.imshow(norm(ref), cmap="gray")
a.imshow(np.where(common, np.nan, 1.0), cmap="autumn", alpha=0.25, vmin=0, vmax=1)
for mask, marker, colour, label in [(keep & listed, "o", "#47d7ff", "gene, quality 0.5 or more"),
                                    (~keep & listed, "s", "#ffd84a", "gene, low quality"),
                                    (~listed, "x", "#ff6bd0", "no gene has this word")]:
    face = "none" if marker != "x" else colour
    a.scatter(peaks[mask, 1], peaks[mask, 0], marker=marker, s=48, facecolors=face,
              edgecolors=colour if marker != "x" else None, color=colour if marker == "x" else None,
              linewidths=1.4, label=label)
a.axis("off")
a.legend(loc="upper center", bbox_to_anchor=(0.5, -0.01), frameon=False, ncols=2, fontsize=9)
a.set_title("Decoded spots on the reference image")
bins = np.linspace(0.25, 1, 16)
b.hist([quality[listed], quality[~listed]], bins=bins, stacked=True, color=["#47d7ff", "#ff6bd0"],
       label=["listed gene", "unused word"])
b.axvline(0.5, color="#ffd84a", ls="--")
b.set_xlabel("quality at the worst round")
b.set_ylabel("spots")
b.legend(frameon=False)
b.set_title("Low quality, more unused words")
b.spines[["top", "right"]].set_visible(False)
fig.savefig(OUT / "iss-spots.png", dpi=170)

# ---- text ----
shift_rows = "\n".join(f"| {r + 1} | {s[0]:+.1f} | {s[1]:+.1f} | {b0:.2f} | {a1:.2f} |"
                       for r, (s, b0, a1) in enumerate(zip(shifts, corr_before, corr_after)))
trace_rows = "\n".join(
    f"| {r + 1} | " + " | ".join(f"{v:.2f}" for v in trace[one, r]) +
    f" | {call[one, r] + 1} | {trace[one, r].max() / trace[one, r].sum():.2f} |" for r in range(4))
word = "-".join(str(c + 1) for c in call[one])
variant_rows = "\n".join(f"| {l} | {g} of {n} | {k} | {kg} |" for l, g, k, kg in variants)
cut_rows = "\n".join(f"| {'none' if c == 0 else c} | {k} | {kl} | {100 * kl / k:.0f}% |" for c, k, kl in cuts)
thr_rows = "\n".join(f"| {t} | {p} | {g} | {q} |" for t, p, g, q in thresholds)
top = ", ".join(f"{g} {c}" for g, c in counts)

(OUT / "iss.md").write_text(f"""This runs on real images: a small crop, {H} by {W} pixels, of human breast cancer tissue from an [in situ sequencing](15-in-situ-sequencing.html) study[@ke2013], as distributed for testing the starfish package[@axelrod2021]. There are 4 rounds of 4 colours, one reference image showing all spots, and a list of {N_CODES} gene barcodes. The script is `examples/09_register_detect_decode.py`; it is written for teaching and does not reproduce the study's or the package's analysis.

**1. Register.** Each round is compared with the reference image, and the shift that best matches them is found from their cross-correlation.

| Round | Shift down (pixels) | Shift right (pixels) | Correlation with reference before | After |
| --- | --- | --- | --- | --- |
{shift_rows}

<figure><img src="assets/img/iss-registration.png" alt="Left: reference spots in magenta and round 1 spots in green are displaced from each other. Right: after shifting they overlap and appear white" loading="lazy"><figcaption>Reference spots in magenta, round 1 in green; white where they coincide. Computed from the images of Ke and colleagues.</figcaption></figure>

The offsets are far larger than a spot. After shifting, {100 * (1 - common.mean()):.0f}% of the crop is not covered by every round, and spots there are set aside ({outside} of them).

**2. Remove background and find spots.** A [[top-hat filter]] removes anything wider than a spot, such as the glow of the nuclei. Each image is then divided by its own bright end so the 16 are comparable. Spots are local peaks in a [[Laplacian of Gaussian]] filtered copy of the reference image: {n} spots.

**3. Decode.** For each spot, the brightest colour in each round gives a four-letter word. Here is one spot of middling quality:

| Round | Colour 1 | Colour 2 | Colour 3 | Colour 4 | Brightest | Brightest / sum |
| --- | --- | --- | --- | --- | --- | --- |
{trace_rows}

Its word is `{word}`, which the code book gives to **{genes[one]}**. Its quality, the worst of the last column, is {quality[one]:.2f}.

**4. Count.** Of {n} spots, {n_listed} give a word that belongs to a gene and {unused} do not. There are {N_WORDS} possible words and {N_CODES} are used.

<figure><img src="assets/img/iss-spots.png" alt="Left: the reference image with decoded spots marked by quality and by whether the word is a listed gene. Right: histogram of quality in which unused words are concentrated at low values" loading="lazy"><figcaption>Computed from the images of Ke and colleagues. The shaded strip is not covered by every round.</figcaption></figure>

| Quality cut-off | Spots kept | Of which a listed gene | Share |
| --- | --- | --- | --- |
{cut_rows}

Most frequent genes among spots kept at 0.5: {top}.

**5. Is this better than chance?** Decoding {len(random_pos):,} random positions the same way gives a listed gene {100 * random_listed:.0f}% of the time, and {100 * random_pass:.0f}% of them pass the 0.5 cut-off. A word chosen blindly would be listed `{N_CODES} / {N_WORDS}` = {100 * N_CODES / N_WORDS:.0f}% of the time. Real spots do far better, so the decoding is reading something.

**6. What each step was worth.** Same {n} positions, one thing changed at a time:

| Version | Listed gene | Spots with quality 0.5 or more | Of those, listed |
| --- | --- | --- | --- |
{variant_rows}

Without registration almost nothing decodes. Without background removal most words still match a gene, but the glow raises every colour and no spot reaches 0.5. Reading a single pixel did better here than the 3 by 3 window, so a wider window is not automatically safer.

**7. The spot threshold is a choice too.**

| Peak threshold | Spots found | Listed gene | Listed with quality 0.5 or more |
| --- | --- | --- | --- |
{thr_rows}

**What this does not show.**

- There is no answer key. A listed word is not proof of a correct call.
- If junk spots landed evenly on all words, {unused} unused words would imply about {junk_on_listed:.0f} junk spots hiding among the {n_listed} gene calls. Real errors are not even, so treat this as a rough guide.
- No unused word among the spots kept at 0.5 does not mean an error rate of zero: the numbers are small.
- This code book is not error correcting. {dist[1]} pairs of barcodes differ in only one round, so one misread there turns one gene into another without any warning.
- It is one tiny crop with shifts only: no rotation, stretching or tile stitching was needed or tried.
""", encoding="utf-8", newline="\n")

print("codes", N_CODES, dict(dist))
print("shifts", np.round(shifts, 2).tolist(), "uncovered", 1 - common.mean(), "outside", outside)
print("spots", n, "listed", n_listed, "variants", variants)
print("cuts", cuts, "thresholds", thresholds, "random", random_listed, random_pass, counts, genes[one], word)
