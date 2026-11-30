This was run on a published table of measurements from colorectal cancer tissue microarrays[@schurch2020]: 258,385 cells from 140 tissue cores of 35 patients, each with the average intensity of every antibody. The data are shared under CC BY 4.0. The script is `examples/05_codex_phenotyping.py`; segmentation had already been done by the authors.

**1. Choose markers.** 17 antibodies that mark cell lineage are used. Markers of cell state, such as checkpoint proteins, are left out, because they would split one type into several.

**2. Transform.** Intensities are very skewed: most cells have little of most proteins and a few have a lot. Each value is passed through `arcsinh(x / 50)`, which behaves like a logarithm for large values, then each marker is shifted and scaled to mean 0 and standard deviation 1.

**3. Cluster and name.** A random 30,000 cells are linked to their nearest neighbours and grouped by the Leiden method. Each cluster is named by a written rule: the type whose best marker has the highest average, if that average is at least 0.8; otherwise it stays unnamed.

```python
z = zscore(np.arcsinh(raw / 50))
sc.pp.neighbors(a, use_rep="X", n_neighbors=15)
sc.tl.leiden(a, resolution=1.0)
scores = {type: means[markers].max(axis=1) for type, markers in TYPES.items()}
```

<figure><img src="assets/img/codex-heatmap.png" alt="A grid with one row per cluster and one column per antibody; each named cluster is bright in the antibodies for its type" loading="lazy"><figcaption>Average marker level in each cluster, with the number of cells. Check the names against this grid, not the other way round. Computed from the data of Schürch and colleagues.</figcaption></figure>

**4. Read the grid and correct the rule.** The first version of the rule named a large cluster "plasma cells" because its best marker was CD138. The grid shows that the same cluster is also high in cytokeratin and MUC-1, which mark epithelium, and CD138 occurs on epithelial cells too {{tag:general}}. Of 2,201 compared cells first called plasma cells, the authors had 702 as tumour. A second rule was added to catch this. Agreement went from 54% to 55%. The rule was changed **after** seeing the result, which is normal in cell typing and must be reported.

**5. Compare with the authors.** The authors labelled every cell, by clustering followed by manual curation. After collapsing their labels to the same broad types, the two agree for 55% of the compared cells; 14% of all cells here fall in unnamed clusters.

| Type | Cells in authors' labels | Cells named here | Authors' cells found here | Cells named here that authors agree with |
| --- | --- | --- | --- | --- |
| tumour / epithelium | 5,513 | 4,462 | 52% | 65% |
| T cells | 4,541 | 4,738 | 69% | 66% |
| B cells | 1,502 | 1,784 | 73% | 61% |
| plasma cells | 982 | 569 | 9% | 15% |
| macrophages | 4,993 | 2,488 | 39% | 79% |
| granulocytes | 2,630 | 1,590 | 38% | 63% |
| smooth muscle | 3,190 | 3,720 | 75% | 64% |
| vasculature | 1,311 | 2,683 | 86% | 42% |

Best recovered: vasculature (86%). Worst: plasma cells (9%). This agreement is **not** a measure of correctness: both labellings come from the same intensities, and the authors' version had manual review that this one lacks.

<figure><img src="assets/img/codex-core.png" alt="Two tissue cores, each mapped twice. In the typical core the two maps share much of their pattern with many local differences. In the hard core, a tumour region in the authors' map is missing from this example's map" loading="lazy"><figcaption>Every cell of two cores. Top: a core whose agreement is close to the median of 56%. Bottom: a core with many cell types where the method fails visibly. Each cell here takes the name of the closest cluster average. Grey cells are unnamed, or have a label that was not compared.</figcaption></figure>

Look at the lower pair. The authors mark a tumour region that this analysis almost entirely misses: it names only 1% of those cells as epithelium. Their average z-scores for the three epithelial markers are Cytokeratin -0.2, CDX2 -0.1, MUC-1 -0.5, none above the dataset average, so no marker rule could call them. The authors' dataset description says their labels also drew on cell shape and position in the tissue[@schurch2020data]. A table of average intensities has lost the first and was not used here for the second. Always look at maps and images, not only at a percentage.

**6. Change the analysis and see what moves.** The same steps with a different transform and three random seeds:

| Transform | Agreement with authors | Adjusted Rand index |
| --- | --- | --- |
| arcsinh, then z-score | 55% to 58% | 0.30 to 0.33 |
| z-score only | 53% to 56% | 0.30 to 0.35 |
| log, then z-score | 32% to 38% | 0.12 to 0.14 |

Report such a table with any cell typing. A type that appears under one transform and vanishes under another needs a closer look at the images.
