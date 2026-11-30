# Spatial epigenomics

<p class="lede">Cells in one body carry almost the same DNA but use different parts of it. Spatial epigenomics asks, place by place in a tissue, which stretches of DNA are open, which carry particular chemical marks and which are methylated.</p>

<p class="meta">Chapter 26. Reading time about 16 minutes. Helpful first: [the molecules](04-molecules.html), [sequencing and barcodes](06-sequencing.html) and [capture arrays](18-spot-arrays.html).</p>

## What you will be able to do

- Say what open chromatin, a histone mark and DNA methylation are, and which assay reads each.
- Explain how two sets of crossing channels give every tissue pixel its own barcode.
- Compare the main routes to spatial epigenomic data.
- Read the quality numbers reported for these assays.
- Describe why the data are so sparse and what that does to analysis.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## What is being measured

DNA in a cell is wound around proteins called histones. The combination of DNA and its proteins is [[chromatin]]. Some stretches are packed tightly; others are **open**, so that the proteins which switch genes on can reach them. {{tag:general}}

Three layers of information sit on top of the DNA sequence: {{tag:general}}

| Layer | Plain meaning | Typical assay |
| --- | --- | --- |
| [[chromatin accessibility]] | Is this stretch of DNA open? | ATAC-seq |
| [[histone modification]] | Which chemical tag does the packing protein carry here? | CUT&Tag, ChIP-seq |
| [[dna methylation]] | Does this DNA letter C carry a methyl group? | Conversion sequencing |

These belong to the **epigenome**: information that affects how DNA is used without changing its sequence. {{tag:general}}

One difference from RNA matters throughout this chapter. A cell can hold many copies of one messenger RNA, but a diploid cell has about two copies of any stretch of DNA. At one position in one cell, there is very little to detect. {{tag:general}}

## The two enzyme tricks

Both of the most used spatial assays rest on **Tn5 transposase**, an enzyme that cuts DNA and at the same moment joins a short DNA handle to the cut ends. The combined step is called [[tagmentation]]. {{tag:general}}

**ATAC-seq** lets Tn5 loose on chromatin that has not been stripped of its proteins. The enzyme gets in where the DNA is open, so the places it tags are a map of accessibility[@buenrostro2013].

**CUT&Tag** aims the enzyme. An antibody binds a chosen chromatin protein or mark inside the cell, and the antibody holds a protein A and Tn5 fusion there. When the enzyme is switched on, it tags the DNA next to the target[@kayaokur2019].

{{include:26-epigenomics-assays}}

## Writing position into DNA: crossing channels

The approach behind several of these assays comes from [[dbit-seq|DBiT-seq]], first used for RNA and proteins[@liu2020dbit] (see [multi-omics](28-multi-omics.html)). A soft chip with 50 parallel microscopic channels is clamped onto the tissue, and each channel delivers a different DNA barcode. The chip is removed, a second one is clamped on with its channels at right angles, and a second set of barcodes flows through. Barcodes are joined to the molecules in place (ligated), so each crossing ends up with its own pair[@liu2020dbit].

<div class="stagebox hero" data-scene="channels" data-label="A tissue section barcoded by two chips with parallel channels at right angles, giving every crossing its own pair of barcodes">
<div class="view"><div class="fallback">Loading 3D scene…</div></div>
<div class="bar">
<button type="button" class="ctl" data-act="prev">Previous step</button>
<button type="button" class="ctl" data-act="play">Play</button>
<button type="button" class="ctl" data-act="next">Next step</button>
<span class="grow"></span><span class="scale" data-count></span><span class="scale">Illustration, not to scale. Drag to rotate.</span>
</div>
<p class="caption" aria-live="polite">Barcodes flow one way, then across, and each crossing gets its own pair.</p>
</div>

