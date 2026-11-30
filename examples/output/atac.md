This was run on one real section from the spatial ATAC-seq study[@deng2022atac]: a 21-day-old mouse brain, 20 µm pixels, GEO sample GSM6043256[@deng2022atacdata]. The script is `examples/07_spatial_atac.R` (R, using only the Matrix and irlba packages). It starts from the authors' fragment file, so alignment is already done. The data carry no explicit licence that was found, so they stay on your machine.

**1. Read the fragments.** Each line of the file is one unique DNA fragment: chromosome, start, end and pixel barcode. The file has 23,893,605 lines, and the pixel table lists 2,500 pixels under tissue.

**2. Quality control.** The median pixel has 7,646 unique fragments on chromosomes 1 to 19 and X, and 64% of those fragments are shorter than 147 bp, about the length of DNA wrapped around one nucleosome. Short fragments suggest cuts in open DNA between nucleosomes. The study reports a median of 7,647 fragments per pixel for this sample[@deng2022atac]; matching it shows the file was read as intended, not that the result is independently confirmed.

The mitochondrial share **cannot** be computed from this file: it has 0 lines for mitochondrial DNA, although the study reports 13% mitochondrial read pairs for this brain sample[@deng2022atac]. They seem to have been removed before the file was shared. Check what a processed file has already lost before drawing conclusions from it.

<figure><img src="assets/img/atac-qc.png" alt="Two square maps of the same section showing unique fragments and short-fragment percentage per pixel; the fragment map has straight bright lines" loading="lazy"><figcaption>Quality measures on the 50 by 50 grid of pixels. Computed from the data of Deng and colleagues.</figcaption></figure>

The fragment map shows bright and dim **lines** running straight across the square. The row with the most fragments has a median 3.8 times the section median, and the weakest 0.2 times; for columns the range is 0.6 to 1.5. Pixels in one line shared one barcode channel, and tissue does not usually change along perfectly straight one-pixel lines, so uneven flow or barcode efficiency is the likely cause.

A standard further check is **TSS enrichment**: how much more often cuts fall at the starts of genes than nearby. It needs a gene annotation, which this script does not load, so it was **not computed** here. Do not accept a real data set without it.

**3. Build a table.** The genome is cut into 5,000 bp tiles. For each pixel and tile, the entry is 1 if any cut fell there and 0 otherwise. That gives 503,543 tiles by 2,500 pixels, of which 1.8% of entries are 1. The 25,000 most often cut tiles are kept.

**4. Weight, reduce and group.** Tiles that are open in few pixels are given more weight (a method called TF-IDF), the table is reduced to 30 components, and pixels are grouped into six by k-means. The number six was chosen by hand. Component 1 tracked sequencing depth (correlation above 0.75) and was removed.

```r
w   <- Diagonal(x = n_pixels / rowSums(m)) %*% (m %*% Diagonal(x = 1 / colSums(m)))
w@x <- log1p(w@x * 1e4)
emb <- with(irlba(w, nv = 30), v %*% diag(d))
grp <- kmeans(emb / sqrt(rowSums(emb^2)), centers = 6, nstart = 50)$cluster
```

<figure><img src="assets/img/atac-clusters.png" alt="A square map of pixels marked by group, each group with its own colour and shape" loading="lazy"><figcaption>Groups found from accessibility alone. Positions were used only to draw the map. Computed from the data of Deng and colleagues.</figcaption></figure>

**5. Check the result.** The positions were never given to the method, so spatial order in the map is a test of sorts. Of all side-by-side pixel pairs, 46% fall in the same group; with the same group labels shuffled at random the figure is 17%. Order alone does not prove the groups are cell types: a technical gradient across the section would also look orderly. So compare the groups with depth:

| Group | Pixels | Median unique fragments | Median short fragments |
| --- | --- | --- | --- |
| 1 | 579 | 3,148 | 65% |
| 2 | 445 | 9,398 | 65% |
| 3 | 416 | 10,349 | 63% |
| 4 | 402 | 11,976 | 63% |
| 5 | 353 | 7,558 | 66% |
| 6 | 305 | 7,234 | 64% |

Cutting the pixels into six classes by fragment count alone gives an adjusted Rand index of 0.09 against these groups (1 means identical, about 0 means chance).

That overall figure hides one group. Group 1 has a median of 3,148 fragments, against 7,646 in the whole section, and 19% of neighbour pairs touching it stay within it (13% when shuffled). A shallow, scattered group like this is most safely read as **low-quality pixels**, not as a cell type or region. A fuller analysis would filter such pixels first and cluster again.

**6. Change the analysis and see what moves.**

| Version | Neighbour pairs in the same group | Adjusted Rand index against the map |
| --- | --- | --- |
| 5 kb tiles, 6 groups (the map above) | 46% | 1.00 |
| 5 kb tiles, top 100,000 | 50% | 0.69 |
| 20 kb tiles | 48% | 0.68 |
| 5 kb tiles, 4 groups | 63% | 0.53 |
| 5 kb tiles, 8 groups | 35% | 0.70 |

The groups are **not named** here. Naming them would need gene annotation, marker genes or a matched reference, and a check against histology.
