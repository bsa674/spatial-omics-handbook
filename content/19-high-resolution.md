# High-resolution arrays

<p class="lede">Capture arrays now have features far smaller than a cell. That removes one problem, the large mixed spot, and creates another: each tiny feature holds very few molecules. This chapter describes the main designs and how to work with data that are mostly zeros.</p>

<p class="meta">Chapter 19. Reading time about 12 minutes. Helpful first: <a href="18-spot-arrays.html">spot and bead arrays</a>.</p>

## What you will be able to do

- Describe how several high-resolution arrays are made and how position is recorded.
- Separate feature size, feature spacing and effective resolution.
- Work out roughly how many counts a bin of a given size will hold.
- Choose between square bins, cell-based aggregation and segmentation-free analysis.
- Ask the right questions of a claim of "subcellular resolution".

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or illustrative numbers.

## Three numbers that are not the same

- **Feature size** is how wide one barcoded patch is.
- **Pitch** is the distance from the centre of one feature to the centre of the next. {{tag:general}}
- **Effective resolution** is the smallest detail you can actually tell apart in the finished data.

The first two come from how the slide is built. The third also depends on how far RNA moves before capture and how many molecules are caught. A comparison of 11 methods found that sideways [[diffusion]] differed between methods and tissues and changed effective resolution, and concluded that methods with sub-micrometre features need not deliver that resolution in practice[@you2024].

## The designs

All of these keep the principle of [chapter 18](18-spot-arrays.html): capture RNA on a surface where each position has a known [[spatial barcode]]. They differ mainly in how that surface is made.

{{include:19-high-resolution-scene}}

### Visium HD

Visium HD replaces round spots with a continuous grid of 2 × 2 µm barcoded squares, about 11 million of them in a 6.5 × 6.5 mm area. The standard software also reports the data pooled into 8 µm and 16 µm squares. It uses the CytAssist instrument to move molecules from an ordinary slide to the array. The first paper, written at the company, profiled [[FFPE]] human colorectal cancer. In normal colon, where certain genes should appear only in the glands, it found 98.3% to 99% of those transcripts in the expected structures[@oliveira2025]. That is a test of a few marker genes in a tissue with clear boundaries.

The same paper compared it with Xenium, an imaging method, on nearby sections. For genes present in both, Xenium was on average 5.7 times more sensitive per gene at the sequencing depth used[@oliveira2025]. Visium HD offers breadth across many genes; it does not catch every molecule.

### Stereo-seq

Stereo-seq builds its array from DNA nanoballs, tiny balls of DNA made by copying a circle many times over, fixed in a regular pattern on a chip. It was used to build an atlas of mouse organ formation across large embryo sections[@chen2022stereo]. Its features are well below a micrometre, so counts are normally pooled into square bins before analysis[@you2024]. In the 11-method comparison, how far Stereo-seq molecules spread depended strongly on the tissue: markedly in the brain examples, yet in the embryonic eye it had the best control of diffusion among the methods compared[@you2024]. Both results reflect the protocol and chip versions of that study.

### Seq-Scope

Seq-Scope reuses an Illumina sequencing [[flow cell]]. Random barcodes are amplified on its surface into small clusters, and a first sequencing run records each cluster's barcode and coordinates. The clusters are then converted into capture surfaces, tissue is laid on them, and a second run reads the captured RNA. Cluster centres are about 0.5 to 0.8 µm apart. In liver and colon the authors reported up to 23 to 27 [[UMI]]s per µm² on average[@cho2021].

### PIXEL-seq

PIXEL-seq makes polony gels: gels carrying clusters ("polonies") of identical DNA, about 1 µm across, each with its own barcode. A gel can be copied by stamping, so the barcodes do not have to be worked out from scratch for every array. The authors report that this cut cost at least 35-fold and fabrication time to about 7 hours, compared with sequencing-dependent fabrication[@fu2022]. They reported a mean of about 1,000 UMIs per 10 × 10 µm in mouse tissue and applied it to a brain region involved in chronic pain[@fu2022].

### Open-ST and Nova-ST

Both are open protocols that turn commercial sequencing flow cells into capture arrays, so that a laboratory with sequencing access can make its own.

**Open-ST** was published as an open experimental and computational resource. It captured transcripts at subcellular resolution in mouse brain, was applied to head and neck tumours and lymph nodes, and was used to reconstruct a metastatic lymph node in 3D from serial sections[@schott2024].