With 50 channels each way there are `50 × 50 = 2,500` pixels. The pixel size is set by the channel width, and the mapped area by how many channels fit. A later design bent 100 channels in a serpentine path to reach 10,000 pixels of 20 µm[@zhang2023atacrna].

A pixel is a square of tissue, not a cell. It may hold parts of several cells, and tissue under the channel walls, between pixels, is not barcoded. {{tag:general}}

## Spatial ATAC-seq and spatial CUT&Tag

**Spatial-ATAC-seq** runs the Tn5 step on the whole section first and then barcodes with crossing channels[@deng2022atac]. The authors went through several versions of the chemistry. One change was to lighten fixation, from 4% formaldehyde to 0.2% for 5 minutes. They mapped mouse embryos, mouse and human brain, and human tonsil[@deng2022atac].

**Spatial-CUT&Tag** does the same with antibodies guiding the enzyme. It was shown for three marks: H3K27me3, which goes with silenced genes, H3K4me3, which marks active promoters, and H3K27ac, which marks active enhancers and promoters[@deng2022cuttag]. A [[promoter]] is the stretch where a gene is read from; an [[enhancer]] is a stretch, often far away, that raises how strongly a gene is read. {{tag:general}}

A published protocol covers both assays, down to 10 µm pixels, with four samples processed in 2 to 3 days. It states that a high-performance computing environment is needed for the analysis, and that designing the barcodes and making the channel chips is an advantage to know how to do[@farzad2024].

### How much comes out of one pixel

The usual yield measure is the number of **unique fragments** per pixel: distinct pieces of DNA after copies made by amplification are removed. {{tag:general}} Two quality measures go with it. [[tss enrichment|Enrichment at transcription start sites]] (TSS) asks whether cuts pile up at gene starts, where chromatin is often open; the fraction of reads in peaks (**FRiP**) asks how much of the data falls in regions that stand out from the background. {{tag:general}}

| Study and sample | Pixel | Median unique fragments per pixel | Other reported quality |
| --- | --- | --- | --- |
| ATAC, mouse embryo E11 / E13[@deng2022atac] | 50 µm | 36,303 / 100,786 | 15% / 14% of fragments at TSS regions; 10% / 8% in peaks |
| ATAC, mouse brain / human tonsil[@deng2022atac] | 20 µm | 7,647 / 14,939 | 18% at TSS regions; 24% / 14% in peaks |
| CUT&Tag, embryo, H3K27me3 / H3K4me3 / H3K27ac[@deng2022cuttag] | 50 µm | 9,788 / 16,777 / 19,721 | 16% / 67% / 16% in peaks |
| CUT&Tag, same three marks[@deng2022cuttag] | 20 µm | 10,064 / 7,310 / 13,171 | 20% / 37% / 12% in peaks |

Do not rank assays from this table: samples, marks and sequencing effort differ. FRiP depends strongly on the mark, because a mark confined to narrow sites concentrates its reads. {{tag:general}}

The ATAC authors compared with a commercial single-cell ATAC data set, which had a median of 17,321 unique fragments per cell, 23% at TSS regions and 0.4% mitochondrial reads, against 13% mitochondrial reads in their brain sample[@deng2022atac]. Mitochondrial DNA is not wrapped in histones, so Tn5 cuts it readily; those reads say little about gene control. {{tag:general}}

Both papers also used imaging to pick out pixels containing a single nucleus, whose data can then be treated like single-cell profiles[@deng2022atac;@deng2022cuttag]. For CUT&Tag, such pixels had a lower fraction of reads in peaks than dissociated single-cell CUT&Tag; the authors suggest frozen sections as a likely reason[@deng2022cuttag].

## Other routes

**On barcoded capture slides.** A method also called spatial ATAC tags open DNA in a section sitting on a commercial spot array, then guides the fragments onto the barcoded oligos with a connecting "splint" oligo[@llorens2023]. No microfluidic chip is needed, and the same section is immunostained and imaged first. With 55 µm spots, the authors report medians of 6,100, 3,100 and 7,100 unique fragments per spot in three embryo stages, and applied it to a human breast cancer[@llorens2023].

