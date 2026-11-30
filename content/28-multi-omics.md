# Multi-omics

<p class="lede">One kind of molecule tells part of the story. Spatial multi-omics measures two or more kinds in the same tissue, so that they can be compared place by place. The difficulty is making sure "the same place" is true.</p>

<p class="meta">Chapter 28. Reading time about 10 minutes. Helpful first: [capture arrays](18-spot-arrays.html), [mass spectrometry imaging](24-mass-spec-imaging.html) and [spatial epigenomics](26-epigenomics.html).</p>

## What you will be able to do

- Tell apart measuring on the same pixel, on the same section in turn, and on neighbouring sections.
- Name working combinations of RNA with proteins, chromatin and metabolites.
- Say what each combination costs in each layer.
- Explain registration and resampling to a common set of positions.
- Judge whether a claimed agreement or disagreement between layers means something.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## Why measure more than one layer

DNA is copied into RNA and RNA is translated into protein, while enzymes (themselves proteins) turn one small molecule into another. {{tag:general}} The layers are linked but do not simply mirror each other: a protein can persist after its RNA has gone, and a metabolite level depends on many enzymes and on transport. {{tag:general}} [[multi-omics|Multi-omics]] methods measure several layers so these links can be examined[@vandereyken2023].

## Three ways to pair layers

{{include:28-multi-omics-designs}}

| Design | What is shared | Main risk |
| --- | --- | --- |
| **Co-measurement**: both layers barcoded in one run | The same pixel and the same barcode | Chemistry that suits one layer can harm the other |
| **Sequential**: one section, one assay after another | The same cells | The first step damages or removes what the second needs |
| **Neighbouring sections**: one assay each | Roughly the same structures | Different cells; the sections must be aligned |

{{tag:general}}

A fourth case is purely computational: data from different samples, or from dissociated cells, are linked by shared features or a reference. It can suggest what goes together, but nothing was measured jointly. {{tag:general}}

## RNA with proteins

Antibodies can be tagged with DNA barcodes, which turns a protein measurement into a sequence that can be read alongside the RNA (see [cyclic immunofluorescence](22-cyclic-if.html) for antibody basics). {{tag:general}}

- **[[dbit-seq|DBiT-seq]]** measured whole-transcriptome RNA with a panel of 22 proteins on formaldehyde-fixed mouse embryo sections, using crossing channels. In one 10 µm experiment it detected on average about 2,000 genes per pixel[@liu2020dbit].
- **Spatial CITE-seq** extended the protein panel, reporting 189 proteins in mouse tissues and 273 in human tissues together with the transcriptome[@liu2023citeseq].
- **SPOTS** adds antibody tags to the commercial Visium array, whose capture strands catch the tags together with the RNA. It used 21 antibodies on mouse spleen and 32 on mouse breast tumours[@benchetrit2023].
- **SM-Omics** is an automated platform combining spatial transcriptomics with barcoded antibodies, immunofluorescence or both[@vickovic2022].

The SPOTS paper reports a useful warning. Antibody tags were sticking to the array where there was **no tissue**, because the tags could bind the capture strands directly; adding blocking strands to the staining solution removed that signal[@benchetrit2023]. Always look at what a new layer reports outside the tissue.

It also shows how far RNA and protein agree. In spleen regions rich in B cells, the correlation between a surface protein and its RNA was 0.53; in regions rich in macrophages, where the marker RNAs were rarely detected, it was 0.23[@benchetrit2023].

## RNA with chromatin

Spatial ATAC-RNA-seq and spatial CUT&Tag-RNA-seq barcode both the tagged DNA and the copied RNA on one section with the same crossing channels, so each pixel has an epigenome profile and a transcriptome[@zhang2023atacrna]. The authors report that the two layers largely agree on tissue structure but also show distinct patterns[@zhang2023atacrna]. A protocol describes library generation in 3 to 5 days[@li2025protocol]. The methylation method in [chapter 26](26-epigenomics.html) likewise reads RNA from the same section[@lee2025dmt].

A difference between layers can be biology, for example a gene whose DNA has opened before its RNA appears. It can also arise because one layer is much sparser than the other. Check detection before interpreting. {{tag:general}}

## RNA with metabolites

[[mass spectrometry imaging|Mass spectrometry imaging]] and capture arrays normally want different slides: conductive glass for one, barcoded glass for the other. **Spatial multimodal analysis** (SMA) places one fresh-frozen section on a standard Visium array, runs MALDI imaging first, washes off the matrix with cold methanol, then stains and photographs the section and captures its RNA[@vicari2024].

The authors found that RNA survived the imaging step, and compared results with each method run alone on matching sections (correlations above 0.74). Applied to a mouse model of Parkinson's disease, they mapped dopamine together with gene expression, and also applied it to one human post-mortem sample[@vicari2024]. Here the imaging pixels were 100 µm and the Visium spots 55 µm, so the two grids still had to be matched[@vicari2024].

### What matching two grids means

A round spot of 55 µm has an area of about `3.14 × 27.5² = 2,400 µm²`. A 100 µm square pixel covers `10,000 µm²`. So a spot "paired" with one imaging pixel has about a quarter of that pixel's area, and the rest of the pixel's metabolites came from elsewhere. {{tag:teach}}

## Aligning the layers

[[image registration|Registration]] moves one image so that matching structures coincide. Two common kinds of movement: {{tag:general}}

