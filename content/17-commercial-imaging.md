# Commercial in situ platforms

<p class="lede">Several companies sell instruments that run the whole imaging experiment, from probes to a table of transcripts and cells. This chapter says how they differ, what the makers claim, and what independent comparisons have and have not shown.</p>

<p class="meta">Chapter 17. Reading time about 13 minutes. Helpful first: chapters 14 to 16.</p>

## What you will be able to do

- Match each main platform to its underlying chemistry.
- Tell a vendor claim from an independent measurement.
- Read a benchmark and say which tissue, preservation, panel and metric it tested.
- Explain why two good studies can disagree.
- Plan a small pilot on your own tissue.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:vendor}} marks company statements, all accessed on 25 November 2026. {{tag:general}} marks background not checked against a source here. {{tag:teach}} marks invented numbers. Products change quickly: treat every specification here as a snapshot.

## What you buy

A commercial platform usually bundles a [[gene panel]] and reagents, an instrument that pipettes and images automatically, and software that decodes spots and draws cell boundaries {{tag:general}}. The convenience is real. The price of it is that several steps are fixed by the maker, and a software update can change your numbers.

Most of these assays are targeted. You get counts only for genes with probes, even when the list runs to thousands.

Single platforms have their own chapters: [Visium](c1-visium.html), [Xenium](c2-xenium.html), [Atera](c3-atera.html), [CosMx and GeoMx](c4-cosmx-geomx.html) and [others](c5-more-platforms.html).

## Three chemistries

{{include:17-commercial-imaging-chemistry}}

**Xenium (10x Genomics).** [[Padlock probe|Padlock probes]] bind the RNA, are ligated into circles and copied by [[rolling circle amplification]]; fluorescent probes then read the copies over repeated cycles ([chapter 15](15-in-situ-sequencing.html)). In the first paper, by company authors using development chemistry and a prototype instrument, a 313-gene panel was run on 5 µm [[FFPE]] breast cancer sections, with 15 rounds of probe hybridisation and imaging. Some codewords and probes were reserved as controls, and each decoded transcript received a quality score[@janesick2023].

**CosMx (Bruker, formerly NanoString).** RNA is identified by multiple cycles of hybridisation of fluorescent molecular barcodes, with cells outlined using antibody stains. The company's platform paper reported 980 RNAs and 108 proteins in FFPE tissue[@he2022]. Its sensitivity and error figures are the maker's own.

**MERSCOPE (Vizgen).** This is the commercial form of MERFISH, with error-correcting barcodes read over many rounds ([chapter 14](14-merfish.html))[@chen2015].

## What the makers say now

Everything in this table is a company statement, not tested here. {{tag:vendor}}

| Product | Company statement | Source, accessed 25 November 2026 |
| --- | --- | --- |
| CosMx | More than 19,000 RNA targets; cyclic FISH chemistry; FFPE, fresh frozen, organoids and cultured cells | Product page[@cosmxpage] |
| Vizgen platform (MERSCOPE Ultra) | Up to 1,000 RNA targets with "MERFISH 2.0"; fresh frozen, fixed frozen, FFPE, cultured cells and more; MERSCOPE Ultra presented for high-throughput imaging | Product page[@vizgenpage] |
| Vizgen volumetric mapping | 3D measurement of thick tissue offered as a service; use on customers' MERSCOPE Ultra described as coming | Release, 8 June 2026[@vizgen2026volume] |
| Atera (10x Genomics) | New in situ platform for whole-transcriptome analysis at single-cell sensitivity, for fresh frozen and FFPE tissue | Release, 18 April 2026[@atera2026] |
| Pyxa (Stellaromics) | 3D imaging of hundreds of targets in intact tissue up to 100 µm thick | Release, 19 February 2026[@stellaromics2026] |