**By punching and indexing.** **sciMAP-ATAC** takes small punches from a section and profiles their cells one by one by combinatorial indexing (see [single-cell omics](07-single-cell.html)). Each cell is single, but its position is known only to within a 214 µm cube[@thornton2021].

**By imaging.** **Epigenomic MERFISH** uses CUT&Tag chemistry to place a promoter for an RNA polymerase next to the marked DNA, transcribes many RNA copies in place, and reads them with [MERFISH](14-merfish.html)[@lu2022]. It gives single cells and positions inside the nucleus, but only for chosen sites. The authors note that its detection efficiency is lower than that of RNA or DNA MERFISH[@lu2022].

| Route | What a measurement is | Which sites | Needs |
| --- | --- | --- | --- |
| Crossing channels | A square pixel | Genome-wide | Custom chips |
| Capture slide | A spot | Genome-wide | Barcoded array |
| Punches with indexing | A single cell, coarse position | Genome-wide | Combinatorial indexing |
| Epigenomic MERFISH | A single cell, precise position | A designed panel | Imaging system |

## DNA methylation

Methylation of cytosine cannot be seen by ordinary sequencing; the usual trick is to convert unmethylated C so that it reads differently. {{tag:general}} A spatial method published in 2025, **spatial-DMT**, joins crossing-channel barcoding with an enzyme-based conversion (instead of the harsher chemical, bisulfite) and measures RNA from the same section[@lee2025dmt]. It was shown on mouse embryos and postnatal brain, with pixels of 50, 20 and 10 µm. The authors state that the conversion does not tell 5-methylcytosine from 5-hydroxymethylcytosine, a related modification[@lee2025dmt].

The folding of chromatin in three dimensions is a further layer. Co-profiling it with accessibility on sections was reported in 2026[@wang2026hic], and imaging approaches to genome folding appear in [spatial genomics](27-genomics.html).

## Analysing the data

The raw output is paired sequence reads. A common chain is: pull the two barcodes out of each read, align the genomic part, remove duplicates, and write a **fragment file** listing each unique fragment with its pixel[@farzad2024;@deng2022atacdata]. From there: {{tag:general}}

1. **Quality control** per pixel: unique fragments, enrichment at gene starts, mitochondrial share, and the pattern of fragment lengths.
2. **Build a table** of pixels by genomic windows ("tiles") or by [[peak calling|peaks]].
3. **Reduce and cluster**, after weighting that suits mostly empty tables.
4. **Summarise per gene.** A "gene activity score" adds up accessibility in and near a gene. It is a stand-in, not an expression measurement. For a silencing mark, a high score means the opposite.
5. **Interpret** with marker genes, DNA-sequence motifs of transcription factors, or a matched single-cell reference.

The data are very sparse. If a pixel holds 20 cells, there are about 40 copies of a given site in it, and only some are cut, ligated and sequenced. A zero usually means "not seen", not "closed". {{tag:teach}}

<details class="deeper"><summary>Go deeper: why clustering needs care</summary>

In a table of pixels by tiles, most entries are zero and the rest are close to 0 or 1 in meaning. The total number of fragments per pixel varies widely and can become the strongest pattern in the data. A common remedy is **TF-IDF** weighting, borrowed from text search, which down-weights tiles open everywhere and pixels with many fragments. A reduction step then follows, and any component that mostly tracks sequencing depth is dropped. The spatial-ATAC-seq authors used an iterative version of this idea[@deng2022atac]. {{tag:general}}

Peaks called from all pixels together favour common cell types. A rare cell type may have its sites missed, so peaks are often called again within clusters. {{tag:general}}

</details>

## Worked example: one mouse brain section

