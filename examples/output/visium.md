This was run on one real section, number 151673 of the cortex study described above[@maynard2021]. The script is `examples/04_visium_qc_clustering.py` (Python, using Scanpy). It needs three files downloaded from the study's own hosting; they stay on your machine.

**1. Load.** The count table has 3,639 spots under tissue and 33,538 genes. The authors also drew the cortical layers by hand, and 3,611 spots carry one of those labels. That gives something to check the computer against.

**2. Quality control.** The median spot has 4,120 UMIs, 2,113 genes and 16.7% of counts from mitochondrial genes. Genes seen in fewer than 3 spots are dropped, leaving 19,151. No spot is removed.

<figure><img src="assets/img/visium-qc.png" alt="Three maps of one cortex section showing UMIs per spot, genes per spot and mitochondrial percentage, each varying in bands across the tissue" loading="lazy"><figcaption>Quality measures drawn on the tissue. Computed from the data of Maynard and colleagues.</figcaption></figure>

Look at the maps before setting any cut-off. The totals differ between layers, so a single threshold on UMIs would remove more spots from some layers than others:

| Layer | Spots | Median UMIs per spot |
| --- | --- | --- |
| L1 | 273 | 1,711 |
| L2 | 253 | 4,873 |
| L3 | 989 | 5,547 |
| L4 | 218 | 4,924 |
| L5 | 673 | 4,748 |
| L6 | 692 | 3,435 |
| WM | 513 | 3,404 |

**3. Cluster.** Counts are scaled to the same total per spot and log transformed; the 2,000 most variable genes are reduced to 30 principal components; spots with similar components are linked and grouped by the Leiden method. This uses no positions at all. A second run first averages each spot's components with those of its 18 nearest spots.

```python
sc.pp.normalize_total(adata, target_sum=1e4)
sc.pp.log1p(adata)
sc.pp.highly_variable_genes(adata, n_top_genes=2000)
variable = adata[:, adata.var["highly_variable"]].copy()
sc.pp.scale(variable, max_value=10)
sc.pp.pca(variable, n_comps=30)
smoothed = variable.obsm["X_pca"][nearest_spots].mean(axis=1)
```

<figure><img src="assets/img/visium-clusters.png" alt="Six maps of the section. The hand-drawn layers form parallel bands; clusters from expression alone are speckled; clusters after neighbour averaging are smooth patches that do not follow the thin bands. MBP, PCP4 and SNAP25 expression are shown below" loading="lazy"><figcaption>Top: the hand-drawn layers and two computer groupings. Colours in the three panels are not matched to each other. Bottom: three genes. Computed from the data of Maynard and colleagues.</figcaption></figure>

**4. Score.** The adjusted Rand index compares two groupings of the same spots: 1 means identical, and about 0 means no better than chance. The two maps above, each with seven clusters, score 0.24 (expression only) and 0.17 (neighbour-averaged).

One map is one choice of settings. So each input was also clustered at eleven settings with five random seeds each, and runs with the same number of clusters were compared:

| Clusters found | Expression only: median score (range) | Neighbour-averaged: median score (range) |
| --- | --- | --- |
| 7 | 0.22 (0.21 to 0.24; 2 runs) | 0.19 (0.17 to 0.20; 4 runs) |
| 8 | 0.23 (0.23 to 0.24; 2 runs) | 0.22 (0.21 to 0.24; 3 runs) |
| 9 | 0.24 (0.22 to 0.25; 4 runs) | 0.25 (0.22 to 0.28; 3 runs) |
| 10 | 0.24 (0.23 to 0.25; 4 runs) | 0.25 (0.23 to 0.29; 6 runs) |
| 11 | 0.21 (0.20 to 0.22; 2 runs) | 0.29 (0.26 to 0.29; 3 runs) |

What this does and does not show:

- Agreement with the hand-drawn layers is modest in every run; the best of all runs scored 0.29.
- Averaging over neighbours has **no consistent effect** here. The difference in median score runs from -0.03 to +0.07 as the number of clusters changes. Anyone who tried one setting could have reported either that it helps or that it harms.
- Averaging also blurs real sharp edges and thin structures. Methods built for finding tissue domains use position more carefully than this simple average {{tag:general}}; none was tried here.
- Wanting seven clusters uses knowledge of the answer. On a new tissue you would not have it.
- This is one section from one person, and it says nothing about how methods rank in general.

**5. Check with genes.** MBP, a gene of the myelin around nerve fibres, averages highest in WM; PCP4 averages highest in L5. The study uses these as markers of white matter and layer 5[@maynard2021], so the labels, the genes and the image agree on the broad plan.
