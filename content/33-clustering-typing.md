# Clustering and cell typing

<p class="lede">To ask what lives where, each cell or spot needs a name. Names usually come from grouping similar measurements, or from comparing them with a reference that already has names. Both give an answer every time, including when they should not.</p>

<p class="meta">Chapter 33. Reading time about 11 minutes. Helpful first: [single-cell omics](07-single-cell.html), [segmentation](31-segmentation.html) and [quality control](32-qc-normalisation.html).</p>

## What you will be able to do

- Describe graph-based clustering and the choices that shape its result.
- Compare naming by marker genes with naming from a reference.
- Say why a label can be confident and wrong.
- Avoid testing clusters on the data that made them.
- Report cell types so that others can judge them.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or simulated numbers.

## Three words that are not the same

- A [[clustering|cluster]] is a group the algorithm found in the numbers.
- A **cell type** is a biological claim about what a cell is.
- A **cell state** is what a cell is doing now, such as dividing or responding to stress.

A cluster may be a type, a state, a mixture, or an artefact of depth, batch or [[segmentation]]. {{tag:general}}

{{include:33-clustering-typing-routes}}

## Clustering

The usual chain is: normalise, keep informative genes, reduce to a few tens of components, link each cell to its nearest neighbours, and find densely linked groups in that graph. The **Leiden** algorithm is widely used for the last step; it was designed to avoid badly connected groups that its predecessor, Louvain, could produce[@traag2019].

Choices that change the result {{tag:general}}:

| Choice | Effect |
| --- | --- |
| Which genes and how many components | What counts as "similar" |
| Number of neighbours | Small values favour small groups |
| [[resolution parameter|Resolution]] | Higher values give more clusters |
| Random seed | Borderline cells can move |

There is no number of clusters that the data announce on their own. A 2019 review sets out why unsupervised clustering is hard, both to compute and to interpret[@kiselev2019]. Choose a level of detail that matches the question, show that the conclusion survives nearby settings, and say which settings you used. {{tag:general}}

Two-dimensional maps such as [[UMAP]] are pictures, not evidence. A 2023 study showed that squeezing high-dimensional data into two dimensions inevitably distorts it, and argued that common uses of such plots can mislead[@chari2023].

### Spatial position

Standard clustering ignores where cells are. Methods that use position find **tissue domains**, which is a different aim from finding cell types; see [chapter 36](36-domains-niches.html). {{tag:general}}

## Naming cells

**By hand, from markers.** Find genes high in each cluster and match them to known [[marker gene|marker genes]]. Transparent, slow, and dependent on the annotator. {{tag:general}}

**From a reference.** Transfer labels from an annotated data set to yours. SingleR, introduced for single-cell data with bulk reference profiles, is one such tool[@aran2019]. A 2019 benchmark of 22 classifiers on single-cell data found that most did well, with lower accuracy for complex data with overlapping or fine-grained classes; a general-purpose support vector machine did best overall[@abdelaal2019].

**For targeted imaging panels,** probabilistic methods use reference profiles for the measured genes; pciSeq assigns molecules to cells and cells to types together[@qian2020].

A tutorial on annotation recommends three steps: automatic annotation where possible, manual annotation, then verification[@clarke2021].

### What can go wrong in space

- A small gene panel may not contain what separates two types. {{tag:general}}
- Molecules from neighbours give cells mixed profiles ([chapter 31](31-segmentation.html)). {{tag:general}}
- A reference from dissociated cells may lack fragile types, or come from another condition. {{tag:general}}
- Spots covering several cells have no single type; that calls for [deconvolution](34-deconvolution.html). {{tag:general}}

## Testing clusters on themselves

Clustering splits cells so that groups differ. Testing afterwards whether they differ, on the same numbers, is circular: p-values come out small whether or not the groups are real. One proposed remedy is **count splitting**: divide each count at random into two parts, find groups with one, test with the other[@neufeld2024].

Marker genes ranked this way are still useful for *describing* a cluster. Their p-values are not evidence that the cluster exists. {{tag:general}}

## Worked example: 73,655 imaged cells

{{example:celltyping}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-py python examples/12_clustering_cell_typing.py
conda run --no-capture-output -n spatial-py node build.mjs
```

Running the script replaces the results shown above with yours after the rebuild. The results as first published are saved in `examples/output_original/`. Some sentences in the results and elsewhere in the chapter quote the original numbers or settings and will not change by themselves.

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| components `30` (68) | 30 | more or fewer components |
| `n_neighbors` (74) | 15 | a coarser or finer graph |
| resolution list (80) | 0.2, 0.5, 1, 2 | how the number of clusters moves |
| `MARKERS` (95) | one or two genes per class | whether better markers narrow the gap to the reference methods |
| marker cut `1.0` (103) | 1.0 | more cells named against more wrong names |
| `k` (113) | 15 | the number of reference neighbours that vote |
| `gone` (136) | Microglia | removing a different class from the reference |
| simulated cells `3000` (148) | 3000 | how many clusters appear in data with no types |

- Edit `examples/12_clustering_cell_typing.py`.
- Keep 0.5 in the resolution list: the map uses it.

## Reporting cell types

State the software and version; genes used; clustering settings; the reference and where it came from; the markers supporting each name; how many cells were left unnamed; and what was checked on the tissue image. Use "unknown" or a broad name when the evidence is thin. {{tag:general}}

<details class="deeper"><summary>Go deeper: comparing two groupings, and rare types</summary>

The adjusted Rand index looks at every pair of cells and asks whether two groupings agree that the pair belongs together or apart, then corrects for agreement expected by chance. It is dominated by large groups, and it falls when one grouping is simply finer than the other, even if the finer one nests neatly inside. That is one reason it drops as resolution rises in the example. {{tag:general}}

Overall accuracy hides rare types: a method that misses all of a 1% population can still be 99% correct. Report results class by class, and average recall over classes. {{tag:general}}

</details>

## Common confusions

- **A cluster is not a cell type.**
- **More clusters is not more discovery.**
- **A confident label is only confident among the choices offered.**
- **High accuracy against labels made from the same data is expected.**
- **A UMAP distance is not a biological distance.**

## Check yourself

<details class="answer"><summary>You double the resolution and get twice as many clusters. Have you found new types?</summary>

Not by that alone. Resolution sets how finely the graph is cut. New types need support such as distinct markers, reproducibility in other samples and a sensible place in the tissue.

</details>

<details class="answer"><summary>A reference has no mast cells. Your tissue does. What will a nearest-reference method call them?</summary>

Whatever reference type is closest, possibly with high confidence, unless the method has a way to say "none of these".

</details>

<details class="answer"><summary>Why are marker p-values between Leiden clusters not to be trusted as tests?</summary>

The groups were chosen to differ in those genes, so small p-values are built in.

</details>

<details class="answer"><summary>A method is 95% accurate but finds none of a 2% population. Is that good?</summary>

Only if that population does not matter to the question. Look at recall for each class.

</details>

## What is not covered or not verified here

- The tables of choices and spatial pitfalls and much of the advice are standard knowledge not checked against a source.
- The review, benchmark, tutorial, SingleR, count splitting, Leiden and embedding papers were checked by abstract only.
- No benchmark of cell typing methods on spatial data is cited.
- Foundation models and image-based typing are covered in [chapter 39](39-integration-histology.html).
- The worked example uses one animal and no dedicated cell typing package.

## References

{{references}}
