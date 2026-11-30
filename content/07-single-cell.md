# Single-cell omics

<p class="lede">A piece of tissue is a mixture of many kinds of cell, and measuring it all at once gives only an average. Single-cell methods measure each cell separately. Most of them first take the tissue apart, which is why they cannot say where any cell was.</p>

<p class="meta">Chapter 7. Reading time about 12 minutes. Helpful first: <a href="04-molecules.html">the molecules</a> and <a href="06-sequencing.html">sequencing and barcodes</a>. <a href="08-maths.html">Chapter 8</a> explains the maths used here.</p>

## What you will be able to do

- Describe how droplet single-cell RNA sequencing turns a tissue into a table of counts.
- Name the usual quality checks and say what each can and cannot tell you.
- Follow the analysis chain from normalisation to clusters and cell type names.
- Read a UMAP plot without taking its distances too seriously.
- Say what dissociation loses, and why spatial methods are needed.

**Evidence labels.** A numbered superscript points to the reference list, which says how each source was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

{{include:07-single-cell-scene}}

## The idea: one profile for each cell

Suppose a tissue sample is 90% one cell type and 10% another. A bulk measurement, which grinds everything up together, reports one mixed value for each gene. A gene switched on strongly in the rare cells looks the same as a gene switched on weakly in all of them. {{tag:teach}}

[[Single-cell RNA sequencing]] (scRNA-seq) avoids this by recording which cell each RNA molecule came from. The word **omics** here means that thousands of genes are measured at once instead of a chosen few {{tag:general}}.

## Droplet sequencing, step by step

{{include:07-single-cell-flow}}

**1. Take the tissue apart.** [[Dissociation]] uses enzymes and mechanical force to produce a suspension of single cells {{tag:general}}. Some workflows isolate nuclei instead, which is called single-nucleus RNA sequencing.

**2. Put one cell in one droplet.** A microfluidic chip, a device with channels narrower than a hair, mixes the suspension with oil to make [[droplet|droplets]]. Many droplets receive a bead carrying DNA primers. Two methods published together in 2015, Drop-seq and inDrop, showed this idea at the scale of thousands of cells[@macosko2015;@klein2015]. Drop-seq analysed 44,808 mouse retina cells and found 39 populations that differed in gene expression[@macosko2015].

**3. Label every molecule.** All primers on one bead carry the same [[cell barcode]], and different beads carry different ones. Each primer also carries a [[UMI]], a random tag that is different from primer to primer. The cell's RNA binds the primers and is copied into DNA {{tag:general}}.

**4. Pool, amplify, sequence.** The droplets are broken, everything is pooled into one [[library]], copied many times and sequenced {{tag:general}}.

**5. Count.** Each read now says three things: which cell (barcode), which original molecule (UMI) and which gene (the RNA sequence). Reads with the same three values are copies and are counted once. {{tag:general}}

A later commercial system encapsulated up to eight samples in about six minutes and reported capturing about half of the cells loaded[@zheng2017]. Capturing a cell is not the same as capturing all its RNA: only a fraction of each cell's molecules ends up counted {{tag:general}}.

Why not one cell per droplet every time? Cells arrive at random. To keep two cells from sharing a droplet, the suspension is run dilute, so most droplets contain no cell at all. Some [[doublet|doublets]] still happen, and loading more cells makes them more frequent[@luecken2019].

## The count matrix

The result is a [[count matrix]]. Here is a tiny invented one. {{tag:teach}}

| Cell | Gene A | Gene B | Gene C | Gene D | Total |
| --- | --- | --- | --- | --- | --- |
| cell 1 | 12 | 0 | 1 | 0 | 13 |
| cell 2 | 30 | 0 | 2 | 1 | 33 |
| cell 3 | 0 | 9 | 0 | 4 | 13 |
| cell 4 | 0 | 0 | 0 | 1 | 1 |

Real matrices have thousands to millions of cells and tens of thousands of genes, and most entries are zero. A zero means "not detected", which is not the same as "not expressed". {{tag:general}}

Already you can see the questions ahead. Cells 1 and 2 have similar proportions but different totals. Cell 4 has almost nothing and may not be a healthy cell.

## Quality control

[[Quality control]] removes barcodes that probably do not represent one intact cell. Three numbers are commonly examined for each barcode[@luecken2019]:

