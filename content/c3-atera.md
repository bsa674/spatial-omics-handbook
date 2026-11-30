# Atera

<p class="lede">Atera is 10x Genomics' newest platform, announced in April 2026 and shipping from September 2026. It aims to image the whole transcriptome in place. Almost everything known about it so far comes from the company.</p>

<p class="meta">Chapter C3. Reading time about 4 minutes. Helpful first: <a href="c2-xenium.html">Xenium</a>.</p>

{{include:c3-atera-status}}

## What you will be able to do

- Say what Atera is claimed to do and what has been shown independently.
- Tell a current feature from a planned one.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:vendor}} marks company statements, read on 25 November 2026. {{tag:general}} marks background not checked against a source here. Products change quickly: treat every specification as a snapshot.

## What the company says

- Atera was announced on 18 April 2026 as an in situ platform for whole-transcriptome analysis at single-cell sensitivity, for fresh frozen and FFPE tissue[@atera2026] {{tag:vendor}}.
- A release of 29 September 2026 says it is shipping to customers, and shows early-access results from human skin and duodenum[@atera2026ship] {{tag:vendor}}.

| Listed as future, not available at that date | Source |
| --- | --- |
| Automated slide preparation on the instrument | [@atera2026ship] |
| RNA and protein in the same cell | [@atera2026ship] |
| Targeted mutation detection | [@atera2026ship] |
| Mouse whole-transcriptome assay | [@atera2026ship] |

## The first outside evaluation

A preprint from researchers at Stanford and Leiden compared Atera with Xenium on human ductal carcinoma in situ, an early form of breast cancer, in FFPE[@wu2026atera]. {{tag:preprint}} It has not been peer reviewed.

- The Atera assay covered about 18,000 genes; the Xenium panels had 280 and 5,000.
- Atera gave the most transcripts and genes per cell, then the 280-gene panel, then the 5,000-gene panel. One exception: plasma cells and T cells showed more genes with the 280-gene panel.
- With genes spread along every chromosome arm, the authors could infer gains and losses of DNA in single cells, and checked these against whole-genome sequencing of 16 dissected regions.

Read it with these limits:

- The clonal and immune findings come from a single tumour specimen, and the authors call for larger groups.
- The 5,000-gene data came from a different tissue block, so that comparison is not like for like.
- 10x Genomics supplied the datasets and adjacent sections. The authors report no financial or editorial support from the company.
- No negative control rate or false discovery rate was found in the parts that could be read.

## Before you plan around it

1. Ask for data from tissue and preservation like yours.
2. Ask for negative control rates and how they were calculated.
3. Ask what share of molecules is detected compared with an established method, not only how many genes.
4. Budget for large files and for analysis software that can handle them. {{tag:general}}

## Common confusions

- **Whole transcriptome in situ does not mean every molecule.**
- **Announced features are not shipping features.**
- **A preprint is not an independent benchmark that has passed review.**

## Check yourself

<details class="answer"><summary>1. Can Atera measure protein and RNA in the same cell today?</summary>

Not according to the September 2026 release, which lists it as a future capability.
</details>

<details class="answer"><summary>2. Why is the 5,000-gene comparison in the preprint weak?</summary>

It used a different tissue block, so differences may come from the tissue as much as the platform.
</details>

## What is not covered or not verified here

- No peer-reviewed study of Atera was found; the search was not exhaustive.
- The preprint's methods and competing-interest statement were available only as a machine summary.
- Chemistry, imaging area, throughput and price are not stated, because the company's product pages refused automated access.

## References

{{references}}