**Nova-ST** cuts chips from Illumina NovaSeq flow cells, whose surface has wells about 300 nm across spaced about 625 nm apart, roughly 350 wells per 100 µm². On mouse brain the authors reported more genes and UMIs than their in-house Stereo-seq sample at equal numbers of reads. They also list limits: it needs access to a NovaSeq, equipment to cut the chips, and the published analysis relies on binning[@poovathingal2024].

### Earlier steps

[[HDST]] used 2 µm bead wells as early as 2019, with an average of about 7 UMIs per barcode in mouse olfactory bulb[@vickovic2019].

| Method | Surface | Spacing or feature size | Notes |
| --- | --- | --- | --- |
| Visium HD[@oliveira2025] | Printed grid | 2 µm squares, adjacent | Commercial; probe-based {{tag:general}} |
| Stereo-seq[@chen2022stereo] | DNA nanoballs | Sub-micrometre[@you2024] | Large chips used for embryos |
| Seq-Scope[@cho2021] | Sequencing clusters | 0.5 to 0.8 µm apart | Two sequencing runs |
| PIXEL-seq[@fu2022] | Stamped polony gel | About 1 µm | Arrays copied, not each decoded afresh |
| Open-ST[@schott2024] | Sequencing flow cell | Subcellular | Open protocol, shown in 3D |
| Nova-ST[@poovathingal2024] | NovaSeq flow cell | About 625 nm apart | Open protocol |

The table describes designs. It is not a ranking: the papers used different tissues, read depths and ways of counting.

## Sparsity, with numbers

Data are [[sparsity|sparse]] when most entries in the count table are zero. The reason is simple: counts scale with area.

Take a round figure of 3 captured molecules per µm² {{tag:teach}}. This is of the same order as the median Nova-ST reported, 294 UMIs per 100 µm² in deeply sequenced mouse brain[@poovathingal2024], and several times lower than the Seq-Scope figure above. Real densities vary widely with tissue, method and depth.

| Square bin side | Area | Expected UMIs | Bins in 6.5 × 6.5 mm |
| --- | --- | --- | --- |
| 0.5 µm | 0.25 µm² | 0.75 | about 169 million |
| 2 µm | 4 µm² | 12 | about 10.6 million |
| 8 µm | 64 µm² | 192 | about 660,000 |
| 16 µm | 256 µm² | 768 | about 165,000 |

All rows are arithmetic on the assumed density {{tag:teach}}. Doubling the side gives four times the counts and a quarter as many bins. Real data follow this closely: Nova-ST's deeply sequenced samples had median UMIs per bin of 2,131, 8,268 and 32,317 for squares of 25, 50 and 100 µm[@poovathingal2024].

Now consider one gene that makes up 1 in 10,000 of captured molecules everywhere {{tag:teach}}. If captures are independent, the chance a bin shows no copy is roughly `exp(-N × 1/10000)`, where `N` is the bin's UMI count (the [[Poisson distribution]]). {{tag:general}}

| Bin side | N | Share of bins with zero copies |
| --- | --- | --- |
| 2 µm | 12 | about 99.9% |
| 8 µm | 192 | about 98% |
| 16 µm | 768 | about 93% |

The gene is present everywhere, yet nearly every bin says it is absent. A zero in a small bin is close to no information. Comparing single genes between single small bins is therefore meaningless; you must pool, either over space or over genes that behave together. {{tag:general}}

## Choosing how to group the features

{{include:19-high-resolution-bins}}

### Square bins

Pool every block of features into a square. It is fast, needs no image and treats all regions alike. The costs are that bins cut across cells, that a bin on a boundary mixes two types, and that results can change with bin size and with where the grid happens to start. {{tag:general}}

The Visium HD authors used 8 µm bins by default, judging this single-cell scale for most cell types. Yet when they looked for T cells around tumours, most were in bins that their decomposition method called mixtures of two cell types or could not call at all. T cells are small. The authors went back to the 2 µm data and summed the squares lying inside each nucleus found in the stained image[@oliveira2025].

### Cell-based aggregation

[[Segmentation]] finds nuclei or cells in an image; features inside each outline are summed. Bin2cell does this for Visium HD from 2 µm data, using the tissue image together with gene expression, and its authors report better downstream results than with 8 µm bins on mouse brain and human colorectal cancer data[@polanski2024].