{{example:atac}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-r Rscript examples/07_spatial_atac.R
conda run --no-capture-output -n spatial-py node build.mjs
```

Running the script replaces the results shown above with yours after the rebuild. The results as first published are saved in `examples/output_original/`. Some sentences in the results and elsewhere in the chapter quote the original numbers or settings and will not change by themselves.

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `sizes` (30) | 5,000 and 20,000 | the effect of tile width |
| `top` (86) | 25,000 | keeping more or fewer tiles |
| `nv` (92) | 30 | more or fewer components |
| `0.75` depth cut (96) | 0.75 | what happens when components that follow depth are kept or dropped |
| `K` (118) | 6 | fewer groups in the map |
| `variants` (124) | five settings | your own comparisons |

- Edit `examples/07_spatial_atac.R`.
- The fragments are read once and saved in `data/atac/counts.rds`. Delete that file after changing `sizes`.
- The map has six colours (line 152). Add more before setting `K` above 6.

## Pitfalls

- **Diffusion and leaks.** Barcode liquid can seep between channels, giving stripes; look for patterns that follow the channel directions. {{tag:general}}
- **Channel stripes and blank lanes.** A blocked channel removes a whole row or column. {{tag:general}}
- **Clamping damages tissue** or squeezes it, which can shift cells relative to the image. {{tag:general}}
- **Antibody quality** limits CUT&Tag. A weak antibody gives a map of background, which for Tn5 means open chromatin. The CUT&Tag authors checked how much signal could come from untethered enzyme[@deng2022cuttag].
- **Validation by the same data.** Marker sites chosen from clusters will of course differ between those clusters. Check against an independent source, such as histology or a separate reference. {{tag:general}}
- **Software maturity.** For the crossing-channel assays this handbook found protocol code rather than a maintained pipeline; see [chapter 50](50-spatial-atac-code.html).

## Explore the data

{{include:26-epigenomics-map}}

## Common confusions

- **"Open chromatin means the gene is on."** Openness is one condition; it can precede or outlast expression.
- **"A histone mark map is an expression map."** Some marks go with silencing.
- **"20 µm pixels are single cells."** Only some pixels hold one nucleus.
- **"No reads, so the region is closed."** At this depth most open sites are missed in any one pixel.
- **"Spatial ATAC is one method."** The name covers both crossing-channel and capture-slide assays, with different pixel shapes.

## Check yourself

<details class="answer"><summary>What is the difference between ATAC-seq and CUT&Tag?</summary>

ATAC-seq lets Tn5 tag wherever DNA is accessible. CUT&Tag uses an antibody to hold Tn5 next to a chosen protein or mark.

</details>

<details class="answer"><summary>A device has 50 channels in each direction. How many pixels, and how are they told apart?</summary>

2,500. Each pixel has a unique pair of one barcode from the first flow and one from the second.

</details>

<details class="answer"><summary>Why is DNA-based data sparser per position than RNA data?</summary>

A diploid cell has about two copies of a site, whereas a gene can have many RNA copies, and each step loses some.

</details>

<details class="answer"><summary>A cluster has high gene activity for a gene when measuring H3K27me3. What does that suggest?</summary>

The opposite of activity: this mark goes with silencing, so the gene is likely repressed there.

</details>

<details class="answer"><summary>Your pixel map shows a bright horizontal band across the whole square. What would you suspect first?</summary>

A technical effect along one channel, such as uneven flow or leakage, before any biology.

</details>

## What is not covered or not verified here

- Chromatin background, the analysis steps and the practical pitfalls are standard knowledge not checked against a source.
- The ATAC-seq, CUT&Tag, protocol and sciMAP-ATAC papers and the 2026 chromatin-folding method were checked by abstract only.
- The worked example does not compute TSS enrichment, does not name its groups and uses a single section.
- Commercial services and kits for spatial epigenomics were not surveyed.
- No head-to-head benchmark of these assays on matched tissue is cited.

## References

{{references}}
