This uses one cortex section from each of three people[@maynard2021]: 151507, 151669 and 151673. The script is `examples/11_qc_normalisation_batch.py`. The hand-drawn layers are used only to score. Settings were fixed in advance.

### 1. One cut-off for everything?

| Section | Spots | Median UMIs | Median genes | Median mitochondrial share | Under 1,500 UMIs | Low outliers within the section |
| --- | --- | --- | --- | --- | --- | --- |
| 151507 | 4,226 | 2,464 | 1,384 | 18.0% | 803 | 233 |
| 151669 | 3,661 | 3,470 | 1,737 | 21.4% | 281 | 137 |
| 151673 | 3,639 | 4,120 | 2,113 | 16.7% | 181 | 159 |

<figure><img src="assets/img/batch-qc.png" alt="Three overlapping histograms of UMIs per spot, one per section, shifted relative to each other, with one dashed cut-off line" loading="lazy"><figcaption>Computed from the data of Maynard and colleagues.</figcaption></figure>

The last column marks spots more than three median absolute deviations below their own section's median, on a log scale. Now see *where* the removed spots are:

| Layer | Removed by the fixed cut-off | Removed by the within-section rule |
| --- | --- | --- |
| L1 | 53.6% | 18.5% |
| L2 | 0.9% | 0.4% |
| L3 | 7.1% | 3.4% |
| L4 | 3.3% | 1.9% |
| L5 | 1.6% | 0.7% |
| L6 | 5.5% | 3.4% |
| WM | 19.6% | 8.2% |

The fixed cut-off removes 54% of layer 1 and 0.9% of layer 2. Judging each section against itself removes fewer, but still not evenly. A cut-off on counts is not neutral about anatomy: compare the layers before applying one.

### 2. What normalisation changes

The three sections are pooled and reduced to 30 principal components in three ways. "Depth" below is the logarithm of each spot's total UMIs. "Same section" is the share of a spot's 30 nearest neighbours that come from its own section; perfect mixing would give about 0.34. "Layer accuracy" asks whether a spot's layer can be read from its nearest neighbours **in the other two people**.

| Preparation | Correlation of component 1 with depth | Strongest correlation of any component | Same section | Layer accuracy |
| --- | --- | --- | --- | --- |
| Log of raw counts | 0.93 | 0.93 (component 1) | 0.59 | 0.57 |
| Scaled to the same total, then log | 0.11 | 0.58 (component 4) | 0.57 | 0.51 |
| Analytic Pearson residuals | 0.08 | 0.45 (component 2) | 0.79 | 0.56 |

With raw counts the first component is almost entirely depth. Scaling to the same total takes depth out of that component, but it stays visible in later ones, and layer accuracy falls. A likely reason is that layers really differ in total counts, so some of what was removed was information. This is not an argument for skipping normalisation: accuracy here is one narrow test.

### 3. Batch correction

All start from the scaled and logged counts.

| Method | Same section | Layer accuracy | Layer accuracy, each layer weighted equally |
| --- | --- | --- | --- |
| No correction | 0.57 | 0.51 | 0.33 |
| Scale genes within each section | 0.49 | 0.50 | 0.32 |
| ComBat | 0.48 | 0.50 | 0.33 |
| Harmony | 0.36 | 0.49 | 0.31 |

Harmony (harmonypy 0.0.10) brings the sections close to full mixing, yet no method made layers easier to read across people. **Better mixing is not the same as better biology.**

<figure><img src="assets/img/batch-pca.png" alt="Eight scatter plots of the first two principal components for four methods, coloured by section in the top row and by layer in the bottom row" loading="lazy"><figcaption>Only the first two of 30 components are drawn, so mixing here need not match the table. Computed from the data of Maynard and colleagues.</figcaption></figure>

### 4. What if one section has something the others lack?

Layer 1 is now removed from two sections, leaving it only in 151673, as if one patient had a structure the others did not. Those spots make up 3% of the data. A good result keeps their neighbours mostly layer 1.

| Method | Neighbours of these spots that are also layer 1 | Neighbours from section 151673 |
| --- | --- | --- |
| No correction | 13% | 37% |
| Scale genes within each section | 17% | 47% |
| ComBat | 16% | 43% |
| Harmony | 8% | 24% |

Even without correction only 13% of these neighbours are layer 1 (blind choice would give 3%), so the spots were never well set apart, which limits what this test can show. Harmony lowered the figure to 8%: forcing sections to mix also mixed some of what only one of them had.

**What this does not show.**

- Three sections, one tissue, one technology and one setting per method: this does not rank the methods.
- Here "section" mixes up the person with everything done to that sample, so some of the removed difference may be real biology.
- The layers were drawn by hand from the same data and images, and layer prediction is only one thing one might want to preserve.
- Methods that use spatial position were not tried.
