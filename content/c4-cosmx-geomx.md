# CosMx and GeoMx

<p class="lede">Bruker Spatial Biology sells two quite different instruments that came from NanoString. CosMx images molecules cell by cell. GeoMx collects and counts tags from regions you choose.</p>

<p class="meta">Chapter C4. Reading time about 8 minutes. Helpful first: <a href="17-commercial-imaging.html">commercial imaging platforms</a> or <a href="20-roi-methods.html">region-of-interest methods</a>.</p>

{{include:c4-cosmx-geomx-flow}}

## What you will be able to do

- Say how CosMx and GeoMx differ in what one data point is.
- Choose between them for a given question.
- Read the company specifications and the published evidence.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:vendor}} marks company statements, read on 25 November 2026. {{tag:general}} marks background not checked against a source here. Products change quickly: treat every specification as a snapshot.

## CosMx: molecules in cells

CosMx identifies RNAs by cycles of hybridisation with fluorescent barcodes and outlines cells using antibody stains. The company's first paper reported 980 RNAs and 108 proteins in FFPE tissue[@he2022].

The current product page states[@cosmxpage] {{tag:vendor}}:

- more than 19,000 RNA targets, and targeted assays of up to 6,000;
- up to 64 proteins, which it says can be read with the RNA on the same FFPE section;
- FFPE, fresh frozen, organoids and cultured cells;
- a mouse whole-transcriptome assay now shipping.

### Published comparisons

| Study | Finding about CosMx |
| --- | --- |
| Colon, liver and ovarian tumours[@ren2025] | The 6,175-gene panel agreed less with protein imaging on neighbouring sections than Xenium 5K did |
| Inflammatory bowel disease, FFPE intestine[@li2026ibd] | Tended to detect more efficiently than Xenium on commercial panels, and stayed stable across fixation and sectioning variation |

The two point in different directions on different measures and tissues. Neither is a general ranking.

## GeoMx: regions you choose

[[Digital Spatial Profiling]] joins each antibody or RNA probe to a DNA tag by a link that light breaks. You draw a region on a stained section; ultraviolet light releases the tags there; they are collected and counted. {{tag:general}}

The first paper, from the company, used it on FFPE tissue[@merritt2020]:

- regions covering 1 to about 5,000 cells;
- up to 44 proteins and 96 genes read with a barcode counter, or 1,412 genes by sequencing;
- RNA detection feasible down to about 600 transcripts in a region.

A later company paper extended the probes to the protein-coding genes of human and mouse, reporting robust detection down to about 100 transcripts per region in cell line tests[@zimmerman2022].

The current product page states[@geomxpage] {{tag:vendor}}: whole-transcriptome RNA assays; FFPE and fresh frozen; readout by sequencing or the nCounter instrument; resolution that is "multicellular" for RNA and "single-cell" for protein. The same page gives protein capacity both as "96+" and as "up to 1200", so ask which applies to the panel you want.

## Side by side

| | CosMx | GeoMx |
| --- | --- | --- |
| One data point | A molecule, then a cell | A region you drew |
| Position | Imaged | Known because you chose it |
| Read by | The instrument's own imaging | Sequencing or nCounter |
| Good for | Which cells are where | Comparing defined regions across many samples |
| Main risk | Segmentation and background | Mixed cells; unchosen areas unseen |

The last two rows are general guidance. {{tag:general}}

## Worked numbers: region size and cell number

A circular region 200 µm across has an area of about 31,400 µm². If each cell takes about 100 µm² of the section {{tag:teach}}, that is about 310 cells. A 50 µm region holds about 20, so a rare transcript is far more likely to be missed.

## Common confusions

- **GeoMx is not a single-cell method for RNA.**
- **Light-selected is not cell-pure.** Cells overlap in a section.
- **"More than 19,000 targets" describes breadth, not sensitivity.**

## Check yourself

<details class="answer"><summary>1. You want to compare tumour centre with tumour edge in 60 patients. Which instrument is the natural first thought, and why?</summary>

GeoMx: you can pick the same two kinds of region in every sample. The cost is that you learn nothing about single cells.
</details>

<details class="answer"><summary>2. Two studies disagree about CosMx and Xenium. What do you compare before choosing?</summary>

Tissue, preservation, panel, software versions and the metric. Then run a pilot on your own blocks.
</details>

## What is not covered or not verified here

- Vendor statements were not tested.
- Capture area, throughput, run time and price were not stated on the pages read.
- Other Bruker spatial products are not covered.

## References

{{references}}