- **Affine:** shift, rotate, scale and shear the whole image. It cannot repair local distortion.
- **[[thin-plate spline]]:** bend the image smoothly so chosen landmark points meet. It follows distortion, but a badly placed landmark drags its surroundings with it.

**MAGPIE** is a pipeline for pairing Visium with mass spectrometry imaging, from the same or neighbouring sections. The user marks matching landmarks; an affine or thin-plate spline transform is applied; imaging pixels falling within each (by default enlarged) spot are then combined[@williams2026]. In the authors' tests on mouse lung, accuracy levelled off at about 10 landmarks, an H&E image of the section used for imaging made alignment more robust, and severely damaged sections could not be registered at all[@williams2026]. See [chapter 51](51-magpie.html) and the general methods in [alignment and 3D](38-alignment-3d.html).

Two rules follow. {{tag:general}} Resample the finer data onto the coarser grid, not the reverse, unless there is a good reason; and report the alignment error, because any agreement between layers at scales below that error is meaningless. MAGPIE's authors likewise advise aggregating to the coarser resolution and taking the resolution gap into account[@williams2026].

## Analysing layers together

| Strategy | Idea | Example |
| --- | --- | --- |
| Side by side | Analyse each layer alone, then compare maps and labels | Any two layers |
| Weighted joint clustering | Weigh each layer per spot by how informative it is | SPOTS used weighted nearest neighbours[@benchetrit2023] |
| Learned joint representation | A model combines layers and positions | SpatialGlue[@long2024], MISO[@coleman2025] |
| Via a reference | A dataset measuring both links datasets measuring one | Bridge integration, for dissociated cells[@hao2024] |

In SPOTS breast tumours, the joint clustering gave the protein layer more weight than RNA (0.63 against 0.37)[@benchetrit2023]. That is a statement about that data set and method, not that proteins matter more in general.

The authors of SpatialGlue and of MISO each report that their method outperforms others[@long2024;@coleman2025]. These are the developers' own comparisons; this handbook cites no independent benchmark of them.

For storing images, tables, shapes and their coordinate transforms together, **SpatialData** provides a common file format and tools[@marconato2025] (see [computing and file formats](29-computing.html)).

<details class="deeper"><summary>Go deeper: when joint analysis hides things</summary>

A joint model can let the layer with more features or stronger signal dominate. Before trusting a combined result, cluster each layer alone, see which structures only one of them shows, and check whether the joint result keeps them. {{tag:general}}

Methods that use positions smooth the data. Smoothing can create an apparent agreement between layers: two noisy maps, each averaged over neighbours, correlate better than the raw ones even if nothing links them point by point. Compare with a shuffled or shifted control that keeps the smoothness of each map. {{tag:general}}

</details>

## What each layer pays

Adding a layer is rarely free. {{tag:general}}

- Sequencing reads are shared between libraries.
- Fixation and permeabilisation are a compromise. The SPOTS authors changed fixation to suit antibodies and then had to strengthen permeabilisation to recover RNA and tags[@benchetrit2023].
- Earlier steps can degrade later targets, especially RNA.
- The number of samples that can be afforded usually falls, which weakens [study design](12-study-design.html).

Ask whether two sound single-layer experiments on more patients would answer the question better. {{tag:general}}

## Common confusions

- **"Same section means same cells."** It does for the section, but the two assays may use different pixel grids.
- **"Neighbouring sections are the same tissue."** They are different cells a few micrometres apart or more.
- **"RNA and protein disagree, so one is wrong."** Both can be right; they differ in timing, stability and detection.
- **"Integrated" means measured together.** Often it means combined by computer.
- **"More layers, more insight."** Only if each layer is good enough and the samples are enough.

## Check yourself

<details class="answer"><summary>What is the difference between co-measurement and neighbouring sections?</summary>

In co-measurement both layers share the pixel and barcode. Neighbouring sections contain different cells and must be aligned.

</details>

<details class="answer"><summary>How does a protein become readable by sequencing?</summary>

An antibody carries a DNA barcode, which is sequenced and counted as a stand-in for the protein.

</details>

<details class="answer"><summary>What did the SPOTS authors see outside the tissue, and why does it matter?</summary>

Antibody tags bound directly to the array. Signal that appears without tissue is background and can pass for real protein.

</details>

<details class="answer"><summary>Your registration error is about 80 µm. Can you claim a metabolite and a gene coincide in 20 µm structures?</summary>

No. The alignment cannot place them that precisely.

</details>

<details class="answer"><summary>Why compare each layer alone before a joint analysis?</summary>

To see what each shows, and to notice if one layer dominates or a structure disappears in the combined result.

</details>

## What is not covered or not verified here

- The three designs, registration background, analysis cautions and costs are standard knowledge not checked against a source.
- Spatial CITE-seq, SM-Omics, the 3 to 5 day protocol, SpatialGlue, MISO, bridge integration, SpatialData and the review were checked by abstract only.
- No worked example was run for this chapter, and the 3D viewers planned for protein and metabolite data are not built; chapters 22 and 24 have flat 2D maps of protein and peptide data.
- Combinations with genomics, with imaging proteomics on neighbouring sections, and with lipid imaging are only touched on or not covered.
- Commercial multi-omics products are not covered here; see the [commercial platforms](c1-visium.html) chapters.

## References

{{references}}
