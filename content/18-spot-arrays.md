# Spot and bead arrays

<p class="lede">A sequencer reads millions of molecules but has no idea where in a tissue any of them came from. Capture arrays solve this by tagging each RNA with an address while it is still close to home. This chapter covers the first generation of such arrays and what their measurements can and cannot tell you.</p>

<p class="meta">Chapter 18. Reading time about 17 minutes. Helpful first: <a href="06-sequencing.html">sequencing and barcodes</a> and <a href="07-single-cell.html">single-cell omics</a>.</p>

## What you will be able to do

- Explain how a spatial barcode turns sequencing reads into a map.
- Tell apart Spatial Transcriptomics, Visium, Slide-seq and HDST.
- Choose between poly(A) capture and probe-based capture for a given sample.
- Explain why a spot is not a cell, and what deconvolution does about it.
- Recognise diffusion and spot swapping, and know what files an experiment produces.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or illustrative numbers.

## The idea: write the address into the molecule

Start with a glass slide. In small patches on it, attach very many copies of a short DNA strand. All copies in one patch share a sequence that no other patch has: the [[spatial barcode]]. Keep a table that says which barcode sits at which position.

Now lay a thin tissue [[section]] on the slide, stain and photograph it, then carry out [[permeabilisation]], which makes the cell membranes leaky. RNA escapes and is caught by the strands directly beneath. An enzyme copies each caught RNA into DNA ([[reverse transcription]]), and the copy carries the barcode. The copies are collected into a [[library]] and sequenced. Each read now answers two questions: which gene, and which patch.

{{include:18-spot-arrays-capture}}

The strands also carry a [[UMI]] (unique molecular identifier), a random tag that differs between individual strands. Reads sharing barcode, gene and UMI are copies of one captured molecule and are counted once. {{tag:general}}

Nothing here requires you to choose genes in advance, and no microscope has to resolve single molecules. The price is that position is only as fine as the patches, and only a fraction of the RNA is caught.

{{include:18-spot-arrays-scene}}

## Spatial Transcriptomics, 2016

The method that gave the field one of its names placed histological sections on arrayed reverse transcription primers with unique positional barcodes. It was demonstrated on mouse brain and human breast cancer, giving RNA sequencing data that kept two-dimensional position[@stahl2016]. Its features were about 100 µm across, which a later paper from partly the same group describes as covering roughly 3 to 30 cells each[@vickovic2019].

This was coarse, but it joined two things that were usually separate: a stained image of the tissue and a [[transcriptome]]-wide readout on the same section.

## Visium

Visium, sold by 10x Genomics, is the commercial successor of this design. {{tag:general}} A [[spot]] is one barcoded circular patch, and the square region of the slide that holds the spots is the [[capture area]]. Visium slides have spots 55 µm across with their centres 100 µm apart, and a 6.5 × 6.5 mm capture area holds about 5,000 of them[@oliveira2025].

Those two numbers matter more than they look. Assume the spots sit on a regular hexagonal grid {{tag:general}}. A 55 µm circle has an area of about 2,400 µm². Each grid position at 100 µm spacing occupies about 8,700 µm². So the spots cover only a little over a quarter of the area, and roughly **three quarters of the section lies between spots**. This is arithmetic from the published dimensions, not a measured capture figure. A small structure, such as a little cluster of immune cells, can fall largely in a gap.

A widely cited example is a study of the human dorsolateral prefrontal cortex, a layered brain region. It ran 12 fresh-frozen sections from three neurotypical adult donors and identified gene expression signatures of the cortical layers[@maynard2021]. Because the layers are known from anatomy, the data have often been used to test software {{tag:general}}.

### Two ways to catch RNA

**Poly(A) capture.** Most messenger RNAs end in a long run of A bases, the [[poly(A) tail]]. A slide strand ending in a run of T bases pairs with it. This needs no gene-specific design, reads from one end of the transcript, and works for species with no probe set. It depends on the RNA being intact enough that the tail is still joined to a useful stretch of the gene. {{tag:general}}

