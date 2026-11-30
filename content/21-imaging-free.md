# Imaging-free methods

<p class="lede">Most spatial methods learn position with a microscope, or from a slide whose barcode positions were read under one. Another family gets position from molecular clues instead: which tags met which, or which expression profiles resemble known places. This chapter explains what such methods recover and how far to trust it.</p>

<p class="meta">Chapter 21. Reading time about 10 minutes. Helpful first: <a href="07-single-cell.html">single-cell omics</a> and <a href="18-spot-arrays.html">spot and bead arrays</a>.</p>

## What you will be able to do

- Explain how proximity between DNA tags can be turned into a picture.
- Describe how Slide-tags and sci-Space give dissociated nuclei a position.
- Explain computational mapping, with and without a reference.
- Separate measured positions from inferred ones.
- Say what is gained and lost, and how to test a reconstruction.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or illustrative numbers.

## Three different meanings of "imaging-free"

The label covers methods that are quite unlike one another.

| Family | Source of position | Is position measured? |
| --- | --- | --- |
| Proximity reconstruction | Which DNA tags became linked | Inferred from a physical measurement |
| Tagging before dissociation | Barcodes delivered to cells or nuclei in place | Measured, if the barcode positions are known |
| Computational mapping | Similarity of expression to a reference, or to neighbours | Predicted |

"Imaging-free" describes how coordinates are obtained. Some of these experiments still take a stained image for histology. {{tag:general}}

## DNA microscopy: a picture from who met whom

Imagine a crowd in the dark where each person can shake hands only with those nearby. If you collect a list of all handshakes, you can work out who stood near whom, and draw a rough floor plan. [[DNA microscopy]] does this with molecules.

In the first demonstration, each [[transcript]] in a sample was tagged with a random sequence, making each molecule unique. A second reaction in place copied the tagged molecules and joined copies from different molecules end to end, adding another random tag to mark each joining event. Copies spread by [[diffusion]], so nearby molecules joined more often. After sequencing, an algorithm turned the frequencies of joining into relative positions, and produced images of transcripts at cellular resolution together with their sequences[@weinstein2019].

{{include:21-imaging-free-network}}

Two points follow from the principle:

- The output is **relative**. A list of distances cannot say which way is up. A layout can be rotated, shifted or mirrored without changing any distance, so orientation needs outside information. {{tag:general}}
- Stretches with few molecules, such as gaps between cells, give few links, and the layout across them is poorly constrained. {{tag:general}}

{{include:21-imaging-free-scene}}

The 3D simulation shows the principle only. It counts the fewest links between every pair of points and lays them out to match, which is not the algorithm of any study cited here. {{tag:teach}}

A related theoretical study described how a surface covered in barcoded DNA colonies could be reconstructed from which neighbouring colonies fused, treating the data as a network and showing in simulation that images can be recovered from it[@hoffecker2019].

A later study extended DNA microscopy to three dimensions. A network of linked DNA barcodes was formed inside intact zebrafish embryos, and positions were inferred from roughly ten million molecules. The inferred images recapitulated the embryo's shape and known expression patterns[@qian2026].

## Building the array without imaging it

The same logic can locate the beads of a capture array. Instead of reading each bead's barcode under a microscope, molecules are allowed to diffuse between positions, and dimensionality reduction (compressing a large table of measurements into a few coordinates) is used to recover where each barcode was. The authors checked the results against positions obtained by imaging and reported high fidelity on areas up to centimetres across[@hu2026]. The attraction is that a laboratory without specialised imaging equipment can index large arrays.

<details class="deeper"><summary>Go deeper: from distances to coordinates</summary>

Take three points with pairwise distances 3, 4 and 5 units {{tag:teach}}. Only one triangle shape fits: a right-angled one. Place the first point anywhere, the second 3 units away in any direction, and the third is then fixed except for a choice of two mirror images. With thousands of points the same idea holds, and methods such as multidimensional scaling or spectral embedding find the layout that best fits all the pairwise evidence at once. {{tag:general}}

Real data do not give distances. They give noisy counts that fall off with distance in an unknown way. Errors can bend or fold the layout while keeping local neighbourhoods correct, so check large-scale geometry separately from local order. {{tag:general}}
</details>

## Tagging cells before taking them apart

Single-cell methods give rich profiles but need tissue broken into cells or nuclei, which loses position {{tag:general}}. The remedy here is to label each cell or nucleus with an address first.

### Slide-tags

[[Slide-tags]] places a 20 µm fresh-frozen section on a layer of beads like those of Slide-seq, whose positions are already known. Ultraviolet light cuts the [[spatial barcode]] strands free; they diffuse into the tissue and associate with nuclei. The nuclei are then isolated and run through an ordinary single-nucleus assay, which reads the address along with the RNA[@russell2024]. Each nucleus typically picks up barcodes from many beads, and its position is estimated from the cluster of those barcodes[@russell2024].

In mouse hippocampus, the authors positioned nuclei with better than 10 µm resolution, with data quality like ordinary single-nucleus RNA sequencing. They also applied it to human brain, tonsil and melanoma, and combined RNA with open chromatin and T cell receptor sequencing in melanoma[@russell2024].

Note the yield. In the hippocampus experiment 839 nucleus profiles received a position, **50.5% of the nuclei profiled**[@russell2024]. About half therefore had data but no address. This is one experiment; but always ask whether the nuclei that could be placed differ from those that could not.

Slide-tags beads still have their positions read by sequencing under a microscope in the original design, so the tissue experiment avoids imaging for position but array manufacture does not[@russell2024]. Computational array reconstruction is one way to remove that step[@hu2026].