It inherits every error of the image analysis. Nuclear outlines miss cytoplasmic RNA, widened outlines take in neighbours, and the section contains parts of cells above and below one another. Registration between image and array must also be accurate to a few micrometres. {{tag:general}}

### Segmentation-free analysis

A third route skips cells. FICTURE infers recurring expression patterns ("factors") directly at pixel level and was designed for tissues where cell outlining struggles, such as vascular, fibrotic, muscular and lipid-rich areas[@si2024]. The output is a map of patterns, not a table of cells, so questions that need cell counts need something else. {{tag:general}}

| Approach | Needs an image | Unit you get | Main risk {{tag:general}} |
| --- | --- | --- | --- |
| Square bins | No | Square | Mixing and cutting cells |
| Cell-based | Yes | Cell or nucleus | Outline and registration errors |
| Segmentation-free | No | Pixel-level pattern | No cells to count |

<details class="deeper"><summary>Go deeper: diffusion sets a floor that smaller features cannot lower</summary>

Suppose captured positions are scattered around their true origin by a few micrometres {{tag:teach}}. Making features smaller records where each molecule landed more precisely, not where it came from. Two features 1 µm apart then receive largely the same mixture of sources. Bins much smaller than the scatter add storage and zeros without adding detail. To estimate the scatter in your own data, plot a gene with a sharp expected boundary and see how far its signal tails off outside. The 11-method comparison used this kind of intensity profile, and found permeabilisation time had a large influence[@you2024].
</details>

## Practical costs

- **File size.** Millions of positions make large tables and images. Sparse matrix formats, which store only non-zero values, and tiled processing are normal. {{tag:general}}
- **Sequencing.** More area and more capture surface ask for more reads. In the 11-method comparison none of the runs, from 300 million to 4 billion reads, had reached [[sequencing saturation|saturation]][@you2024].
- **Statistics.** Millions of bins from one section are still one sample. {{tag:general}}

## Try it on your own data

Run one dataset through several bin sizes and look at counts per bin, the share of zeros, and whether clusters or boundaries change. A finding that appears at only one setting deserves suspicion. {{tag:general}}

## Common confusions

- **"2 µm features mean 2 µm resolution."** Diffusion, low counts and section thickness all widen it.
- **"Subcellular means single-cell data come for free."** Features must still be assigned to cells.
- **"A bin is a cell."** An 8 µm square can hold parts of several cells, or none.
- **"More bins mean more statistical power."** Splitting the same molecules into more units adds no molecules.
- **"High resolution replaces deconvolution."** Mixed bins remain, so methods that model mixtures are still used.

## Check yourself

<details class="answer"><summary>1. At 3 UMIs per µm², how many UMIs do you expect in a 4 µm square?</summary>

The area is 16 µm², so about 48. (The density is an illustration.)
</details>

<details class="answer"><summary>2. Why might a small immune cell vanish in 8 µm bins?</summary>

Its bin also takes in RNA from neighbours, so the profile looks mixed, and the larger neighbour may dominate.
</details>

<details class="answer"><summary>3. A paper reports nuclear enrichment of a gene from sub-micrometre data. What would you check?</summary>

How much diffusion there was, how nuclei were outlined and aligned to the array, how many molecules support the claim, and whether it holds across biological replicates.
</details>

<details class="answer"><summary>4. Two platforms report UMIs per feature. Why can you not compare them directly?</summary>

Features differ in area, and the studies differ in tissue and sequencing depth. Compare per unit area, on matched tissue, at matched depth.
</details>

## What is not covered or not verified here

- Stereo-seq and Open-ST were checked at abstract level for their own papers, so their exact feature spacing, chip sizes and sensitivity are not quoted.
- Current commercial specifications, prices and software defaults were not checked against vendor documentation.
- Descriptions of Visium HD as probe-based are background knowledge here.
- The worked numbers are illustrations, not predictions for any platform.
- No high-resolution dataset is analysed here. The planned binning example used data from a company site that refuses automated downloads, and has not been run.
- In the 3D scene, feature sizes follow the text but their positions are invented.
- Methods that use microfluidic barcoding or that expand tissue before capture are not covered.

## References

{{references}}
