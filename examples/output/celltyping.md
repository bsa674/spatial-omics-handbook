The data are imaged cells from the preoptic region of one female mouse's hypothalamus[@moffitt2018]: 73,655 cells in 12 sections, measured by [MERFISH](14-merfish.html), as distributed by Squidpy[@palla2022squidpy]. The 5 blank barcodes are removed, leaving 156 genes. The authors' cell classes come with the data. **Those classes were themselves derived from these measurements**, so they are a careful reference, not an independent truth; 9,282 cells are marked ambiguous and left out of the scores. The script is `examples/12_clustering_cell_typing.py`.

### 1. How many clusters?

Cells are described by 30 principal components, linked to their 15 nearest neighbours and grouped by Leiden at four settings of its resolution, three random seeds each. Agreement is the adjusted Rand index (1 = identical, about 0 = chance).

| Resolution | Clusters | Agreement between seeds | Agreement with the authors' classes |
| --- | --- | --- | --- |
| 0.2 | 10 to 12 | 0.74 | 0.70 |
| 0.5 | 16 to 18 | 0.72 | 0.51 |
| 1.0 | 25 to 29 | 0.78 | 0.35 |
| 2.0 | 40 to 43 | 0.76 | 0.25 |

The number of clusters runs from 10 to 43 on one dataset, chosen by one setting. Changing only the random seed does not give identical groups.

### 2. Three ways to name cells

Sections are split in turn: every other one is the **reference** with known classes, the rest are **queries** (32,301 cells).

| Method | Cells given a name | Correct, of all cells | Average recall over classes |
| --- | --- | --- | --- |
| Marker genes and a threshold | 85% | 66% | 82% |
| Closest average profile in the reference | 100% | 89% | 92% |
| 15 most similar reference cells | 100% | 95% | 92% |

| Class | Query cells | Markers | Average profile | Neighbours |
| --- | --- | --- | --- | --- |
| Excitatory | 5,451 | 70% | 85% | 85% |
| Inhibitory | 12,404 | 40% | 85% | 97% |
| Astrocyte | 4,292 | 86% | 97% | 98% |
| OD Mature | 3,842 | 92% | 100% | 99% |
| OD Immature | 1,310 | 94% | 94% | 90% |
| Endothelial | 2,950 | 75% | 86% | 96% |
| Ependymal | 931 | 96% | 99% | 97% |
| Microglia | 756 | 94% | 84% | 87% |
| Pericytes | 365 | 90% | 94% | 81% |

<figure><img src="assets/img/celltyping-maps.png" alt="One section drawn three times: the authors' cell classes, unsupervised clusters and marker-gene calls, showing broadly similar spatial patterns with some unassigned cells in the third" loading="lazy"><figcaption>One query section. Cluster colours are not matched to class colours. Computed from the data of Moffitt and colleagues.</figcaption></figure>

The marker rule here is deliberately crude: one or two genes per class and one cut-off. The reference methods do better partly because the reference was named by the same people from the same experiment, which is the easiest case there is.

### 3. A type the reference lacks

Microglia are now removed from the reference. The method still names every query microglial cell: Inhibitory 38%, OD Mature 21%, Astrocyte 20%.

<figure><img src="assets/img/celltyping-unknown.png" alt="Two distributions of neighbour agreement: cells of known types mostly near complete agreement, microglia spread more widely but overlapping" loading="lazy"><figcaption>Computed from the data of Moffitt and colleagues.</figcaption></figure>

Many get a confident wrong name: 31% of them have all 15 neighbours agreeing. Could low agreement flag the rest as unknown?

| Reject if agreement is | Microglia flagged | Other cells flagged too |
| --- | --- | --- |
| below 0.6 | 26% | 2% |
| below 0.8 | 48% | 9% |
| below 1.0 | 69% | 30% |

A threshold helps and does not solve it: whatever level catches more of the unknown cells also discards known ones.

### 4. Clusters of nothing

Now 3,000 imaginary cells are simulated, every one drawn from the same distribution, so there are **no types at all**. {{tag:teach}} Leiden still returns 20 clusters.

| Test | Gene and cluster pairs "significant" after correction | Smallest p-value |
| --- | --- | --- |
| Markers tested on the data used to cluster | 125 of 3,120 | 5e-87 |
| Counts split in two: cluster on one half, test on the other | 0 of 3,120 | 3e-04 |

The test is a rank-sum test. Testing differences between groups that were built to differ guarantees small p-values. Splitting the counts first[@neufeld2024] removes the effect in this simulation. The choice of test matters too: a t-test on the split data still reported 22 pairs, which on inspection were rare genes with no counts at all in one group, where that test's assumptions fail.

**What this does not show.**

- One mouse, one brain region, one panel chosen to separate these very types.
- The reference and queries are from the same experiment. A reference from another laboratory, technology or species would be harder.
- No dedicated cell typing package was run, so nothing here ranks tools.
- Count splitting rests on assumptions about the counts that hold exactly in this simulation and only approximately in real data.
