"""Worked example 1: error-correcting barcodes, on SIMULATED molecules.

Builds a 16-bit, weight-4, distance-4 code, checks its properties, then simulates noisy readout
with 120 genes and 20 blank barcodes and estimates the error rate from the blanks.

Run:  python examples/01_barcode_decoding.py
"""
from itertools import combinations
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

OUT = Path(__file__).parent / "output"
OUT.mkdir(exist_ok=True)
N = 16
P10, P01 = 0.10, 0.04          # chance a 1 is read as 0, and a 0 as 1, per bit
N_GENES, N_BLANK, N_MOL = 120, 20, 200_000
rng = np.random.default_rng(0)

# 1. The code book: 4 ones in 16 positions, XOR of the occupied positions equal to zero.
book = np.array([[int(i in c) for i in range(N)]
                 for c in combinations(range(N), 4) if np.bitwise_xor.reduce(c) == 0])
dist = (book[:, None, :] != book[None, :, :]).sum(-1)
min_dist = dist[~np.eye(len(book), dtype=bool)].min()
triples = [t for w in book for t in combinations(np.flatnonzero(w), 3)]
print(f"barcodes: {len(book)}   minimum Hamming distance: {min_dist}")
print(f"3-bit subsets covered: {len(set(triples))} of {len(list(combinations(range(N), 3)))}, "
      f"each once: {len(triples) == len(set(triples))}")

# 2. Assign genes and blanks to random barcodes; give genes uneven abundance.
order = rng.permutation(len(book))
used = book[order[:N_GENES + N_BLANK]]          # rows 0..119 genes, 120..139 blanks
abundance = rng.lognormal(0, 1.2, N_GENES)
true_gene = rng.choice(N_GENES, N_MOL, p=abundance / abundance.sum())

# 3. Noisy readout.
sent = used[true_gene]
flip = rng.random(sent.shape) < np.where(sent == 1, P10, P01)
read = sent ^ flip


def decode(words, correct):
    """Index of the called barcode, or -1. Distance 1 is unique because min distance is 4."""
    d = (words[:, None, :] != used[None, :, :]).sum(-1)
    best = d.argmin(1)
    return np.where(d[np.arange(len(words)), best] <= (1 if correct else 0), best, -1)


results = {}
for label, correct in (("exact match only", False), ("with 1-bit correction", True)):
    call = np.concatenate([decode(chunk, correct) for chunk in np.array_split(read, 40)])
    called = call >= 0
    right = (call == true_gene) & called
    blank_calls = (call >= N_GENES).sum()
    gene_calls = ((call >= 0) & (call < N_GENES)).sum()
    # Misidentification estimate from blanks: mean calls per blank vs mean calls per gene.
    blank_ratio = (blank_calls / N_BLANK) / (gene_calls / N_GENES)
    true_error = 1 - right.sum() / called.sum()
    results[label] = (called.mean(), right.mean(), true_error, blank_ratio, np.bincount(call[called], minlength=len(used)))
    print(f"\n{label}")
    print(f"  molecules called:              {called.mean():6.1%}")
    print(f"  molecules called correctly:    {right.mean():6.1%}")
    print(f"  wrong among all calls (truth): {true_error:6.2%}")
    print(f"  blank-to-gene calls per code:  {blank_ratio:6.2%}   <- what an experiment can see")

# 4. Figure.
plt.style.use("dark_background")
plt.rcParams.update({"figure.facecolor": "#0b0f15", "axes.facecolor": "#0b0f15", "font.size": 11})
fig, (a, b) = plt.subplots(1, 2, figsize=(10, 4), layout="constrained")
labels = ["exact only", "1-bit corrected"]
x = np.arange(2)
a.bar(x - 0.18, [r[0] * 100 for r in results.values()], 0.36, color="#47d7ff", label="called")
a.bar(x + 0.18, [r[1] * 100 for r in results.values()], 0.36, color="#ffd84a", hatch="//", label="called correctly")
a.set_xticks(x, labels)
a.set_ylabel("% of simulated molecules")
a.legend(frameon=False)
a.set_title("How many molecules survive")
counts = results["with 1-bit correction"][4]
rank = np.argsort(-counts)
colour = np.where(rank >= N_GENES, "#ff6bd0", "#47d7ff")
b.bar(range(len(rank)), counts[rank], color=colour, width=1.0)
b.set_yscale("log")
b.set_xlabel("barcodes, sorted by count (pink = blank)")
b.set_ylabel("calls")
b.set_title("Blanks sit at the bottom")
for ax in (a, b):
    ax.spines[["top", "right"]].set_visible(False)
fig.savefig(OUT / "decoding.png", dpi=170)
print(f"\nfigure: {OUT / 'decoding.png'}")