**Atera** was announced on 18 April 2026 with shipping expected in the second half of the year[@atera2026]. A release of 29 September 2026 states that it is shipping. The same release lists as future items, not current features: automated slide preparation, protein with RNA in the same cell, in situ mutation detection and a mouse whole-transcriptome assay[@atera2026ship] {{tag:vendor}}. A first outside comparison with Xenium has since appeared as a preprint on a single tumour specimen; see [Atera](c3-atera.html).

Other imaging platforms appear in the studies below, such as Molecular Cartography (Resolve Biosciences). This chapter is not a complete market list.

## How to read a comparison

Five quantities are often mixed up.

- **[[Sensitivity]]**: how many of the real molecules are counted. It is rarely known directly. Studies use the count on genes shared between platforms, or a comparison with another method.
- **Total counts**: depend on how many genes are on the panel.
- **[[Specificity]]**: estimated with [[negative control probe|negative control probes]] and [[negative control code|negative control codes]].
- **Concordance**: agreement with single-cell RNA sequencing or another reference.
- **Cell-level quality**: depends on [[segmentation]] as much as on chemistry.

### Worked numbers: why the controls are rescaled

A raw fraction of control calls is unfair when platforms have different numbers of genes and of controls. One benchmark therefore computed a [[false discovery rate]] as blank calls divided by all calls, multiplied by the number of panel genes divided by the number of blank codes[@wang2025]. With invented numbers: {{tag:teach}}

| Quantity | Run P | Run Q |
| --- | --- | --- |
| All calls | 1,000,000 | 1,000,000 |
| Blank calls | 400 | 400 |
| Panel genes | 400 | 1,000 |
| Blank codes | 20 | 100 |
| Raw blank fraction | 0.04% | 0.04% |
| Rescaled | `0.04% x 400 / 20 = 0.8%` | `0.04% x 1000 / 100 = 0.4%` |

The same raw fraction gives estimates that differ by a factor of two. Check which one a paper reports.

## Independent comparisons

None of these studies ranks all current products, and none of those in the table tested Atera. Read each as a statement about its own tissue, preservation, panels and software versions.

| Study | Tissue and preservation | Imaging platforms |
| --- | --- | --- |
| Marco Salas 2025[@marcosalas2025] | 25 Xenium datasets, fresh frozen and FFPE; cross-platform part on mouse brain | Xenium against other platforms' datasets |
| Wang 2025[@wang2025] | FFPE multi-sample slides ([[tissue microarray]]), 17 tumour and 16 normal types | Xenium, CosMx 1,000-plex, MERSCOPE |
| Ren 2025[@ren2025] | Colon, liver and ovarian cancers; FFPE for the imaging methods | CosMx 6K, Xenium 5K (plus two sequencing methods) |
| Li 2026[@li2026ibd] | FFPE intestinal biopsies, inflammatory bowel disease and controls | CosMx, Xenium |
| Rademacher 2025[@rademacher2025] | Fresh frozen medulloblastoma, four patients | Xenium, MERSCOPE, Molecular Cartography, RNAscope (plus Visium) |

### Marco Salas 2025: Xenium in depth

Across 25 datasets the default segmentation gave on average 186.6 reads per cell, with about 77% of reads assigned to cells[@marcosalas2025]. For the cross-platform comparison the authors took mouse brain datasets from publications and company websites and re-segmented them in a common way. Xenium's detection efficiency was similar to MERSCOPE and Molecular Cartography, and 1.2 to 1.5 times that of single-cell RNA sequencing with Chromium v2 chemistry. On their specificity measure all platforms averaged above 0.8; Xenium was slightly below the other commercial platforms except CosMx, which was lowest[@marcosalas2025].

On analysis, enlarging nuclear outlines by a fixed distance could misassign reads to neighbours. A combination using the Baysor segmentation tool did best in their test, while the default nuclear masks were adequate for the main cell populations[@marcosalas2025].

