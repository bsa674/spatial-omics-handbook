# Xenium

<p class="lede">Xenium is 10x Genomics' imaging platform. It counts chosen RNAs where they sit, using probes that are closed into circles, copied many times and read over repeated cycles.</p>

<p class="meta">Chapter C2. Reading time about 9 minutes. Helpful first: <a href="15-in-situ-sequencing.html">in situ sequencing and padlock probes</a>.</p>

{{include:c2-xenium-scene}}

## What you will be able to do

- Explain the steps from probe to decoded transcript.
- Read the controls and quality values in a Xenium result.
- Separate company evidence from independent evidence.
- Recognise spillover and why it matters.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:vendor}} marks company statements, read on 25 November 2026. {{tag:general}} marks background not checked against a source here. Products change quickly: treat every specification as a snapshot.

## The chemistry

1. A 5 µm section is placed on a Xenium slide[@janesick2023].
2. Gene-specific DNA probes bind their RNA and are ligated into circles[@janesick2023]. These are [[padlock probe|padlock probes]].
3. [[Rolling circle amplification]] copies each circle many times[@janesick2023].
4. Fluorescent probes read the copies over repeated cycles of imaging; the pattern across cycles is decoded into a gene.

Because only chosen genes have probes, Xenium is a targeted method. {{tag:general}}

{{include:c2-xenium-flow}}

## From images to a table

The instrument decodes spots and gives each transcript a quality score, written as Q; analyses often keep only transcripts above a threshold such as Q20[@janesick2023]. Some probes and some codewords are reserved as controls that should never be seen, which gives an estimate of false calls[@janesick2023].

Cells are then drawn and transcripts assigned to them. In the first paper, nuclei stained with DAPI were expanded outwards by up to 15 µm or until they met another cell[@janesick2023]. That is a guess about where cytoplasm lies, and it matters for every downstream number. {{tag:general}}

## Products and dates

| When | What | Source |
| --- | --- | --- |
| December 2022 | Platform launched, with the Xenium Analyzer instrument and panels of hundreds of genes | Release[@tenx2022xenium] {{tag:vendor}} |
| By 2025 | Xenium Prime 5K, a panel of 5,001 human genes | Used and described in a benchmark[@ren2025] |
| August 2025 | Xenium Protein: RNA and protein in the same cell and section in one run, with protein subpanels | Release[@tenx2025xprotein] {{tag:vendor}} |

10x has since launched a separate whole-transcriptome platform, [Atera](c3-atera.html).

## The first paper (company authors)

It used development chemistry and a prototype instrument on FFPE human breast cancer, with a 313-gene panel (280 from a breast panel plus 33 added) and 15 cycles of images[@janesick2023].

- Negative control probes were 0.026% and decoding controls 0.01% of transcripts at Q20 or better.
- On the same 313 genes, the median was 62 genes detected per cell, against 34 for single-cell sequencing of fixed material.
- Visium, which covers the whole transcriptome, gave 3.6 times more transcripts in total over the shared region.

## Independent evidence

Each study describes its own tissue, panels and software versions.

**Across 25 datasets.** With default segmentation there were on average 186.6 reads per cell and 76.8% of reads were assigned to cells, with no obvious difference between fresh frozen and FFPE sections. Detection efficiency was 1.2 to 1.5 times that of single-cell sequencing with Chromium v2 chemistry, depending on metric and region[@marcosalas2025].

**Against other platforms.** On colon, liver and ovarian tumours, Xenium 5K was more sensitive than CosMx 6K for several marker genes and showed a lower share of negative control signal. Across whole panels the answer depended on the tumour: higher than CosMx in liver, lower in ovary[@ren2025].

**A different result.** In FFPE intestine from people with and without inflammatory bowel disease, CosMx tended to detect more efficiently than Xenium on commercial panels, and Xenium's performance was associated with tissue type, block quality and panel size[@li2026ibd]. The two companies' panels, tissues and metrics differ between these studies, so neither settles the question. [Chapter 17](17-commercial-imaging.html) discusses more comparisons.

## Two things to watch

**Bigger panels can lose sensitivity per gene.** On 194 genes shared between a targeted lung panel and the 5K panel, the 5K assay detected considerably fewer transcripts. The authors say this probably reflects protocol changes, such as fewer probes to limit optical crowding[@bilous2026].

**Spillover.** Molecules from a neighbouring cell can be counted as your cell's own. In more than 40 breast and lung tumour sections, small cells with little RNA, such as T cells, next to malignant cells that release much RNA were especially vulnerable[@bilous2026]. This can look like an interaction between cell types. The same authors propose a correction method, called SPLIT[@bilous2026].

## Worked numbers: reading a control rate

A run yields 1,000,000 transcripts passing the quality threshold, of which 260 are negative control probes. {{tag:teach}} That is 0.026%. It does not mean 99.974% of the real calls are correct: controls estimate one kind of error, not spillover, wrong segmentation or molecules that were never detected. {{tag:general}}

## Common confusions

- **A high transcript count per cell can include a neighbour's molecules.**
- **A gene absent from the panel is not absent from the tissue.**
- **Q20 is a decoding quality, not a measure of sensitivity.**
- **Results from one panel do not carry over to another.**

## Check yourself

<details class="answer"><summary>1. Why is rolling circle amplification needed?</summary>

One probe gives too little light. Copying the circle many times lets many fluorescent probes bind in one place.
</details>

<details class="answer"><summary>2. A T cell next to a tumour appears to express a tumour gene. What would you check?</summary>

Whether the molecules lie at the cell boundary, whether the result survives nucleus-only counting or a contamination correction, and whether protein staining agrees.
</details>

<details class="answer"><summary>3. Why might 5,000 genes not be better than 300 for your question?</summary>

Per-gene detection can be lower on the larger panel. If your genes fit in a small one, you may count more of each.
</details>

## What is not covered or not verified here

- 10x Genomics' product pages refused automated access, so current run time, imageable area, panel catalogue and prices are not stated.
- Press releases were read through a summarising tool; check exact wording at the source.
- Software versions change decoding and segmentation. Record yours.
- No Xenium analysis has been run for this handbook yet.

## References

{{references}}