| Number | An unusual value may mean | But it may also mean |
| --- | --- | --- |
| Total counts | Very low: empty or damaged. Very high: doublet | A small quiet cell, or a large active one |
| Number of genes detected | The same as for total counts | A specialised cell that makes few kinds of RNA |
| Share of counts from mitochondrial genes | High: a broken cell that lost its cytoplasmic RNA | A cell that relies heavily on respiration |

The tutorial by Luecken and Theis advises judging these numbers together rather than one at a time, because each can have a biological explanation, and warns against adjusting thresholds to make a later statistical test come out better[@luecken2019].

Two further contaminants matter. [[Ambient RNA]] released by dead cells is carried into droplets and adds a faint background of other cells' genes. Doublets can look like a new intermediate cell type. Software exists to detect both {{tag:general}}.

## Normalisation

Cells differ in total counts partly for technical reasons. [[Normalisation]] tries to remove that. The simplest recipe divides each count by the cell's total, multiplies by a fixed number, adds one and takes a logarithm:

`y = log(1 + count / cell_total × 10,000)`

For gene A, cell 1 gives `12 / 13 × 10,000 = 9,231` and cell 2 gives `30 / 33 × 10,000 = 9,091`. The two cells now look alike, as their proportions suggested. For cell 4, one single molecule of gene D becomes 10,000, a good reason to have filtered it first. {{tag:teach}}

This recipe assumes that all cells started with the same amount of RNA and that differences in totals come only from sampling[@luecken2019]. That assumption can be wrong. Other methods model the counts statistically, for example by using the residuals of a negative binomial regression, meaning how far each count sits from what sequencing depth alone predicts[@hafemeister2019]. A benchmark comparing four families of transformation found that the simple logarithm with an added pseudo-count, followed by principal component analysis, did as well as or better than the more elaborate alternatives in its tests[@ahlmanneltze2023]. [Chapter 8](08-maths.html) explains these terms.

## Choosing genes and compressing them

Many genes carry little information about differences between cells. Analyses therefore usually keep only the [[highly variable genes]] (HVGs), those that vary more than expected for their average level, typically between 1,000 and 5,000 of them[@luecken2019]. Genes outside that set are not gone: they can still be examined later.

Next comes [[principal component analysis]] (PCA). It builds new axes, each a weighted mix of genes, ordered so that the first captures the most variation, the second the next most, and so on. Keeping perhaps 10 to 50 of them shrinks the data and removes some noise {{tag:general}}.

## Neighbour graph and clusters

Using the principal components, each cell is linked to its most similar cells, giving a [[k-nearest-neighbour graph]]. "Near" here means similar in gene expression. It has nothing to do with distance in the tissue. {{tag:general}}

[[Clustering]] then looks for groups that are densely linked inside and sparsely linked to the rest. A widely used family of methods does this by community detection. The Louvain algorithm can return communities that are badly connected or even disconnected; the Leiden algorithm was introduced to guarantee connected communities[@traag2019]. That study tested general networks, not specifically cells.

Clustering has a **resolution** setting. Turn it up and you get more, smaller clusters. No setting is the true one: the number of clusters is partly your choice. {{tag:general}}

## UMAP and its limits

[[UMAP]] squeezes the neighbour structure into two dimensions so that people can look at it. A comparison on mass cytometry and single-cell RNA data found it fast, reproducible and good at organising cell clusters relative to five other tools[@becht2019].

The picture is still a heavy distortion. Chari and Pachter showed that reducing hundreds or thousands of dimensions to two necessarily distorts the data considerably, and argued that such plots mislead when used for exploratory conclusions[@chari2023].

| It is reasonable to | It is risky to |
| --- | --- |
| Use the plot to look for batch effects or obvious problems | Read the distance between two islands as how different they are |
| Colour it by a gene or a label to get oriented | Read island size or density as cell number or variability |
| Check a claim made from the full data | Infer a developmental path from the shape alone |

Cluster on the neighbour graph, not on the two-dimensional coordinates. Note also that a UMAP is not a map of the tissue, although it is often mistaken for one by newcomers. {{tag:general}}

## Annotation: giving clusters names

[[Annotation]] attaches biology to clusters. Two common routes {{tag:general}}:

1. **By [[marker gene|marker genes]].** Find genes that are high in a cluster compared with the rest, and match them to what is known. A cluster rich in `CD3E` is a candidate for T cells.
2. **By reference.** Compare each cell with a labelled dataset and transfer the labels.

Both can fail quietly. A reference that lacks a cell type will force those cells into the nearest available label. Markers learned in healthy tissue may not hold in disease. Treat names as hypotheses and, where it matters, check them with an independent measurement such as staining. {{tag:general}}