Caveats: the compared datasets were not made from the same tissue block, and the authors call the results a current snapshot. One senior author was an adviser to 10x Genomics when the paper was first submitted[@marcosalas2025].

### Wang 2025: many FFPE tissues

Serial sections of the same microarrays went to Xenium, CosMx and MERSCOPE. Samples were not screened for RNA integrity beforehand[@wang2025]. On matched genes in the 2024 runs, Xenium's breast panel gave about 2-fold more counts than the CosMx panel, and CosMx a median of 11-fold more than MERSCOPE. Xenium had the lowest false discovery rate, and CosMx the highest in 15 of 22 tissue combinations. CosMx detected the highest fraction of its genes above background in 15 of 22. Its higher agreement with single-cell data across all genes largely disappeared when only shared genes were compared[@wang2025].

Important caveats: in one main 2024 run the baking time was matched across platforms, departing from the makers' instructions, and the authors attribute a large drop in MERSCOPE counts between years mainly to that change. They conclude that MERSCOPE results were highly sensitive to sample quality and processing. Software on CosMx and Xenium also changed between the two years[@wang2025].

### Ren 2025: two high-plex panels

Xenium 5K (5,001 genes) and CosMx 6K (6,175 genes) were run on serial sections, with protein imaging on adjacent sections as a reference. CosMx gave more transcripts in total, but its per-gene counts agreed less with matched single-cell RNA sequencing, and it showed more negative control signal. Xenium 5K was more sensitive for several marker genes and did better on segmentation and cell type annotation. Across whole panels the sensitivity result depended on the cancer: Xenium was higher in liver and lower in ovary[@ren2025]. The authors note that the protein reference came from neighbouring sections, that alignment and segmentation relied on commercial pipelines, and that only freshly collected samples were studied[@ren2025].

### Li 2026: inflamed gut

Here the direction was different. On 119 genes shared between a 950-gene CosMx panel and a 377-gene Xenium panel, CosMx detected more genes and transcripts per cell. About a third of Xenium cells, against 0.35% of CosMx cells, had fewer than 5 transcripts. Xenium data quality fell with lower RNA quality ([[DV200]]) while CosMx showed no such link in this cohort. CosMx 6K also gave higher counts than Xenium 5K on shared genes[@li2026ibd]. Both companies supplied free or discounted reagents. The authors state that neither was involved in design or conduct, but both could review the data from their own platform and give input on the analyses[@li2026ibd].

### Rademacher 2025: a fresh frozen tumour

Panels of 100 (Molecular Cartography), 138 (MERSCOPE) and 345 genes (Xenium) shared 96 genes. Per cell, sensitivity differences among these instruments were minor, though Molecular Cartography gave the most transcripts per fixed-size area. Estimated false discovery rates were about 0.4% for Molecular Cartography, 0.5% for Xenium and 5.2% for MERSCOPE. Yet for the pattern of gene pairs that occur together, judged on 10 genes against RNAscope, MERSCOPE agreed best[@rademacher2025]. Reimaging slides afterwards with a confocal microscope improved segmentation on Molecular Cartography and Xenium; this was not possible for MERSCOPE, whose clearing removes most of the tissue[@rademacher2025].

### Why can the results disagree?

Wang, Ren and Li all compared CosMx with Xenium in FFPE, and did not reach the same picture. They differ in tissue and its damage, panels, years and software, which sections and areas were compared, and the metric (counts per core, per area or per cell after filtering) {{tag:general}}. The studies cannot tell us which difference explains the gap. Li and colleagues themselves say the reasons for Xenium's behaviour in their samples could not be fully determined[@li2026ibd].

A broader study of six cancer types in FFPE also compared Xenium and CosMx with sequencing-based Visium products, including Xenium's 377-gene and 5,000-gene panels on the same samples, and reported differences in transcript recovery despite shared chemistry[@cervilla2026].

## Two issues that cross platforms

### Bigger panels are not free