Because the unit is a real nucleus, there is no mixed spot to deconvolve. An independent comparison of capture-based methods likewise remarked that Slide-tags offers true single-cell resolution, in contrast with fine-grained arrays limited by sensitivity and diffusion[@you2024]. Cell contamination within droplets and doublets, as in any single-nucleus assay, remain possible {{tag:general}}.

### sci-Space

sci-Space transfers position-specific DNA labels to nuclei in a section and then profiles them by combinatorial single-cell sequencing. Applied to mouse embryos, it gave approximate coordinates and transcriptomes for about 120,000 nuclei[@srivatsan2021]. The word "approximate" is the authors'. It suits large-scale patterns, such as gradients along the body, better than questions about which two cells touch. {{tag:general}}

## Computational reconstruction

The third family adds no spatial label at all. It starts from ordinary single-cell data and asks where each cell probably came from.

### With a reference map

If you already know where a set of marker genes is expressed, from [[in situ hybridization]], you can match each cell's profile against that map. Early versions of this idea include:

- **Seurat** (its first purpose), which mapped 851 single cells from dissociated zebrafish embryos using known in situ patterns[@satija2015].
- A method for the brain of a marine worm, which assigned cells to precise locations with a reported success rate of 81% using a gene expression atlas[@achim2015].
- **DistMap**, which built a "virtual" fruit fly embryo with about 8,000 expressed genes per cell, predicting spatial expression close to single-cell resolution[@karaiskos2017].

These work well where anatomy is stereotyped, meaning much the same from one individual to the next. A tumour has no reference map of that kind. {{tag:general}} Today the reference is often a measured spatial dataset; tools that spread single-cell profiles onto it are compared in a benchmark of 16 integration methods on 45 paired and 32 simulated datasets, where the best performers differed between predicting gene patterns and estimating cell type mixtures[@li2022]. [Chapter 39](39-integration-histology.html) will cover integration.

### With little or no reference

**novoSpaRc** assumes that, often though not always, cells that are near each other have more similar expression than cells far apart. It searches for an arrangement of cells in a chosen shape that best respects this, using a mathematical tool called [[optimal transport]], and it can use marker information if any exists. The authors reconstructed patterns in liver and intestinal lining, fly and zebrafish embryos, cerebellum and kidney[@nitzan2019].

The assumption is its limit. Sharp boundaries, cell types scattered among others (immune cells, for example) and repeated structures all break the link between similarity and nearness. You must also supply the target shape. The result gives each cell a set of probabilities over positions, not a measured coordinate. {{tag:general}}

## What is gained and what is lost

| Approach | Gains | Losses or risks {{tag:general}} |
| --- | --- | --- |
| DNA microscopy[@weinstein2019] | No optics; sequence and position together; extends to 3D[@qian2026] | Relative layout; complex chemistry and inference |
| Reconstructed arrays[@hu2026] | Large areas without imaging equipment | Distortion of geometry |
| Slide-tags[@russell2024] | Full single-nucleus assays, several modalities | Cytoplasmic RNA and many nuclei without position are lost |
| sci-Space[@srivatsan2021] | Very many nuclei over large areas | Coarse coordinates |
| Computational mapping[@satija2015][@nitzan2019] | Re-uses existing data at no bench cost | Predictions that can look convincing when wrong |

## How to test a reconstruction

{{tag:general}}

1. Compare with an independent measurement: imaging of a few genes on a neighbouring section, or known anatomy.
2. Hold out genes. Reconstruct without them and see whether their patterns are predicted.
3. Do not use the same genes to place cells and then report their pattern as a discovery.
4. Shuffle or perturb the input and see how much of the structure survives.
5. Report the fraction of cells or molecules that received no position, and how they differ.
6. Never treat a predicted neighbourhood as evidence that two cells were in contact.

## Common confusions

- **"Imaging-free means no spatial measurement."** Proximity methods measure physical closeness; purely computational mapping does not.
- **"A reconstructed picture has a correct orientation."** Distances alone cannot give it.
- **"Single-cell data plus mapping equals spatial data."** Mapped positions are estimates that inherit the reference's gaps.
- **"More cells make a wrong assumption right."** They make the wrong answer look smoother.

## Check yourself

<details class="answer"><summary>1. Why can DNA microscopy not tell a sample from its mirror image?</summary>

Its evidence is about which molecules are close, and mirroring leaves every distance unchanged.
</details>

<details class="answer"><summary>2. What does Slide-tags measure that Slide-seq does not, and vice versa?</summary>

Slide-tags gives a profile per nucleus. Slide-seq captures RNA released from the section onto beads, including cytoplasmic RNA, but mixes it by position rather than by cell.
</details>

<details class="answer"><summary>3. When would you distrust novoSpaRc?</summary>

When neighbouring cells are expected to differ sharply, such as immune cells infiltrating a tumour, or when the tissue shape is unknown.
</details>

<details class="answer"><summary>4. A paper shows that its mapped data reproduce a marker pattern used for mapping. Does this validate it?</summary>

No. The pattern was an input. Validation needs genes or measurements that were held out.
</details>

## What is not covered or not verified here

- Most sources were checked at abstract level. Slide-tags details come from relevant passages of its full text.
- The statement about how Slide-tags bead positions are obtained rests on the paper's description of Slide-seq arrays; later or commercial versions may differ.
- No independent head-to-head test of proximity reconstruction methods was found or searched for in depth.
- Resolution and accuracy figures for DNA microscopy and for array reconstruction were not read from full texts and are not quoted.

## References

{{references}}