## What dissociation costs

Taking tissue apart is not neutral.

- **Cells react.** Dissociation can itself switch on genes in some cell subpopulations[@vandenbrink2017]. In mouse kidney, digestion on ice avoided the stress response seen with digestion at 37 °C[@denisenko2020].
- **Some cells go missing.** In the same kidney study, some cell types were more abundant after cold digestion and others after warm. Freezing the dissociated cells caused a major loss of epithelial cell types, and single-nucleus libraries under-represented T, B and NK lymphocytes[@denisenko2020]. These findings belong to that tissue and those protocols.
- **Position is lost.** The suspension keeps no record of neighbours, layers, vessels or the edge of a tumour. The cell barcode identifies a droplet, not a place. {{tag:general}}

So the proportions of cell types in a single-cell dataset need not match those in the tissue. Spatial methods keep position, usually at the price of fewer genes, fewer molecules per cell or less clean assignment of molecules to cells {{tag:general}}. The two are often combined: single-cell data supplies detailed cell type definitions, which are then located in tissue (chapters 33 and 34).

## Two relatives, briefly

**Single-cell ATAC-seq** measures [[chromatin accessibility]] instead of RNA. An enzyme called a transposase inserts sequencing adapters into open DNA. An early version used a microfluidic platform to profile single cells, and the summed profiles of hundreds of cells closely resembled those from bulk samples[@buenrostro2015]. Per cell the data are very sparse, because there are only two copies of most DNA positions to sample {{tag:general}}.

**CITE-seq** measures surface proteins and RNA in the same cell. Each [[antibody]] carries a short DNA tag that says which protein it recognises, so the sequencer counts the tags alongside the RNA[@stoeckius2017]. Only proteins for which you chose antibodies are seen.

<details class="deeper"><summary>Go deeper: how likely is a doublet?</summary>

If cells enter droplets independently and at random, the number per droplet follows a Poisson distribution (chapter 8). Suppose the average is 0.1 cells per droplet. {{tag:teach}}

- No cell: `exp(-0.1) = 0.905`
- Exactly one: `0.1 × 0.905 = 0.0905`
- Two or more: `1 - 0.905 - 0.0905 = 0.0047`

Among droplets that contain any cell, the share with two or more is `0.0047 / 0.095 = about 5%`. Halving the loading to 0.05 roughly halves that share, but also halves the number of cells obtained per run. Real instruments need their own measured doublet rates, since cells can stick together.
</details>

## Common confusions

- **A UMAP is not a tissue image.** Its axes are not directions in space.
- **A zero is not proof of absence.** The molecule may simply not have been captured.
- **A cluster is not automatically a cell type.** It may reflect stress, cell cycle, batch or doublets.
- **Many cells are not many replicates.** Replicates are individual animals or patients (chapter 8).
- **"Single cell" does not mean complete.** Only part of each cell's RNA is counted, and not all cells survive.

## Check yourself

<details class="answer"><summary>1. Why does each primer carry both a cell barcode and a UMI?</summary>

The barcode says which cell the molecule came from. The UMI says which original molecule it was, so that the many copies made during amplification are counted once.
</details>

<details class="answer"><summary>2. A barcode has few counts and mostly mitochondrial genes. What is the likely explanation, and what is another?</summary>

Likely a damaged cell whose cytoplasmic RNA leaked out. But some cell types depend heavily on respiration, so check several measures and the tissue's biology before removing them.
</details>

<details class="answer"><summary>3. Two clusters sit far apart on a UMAP. Are they very different?</summary>

You cannot tell from the plot. Compare them in the gene or principal component space, and look at which genes differ.
</details>

<details class="answer"><summary>4. A tumour sample yields few fibroblasts. Does the tumour contain few?</summary>

Not necessarily. Some cells are hard to release or fragile. Compare with staining or a spatial method on the same tissue.
</details>

<details class="answer"><summary>5. Which method would you use to find where a rare cell type sits?</summary>

A spatial method. Single-cell sequencing can define the cell type and its markers, but not its location.
</details>

## What is not covered or not verified here

- Plate-based methods, in which cells are sorted into wells, are left out.
- The dissociation-induced gene expression report has no abstract in PubMed; only its title and record were checked.
- Most other sources were checked at abstract level. The reference list says so for each.
- Statements on doublet software, ambient RNA tools, annotation and the number of principal components are general background.
- Specific software settings and current vendor specifications are deliberately omitted.

## References

{{references}}