On 194 genes shared between a targeted lung panel and the Xenium 5K panel, the 5K assay detected considerably fewer transcripts in lung cancer FFPE sections. The authors say this probably reflects protocol changes such as fewer probes to limit crowding[@bilous2026]. Li and colleagues also found the lowest per-gene sensitivity for 5K among Xenium panels in colon[@li2026ibd]. Both are findings about these assays, not a law for all platforms.

### Spillover

[[Transcript spillover]] means that molecules from a neighbour are counted in your cell. In more than 40 breast and lung tumour sections profiled with Xenium, contamination rose with how many of the contaminating cell type surrounded a cell, and affected cells with little RNA, such as T cells, disproportionately[@bilous2026]. This can create apparent interactions between neighbouring cell types. The study covers Xenium only; the problem of assigning molecules to cells is shared by imaging methods generally {{tag:general}}.

<details class="deeper"><summary>Go deeper: a pilot experiment that answers your question</summary>

Use two or three blocks that span the quality you really have, including your worst. Cut serial sections for each platform on the same day. Agree a shared gene list. Report counts per matched gene per unit area (independent of segmentation) and per cell (dependent on it), negative control rates rescaled as above, agreement with a reference, and two or three genes that should never share a cell. Record instrument, chemistry and software versions. Decide beforehand what result would change your choice. A few sections cannot support general claims about platforms, only a decision for your project. {{tag:general}}

</details>

## Choosing: questions to ask

1. Which genes must be measured, and are they on a panel or can they be added?
2. Is the tissue FFPE or frozen, and how old and degraded?
3. How much area, how many samples, what turnaround?
4. Will you need the same section afterwards for staining or reimaging?
5. Can you export transcript coordinates and quality values, and re-segment yourself?
6. Which independent study is closest to your tissue, and what did it not test?

## Common confusions

- **"More transcripts means a better platform."** Counts depend on panel size, background and filtering.
- **"A benchmark settles it."** It describes its tissues, panels and software versions.
- **"Whole transcriptome means every molecule."** It describes how many genes are targeted, not the share of molecules caught.
- **"Single-cell sensitivity" or "subcellular resolution" means accurate cells.** Segmentation still decides.
- **"Peer-reviewed by company authors is independent."** It is reviewed, but not independent.

## Check yourself

<details class="answer"><summary>1. Platform A reports 3 times more transcripts per cell than B. What do you ask?</summary>

How many genes each panel has, whether the comparison used shared genes, how cells were outlined, which cells were filtered out, and what the negative controls show.
</details>

<details class="answer"><summary>2. Why might segmentation-free counts in fixed squares be useful?</summary>

They separate what was detected from how cells were drawn.
</details>

<details class="answer"><summary>3. Your FFPE blocks are old and variable. Which parts of the evidence matter most?</summary>

Studies that report the effect of RNA quality, such as Li 2026 and Wang 2025, followed by a pilot on your own blocks, since neither tested your tissue unless it is the same.
</details>

<details class="answer"><summary>4. A paper shows tumour genes in T cells next to a tumour. Is that biology?</summary>

Not necessarily. Spillover can produce it. Look for correction, nuclear-only analysis or protein staining.
</details>

## What is not covered or not verified here

- No Xenium or other vendor dataset is analysed here; the planned worked example has not been run.
- Vendor statements were not tested. Several 10x Genomics web pages refused automated access, so gene numbers, throughput, chemistry, area and price for Atera are not stated.
- Xenium's current official specifications were not checked on the product page.
- No peer-reviewed independent benchmark of Atera, MERSCOPE Ultra, MERFISH 2.0 or Pyxa was found; the search was not exhaustive.
- The CosMx platform paper and the six-cancer comparison were checked at abstract level only; most other papers in selected sections.
- Newer CosMx and Xenium software and chemistry than those tested may behave differently.
- Cost, hands-on time and many other platforms are not compared.

## References

{{references}}