**Probe-based capture.** Here you first add a designed set of DNA [[probe|probes]] to the tissue. Two probes bind side by side on each target RNA, are joined by a [[ligase]], and the joined product is then captured by the oligo(dT) strands on the slide and tagged with the barcode[@mirzazadeh2023]. Only a short intact stretch of RNA is needed, but genes without probes are invisible. In one 10x Genomics study the human probe set targeted 18,536 genes[@janesick2023].

| | Poly(A) capture | Probe-based capture |
| --- | --- | --- |
| What is sequenced | A copy of the RNA's end | A joined pair of probes |
| Genes seen | Anything with a captured tail {{tag:general}} | Only genes in the probe set |
| Species | Flexible {{tag:general}} | Those with probe sets {{tag:general}} |
| Degraded or fixed samples | More fragile {{tag:general}} | Better suited, see below |
| Variants, new isoforms | Limited to the captured end {{tag:general}} | Not read outside probe sites {{tag:general}} |

Hospital archives mostly hold [[FFPE]] (formalin-fixed, paraffin-embedded) tissue, in which RNA is fragmented and chemically modified {{tag:general}}. Probe-based chemistry is the usual route for such samples {{tag:general}}, and it can also rescue fresh-frozen ones: a workflow that applies the probes to frozen sections improved RNA recovery from specimens of moderate to low quality[@mirzazadeh2023]. Poly(dT) capture on FFPE sections is not impossible either; one group published a protocol for it[@gracia2021].

### CytAssist

With direct placement, the tissue has to be mounted on the capture area itself, which is small and unforgiving. {{tag:general}} CytAssist is a benchtop instrument that transfers the molecules to be captured from a section on a standard glass slide to a Visium slide[@janesick2023]. This means you can section, stain and inspect on ordinary slides first, then choose which region to measure. The instrument also controls the flow of reagents during release, which the Visium HD authors (all at the company) say limits free [[diffusion]][@oliveira2025]. CytAssist changes how molecules reach the slide. It does not make the spots smaller.

## Slide-seq: beads instead of printed spots

Slide-seq packs barcoded beads, each 10 µm across, in a single layer on a coated coverslip called a puck. The beads fall at random, so their barcodes are read afterwards, on the puck, by a form of sequencing done under a microscope (sequencing by ligation). A 10 µm fresh-frozen section is then placed on the beads[@rodriques2019slideseq].

The finer grain showed structures as thin as a single-cell layer. In mouse cerebellum, the authors' computational assignment found that 65.8% of beads matched a single cell type and 32.6% showed RNA from two. Brain structures had the same dimensions as in in situ hybridization, which the authors took to mean that RNA moves very little sideways during transfer[@rodriques2019slideseq].

The weakness was yield. **Slide-seqV2** changed bead synthesis, the way beads are indexed and the library preparation. In embryonic mouse tissue the median rose from 59 to 550 UMIs per bead. In hippocampus, detection was estimated at about 44% (with a wide spread, ±26%) of that of Drop-seq, a single-cell method[@stickels2021].

A few hundred UMIs is still a thin sample of a cell. {{tag:general}}

## HDST: 2 µm wells

High-definition spatial transcriptomics (HDST) loads 2 µm barcoded beads into more than 1.4 million etched wells, then identifies which bead is where by 14 rounds of hybridizing fluorescent decoder strands[@vickovic2019]. It was shown on mouse olfactory bulb and breast cancer.

The catch is plain in the authors' numbers. In olfactory bulb, each barcode held on average 7.1 UMIs, and capture efficiency per bead, estimated against single-molecule imaging of three genes, was 1.3%. Neighbouring wells had to be pooled ([[binning]]) before layer-specific genes could be tested[@vickovic2019]. Small features gave fine position and very little signal. [Chapter 19](19-high-resolution.html) follows this trade-off further.

## Comparing the designs

| Method | Feature size | How position is learned | Tissue shown in the paper cited |
| --- | --- | --- | --- |
| Spatial Transcriptomics[@stahl2016] | about 100 µm[@vickovic2019] | Barcodes arrayed at known positions | Mouse brain, human breast cancer |
| Visium[@oliveira2025] | 55 µm, 100 µm apart | Known from slide manufacture {{tag:general}} | Human cortex[@maynard2021] and many others |
| Slide-seq[@rodriques2019slideseq] | 10 µm beads | Sequenced on the puck | Mouse brain and other organs |
| HDST[@vickovic2019] | 2 µm wells | Decoded by hybridization | Mouse olfactory bulb, breast cancer |

