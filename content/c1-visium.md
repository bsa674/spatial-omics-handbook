# Visium and Visium HD

<p class="lede">Visium is 10x Genomics' sequencing-based platform: RNA from a tissue section is captured on a slide that has position written into it. This chapter covers the spot version, the high-definition version, and what each can and cannot tell you.</p>

<p class="meta">Chapter C1. Reading time about 9 minutes. Helpful first: <a href="06-sequencing.html">sequencing and barcodes</a>.</p>

{{include:c1-visium-scene}}

## What you will be able to do

- Describe how position gets into a sequencing read.
- Compare spot-based Visium with Visium HD using their geometry.
- Choose between probe-based and poly(A) capture for a sample.
- Say what has been measured about performance, and by whom.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:vendor}} marks company statements, read on 25 November 2026. {{tag:general}} marks background not checked against a source here. Products change quickly: treat every specification as a snapshot.

## Where it comes from

In 2016 Ståhl and colleagues placed tissue sections on an array of reverse transcription primers carrying positional barcodes and sequenced the captured RNA[@stahl2016]. Visium is the commercial successor of that design. {{tag:general}}

{{include:c1-visium-flow}}

## The spot version

The slide carries about 5,000 round features, each 55 µm across with centres 100 µm apart, in a capture area of 6.5 × 6.5 mm[@oliveira2025]. All the primers in one [[spot]] share one [[spatial barcode]].

Two consequences follow from the geometry. Taking the spots as a regular hexagonal lattice {{tag:general}}, one 55 µm circle covers about 2,400 µm² of each 8,700 µm² of slide, a little over a quarter. And a spot is usually larger than a cell, so one measurement is a mixture; separating the mixture is called [[deconvolution]]. {{tag:general}} The 27% is arithmetic about area, not a measured capture rate.

## Two kinds of chemistry

**Probe-based.** Pairs of DNA probes bind side by side on a target RNA and are joined; the joined product is what gets captured and sequenced. In one company study the human probe set targeted 18,536 genes with 54,018 probes[@janesick2023]. Only genes with probes can be seen. This is the usual route for [[FFPE]] tissue, whose RNA is fragmented {{tag:general}}, and applying probes to frozen sections improved RNA recovery from specimens of moderate to low quality[@mirzazadeh2023].

**3' poly(A) capture.** Primers catch the tail at the end of messenger RNA, with no gene list. It depends more on intact RNA[@mirzazadeh2023]. 10x reported that it began shipping a Visium HD 3' assay in the second quarter of 2025[@tenx2025q2] {{tag:vendor}}.

## CytAssist

[[CytAssist]] is a benchtop instrument that moves the molecules to be captured from a section on an ordinary glass slide to the Visium slide[@janesick2023]. You can therefore stain and inspect the section first and choose the region. The company authors of the Visium HD paper say that its control of reagent flow limits free [[diffusion]][@oliveira2025].

CytAssist workflows can also read proteins with RNA: a 2023 release described a panel of 31 proteins alongside the whole transcriptome from one FFPE section[@tenx2023protein] {{tag:vendor}}.

## Visium HD

Visium HD replaces separated spots with a continuous lawn of 2 × 2 µm barcoded squares, about 11 million in each 6.5 × 6.5 mm capture area[@oliveira2025].

| | Spot version | Visium HD |
| --- | --- | --- |
| Feature | 55 µm circle | 2 × 2 µm square |
| Gaps between features | Yes | None by design |
| Features per 6.5 × 6.5 mm | About 5,000 | About 11 million |
| One feature compared with a cell | Larger | Much smaller |

All rows rest on the published dimensions[@oliveira2025], except the last, which is general knowledge {{tag:general}}.

A 2 µm square catches very few molecules, so squares are pooled. The paper's analysis used 8 µm bins, which is 16 squares each, and also grouped the 2 µm squares that fell under each stained nucleus[@oliveira2025]. A square size is not a resolution: molecules drift, and cells do not follow a grid. {{tag:general}} See [chapter 19](19-high-resolution.html).

The product was released commercially on 26 March 2024 for human and mouse FFPE samples, run only with CytAssist[@tenx2024hd]. In February 2025 the company stated compatibility with FFPE, fresh frozen and fixed frozen tissue[@tenx2025roadmap] {{tag:vendor}}.

## What has been measured

**The company's own paper** studied FFPE human colorectal cancer from five patients; all authors worked at 10x[@oliveira2025].

- For marker genes in normal colon, 98.3% to 99% of transcripts fell in the expected tissue structures, with 0.97% to 1.73% in neighbouring ones.
- Compared with Xenium, an imaging method, on the 422 genes of a shared panel, Xenium was about 5.7 times more sensitive per gene. Visium HD nevertheless captured about 6.5 times more transcripts in total, because it is not limited to a panel.
- The authors note that the small number of samples prevents broad conclusions.

**An independent benchmark** compared four platforms on colon, liver and ovarian tumours. Among its two sequencing methods, Visium HD FFPE had higher sensitivity and specificity than Stereo-seq v1.3, and the authors suggest targeted probe capture and less diffusion as likely reasons. It also showed lower sequencing saturation at similar depth, meaning more reads were needed to exhaust the library[@ren2025]. Note that Visium HD was run on FFPE and Stereo-seq on fresh frozen tissue, so preservation differed as well as platform[@ren2025].

A comparison of 11 sequencing-based methods identified molecular diffusion as a factor that varies between methods and tissues and changes the effective resolution[@you2024].

## Worked numbers: how thin is one square?

Suppose a cell of about 10 × 10 µm yields 500 molecules in total. {{tag:teach}} It covers 25 squares of 2 µm, so each holds 20 molecules on average, spread over thousands of possible genes. Most genes in most squares are zero. Pooling into an 8 µm bin gives about 320 molecules, but a bin that size can straddle two cells.

## Choosing

| If you need | Consider |
| --- | --- |
| Many genes across a section, unknown targets | Visium HD, or another capture method |
| Cell-level detail for a known gene list | An imaging method such as <a href="c2-xenium.html">Xenium</a> |
| Existing data comparable with an older study | The same assay version as that study |

These are starting points, not recommendations. {{tag:general}}

## Common confusions

- **A spot is not a cell.**
- **2 µm squares do not mean 2 µm resolution.**
- **Whole transcriptome means every gene can be detected, not that every molecule is.**
- **Probe-based "whole transcriptome" is still limited to the probe set.**

## Check yourself

<details class="answer"><summary>1. Why can a small cluster of cells be missed by the spot version?</summary>

Spots cover only about a quarter of the area, so a small structure can lie largely between them.
</details>

<details class="answer"><summary>2. How many 2 µm squares make one 16 µm bin?</summary>

16 / 2 = 8 along each side, so 64 squares.
</details>

<details class="answer"><summary>3. Your samples are old FFPE blocks. Which chemistry would you look at first, and what limit comes with it?</summary>

Probe-based capture. You see only genes that have probes.
</details>

<details class="answer"><summary>4. Xenium was more sensitive per gene, yet Visium HD captured more transcripts. How can both be true?</summary>

Xenium measured only its panel's genes. Visium HD caught fewer molecules of each, across far more genes.
</details>

## What is not covered or not verified here

- 10x Genomics' product pages refused automated access, so current prices, kit versions, sequencing recommendations and larger capture formats are not stated.
- Company statements come from press releases read through a summarising tool; check exact wording at the source.
- No Visium analysis has been run for this handbook yet.

## References

{{references}}