Smaller is not simply better. A systematic comparison of 11 sequencing-based methods used mouse embryonic eye, hippocampus and olfactory bulb. When sequencing depth was equalised, Slide-seqV2 was the most sensitive in the eye, while in hippocampus probe-based Visium, then another spot method called DynaSpatial, then Slide-seqV2 led. None of the sequencing runs had reached [[sequencing saturation|saturation]], so more reads would have found more molecules. The authors also note that probes may over-count UMIs[@you2024]. Rankings from these tissues and protocol versions should not be carried to yours.

## Spots are not cells

A 55 µm spot is much wider than most cells, and the section has depth as well {{tag:general}}. In the cortex study, estimates from the stained image averaged 3.3 cells per spot (interquartile range 1 to 4). Only 15.0% of spots contained a single cell body, and 9.7% contained none, only the tangle of cell processes called neuropil[@maynard2021]. Densely packed tissues, such as tumours or lymph nodes, would be expected to hold more cells per spot {{tag:general}}.

So a spot's profile is a **mixture**. Suppose a spot holds three tumour cells and one T cell {{tag:teach}}. It will show tumour genes and some T cell genes. Standard clustering may call it a slightly different tumour state, or invent an intermediate type that does not exist. {{tag:general}}

[[deconvolution|Deconvolution]] tries to undo the mixing. Using a single-cell reference that says what each cell type's profile looks like, it estimates the share of each type in each spot. RCTD does this while correcting for differences between sequencing technologies[@cable2022]; cell2location is a Bayesian model that shares information across locations[@kleshchevnikov2022]. The results are estimates. A cell type missing from the reference cannot be reported, and proportions are not cell counts. {{tag:general}} [Chapter 34](34-deconvolution.html) covers this.

<details class="deeper"><summary>Go deeper: why mixtures mislead differential expression</summary>

Imagine gene G is expressed only by T cells. Spots in region 1 contain 5% T cells and spots in region 2 contain 20% {{tag:teach}}. All else equal, G looks about four times higher in region 2. Nothing about any cell's regulation has changed; only the mixture has. The same arithmetic can hide a real change: if each T cell doubles its output of G while the share of T cells halves, the spot average is unchanged. Before reading a difference between regions as a change in cell state, ask whether composition explains it. Methods such as RCTD can model expression within a cell type as a function of its spatial surroundings[@cable2022], but they depend on good composition estimates.
</details>

## Diffusion and spot swapping

Capture assumes RNA drops straight down. In practice some drifts sideways before it is caught. The comparison of 11 methods found that this [[diffusion]] varied between methods and between tissues, changed the effective resolution, and was strongly affected by permeabilisation time[@you2024]. Too little permeabilisation releases little RNA; too much lets it wander. {{tag:general}}

A study of Visium data named one result [[spot swapping]]: RNA from one location is captured by another. The clearest symptom is counts in spots that have no tissue over them. In most of the datasets examined, these background spots held 5% to 20% of all UMI counts. The authors also ran sections combining human and mouse tissue, where a read from the wrong species gives itself away, to measure a lower bound on the share of swapped counts, which was 10% to 15%[@ni2022]. Their correction tool, SpotClean, estimates the original counts.

Practical consequences:

- A sharp boundary in the tissue can look gradual in the data.
- A highly expressed gene can seem to be expressed next door, which matters for any claim about neighbouring cells signalling to each other. {{tag:general}}
- Plot a known restricted marker gene, and the counts outside the tissue, before believing fine detail. {{tag:general}}

## What an experiment produces

| Item | What it is |
| --- | --- |
| FASTQ files | The raw reads {{tag:general}} |
| Count matrix | Genes by barcodes: the number of distinct molecules for each pair {{tag:general}} |
| Position table | Row, column and pixel coordinates of each spot on the image[@maynard2021] |
| Tissue image | Usually an H&E stain, or fluorescence {{tag:general}} |
| Quality metrics | Reads, saturation, genes and UMIs per spot, fraction of reads under tissue {{tag:general}} |

For scale, the cortex study sequenced each section to a median of 291 million reads and obtained means of 3,462 UMIs and 1,734 genes per spot[@maynard2021]. With roughly 4,000 spots per section (47,681 across 12), that is of the order of 70,000 reads per spot for a few thousand counted molecules. The gap is made up of repeat copies of the same molecule and reads that are discarded {{tag:general}}.

The count matrix is small enough to analyse on a laptop; the images and FASTQ files are the bulky part. {{tag:general}}

## Worked example: quality control and clustering of a Visium section

The usual first pass is to look at counts and genes per spot on top of the image, remove poor spots, normalise, cluster, and then ask whether the clusters make anatomical sense. {{tag:general}}

{{example:visium}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-py python examples/04_visium_qc_clustering.py
conda run --no-capture-output -n spatial-py node build.mjs
```

Running the script replaces the results shown above with yours after the rebuild. The results as first published are saved in `examples/output_original/`. Some sentences in the results and elsewhere in the chapter quote the original numbers or settings and will not change by themselves.

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `SAMPLE` (32) | 151673 | another section; its files must be in `data/dlpfc/` first |
| `n_top_genes` (60 and 190) | 2000 | how gene choice changes the clusters |
| `n_comps` (63 and 193) | 30 | the effect of keeping more or fewer components |
| `k=19` (68) | 19 | stronger or weaker averaging over neighbouring spots (7 is one ring) |
| `n_neighbors` (78) | 15 | a coarser or finer neighbour graph |
| resolution list (85) | 0.05 to 1.2 | more or fewer clusters |

- Edit `examples/04_visium_qc_clustering.py`.
- The maps need at least one run that gives exactly seven clusters; otherwise the script stops at line 100.

{{include:18-spot-arrays-widget}}

## Common confusions

- **"Visium measures single cells."** The spot design described here measures small neighbourhoods. Deconvolution estimates mixtures; it does not separate the cells.
- **"The map covers the whole section."** Spots leave gaps between them.
- **"Probe-based means targeted like an imaging panel."** It is limited to the probe set, but that set can cover most protein-coding genes.
- **"Zero counts mean the gene is off."** With partial capture, a zero often means the molecule was not caught.
- **"4,000 spots are 4,000 replicates."** They come from one section. Replicates are individuals.

## Check yourself

<details class="answer"><summary>1. How does a read tell you where it came from?</summary>

Its sequence includes the spatial barcode of the strand that captured the molecule, and a table links each barcode to a position on the slide.
</details>

<details class="answer"><summary>2. You have old FFPE blocks of human tumour. Which capture chemistry would you try first, and what do you give up?</summary>

Probe-based capture, because it needs only short intact stretches. You see only genes in the probe set and lose sequence information outside the probe sites.
</details>

<details class="answer"><summary>3. A spot expresses markers of both B cells and epithelium. Name two explanations other than a hybrid cell.</summary>

The spot contains both kinds of cell, or RNA from a neighbouring location diffused into it.
</details>

<details class="answer"><summary>4. Why did HDST need binning despite its 2 µm wells?</summary>

Each barcode held only a handful of UMIs, too few for most tests. Pooling neighbours trades position for signal.
</details>

<details class="answer"><summary>5. Roughly what share of a Visium capture area lies under spots, and how do you know?</summary>

A little over a quarter, from the area of a 55 µm circle divided by the area per position on a 100 µm hexagonal grid. It is geometry, not a measurement of capture.
</details>

## What is not covered or not verified here

- The worked example uses one section from one study, in Python only. Its R version has not been written, and no quality-control cut-offs on spots were tested.
- The 10x Genomics support pages refused automated access, so current Visium specifications, species coverage, capture area sizes and protocol versions were not checked. Use the vendor documentation for them.
- The 2016 paper was checked at abstract level only, so its spot spacing and spot count are not quoted.
- The hexagonal layout used in the coverage estimate is background knowledge, not checked here.
- Slide-seq descendants and commercial bead arrays are not covered.

## References

{{references}}
