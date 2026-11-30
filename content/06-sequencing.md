# Sequencing and barcodes

<p class="lede">A sequencer reads millions of short pieces of DNA, but on its own it cannot say which cell or which place each piece came from. The answer is to attach short known sequences, called barcodes, before the material is mixed, and to read them along with it.</p>

<p class="meta">Chapter 6. Reading time about 12 minutes. Helpful first: DNA, RNA and base pairing (<a href="04-molecules.html">chapter 4</a>).</p>

## What you will be able to do

- Explain how short-read sequencing by synthesis works.
- Describe how RNA is turned into a sequencing library.
- Say what PCR does and why it distorts counting.
- Use UMIs to count molecules, and spatial barcodes to place them.
- Follow data from a FASTQ file to a count matrix and name what is lost on the way.

{{include:06-sequencing-scene}}

## The idea of sequencing

**Sequencing** means finding the order of bases in a nucleic acid. The most widely used approach for counting molecules produces very many [[read|reads]], each a short stretch of sequence, typically some tens to a few hundred bases. {{tag:general}} "Short-read" distinguishes it from technologies that read much longer single molecules. Reviews describe both families of approach, those that maximise the number of bases read quickly and those that read long continuous pieces[@goodwin2016].

### Sequencing by synthesis

The method used on Illumina instruments works like this. Single DNA molecules are attached to a flat surface and copied in place, so that each becomes a small patch of identical copies, called a [[cluster]]. The copies then serve as templates for building new strands from nucleotides that carry a fluorescent dye and a reversible block. Images of the surface are analysed to produce the sequences[@bentley2008].

One cycle runs as follows, and the 3D view at the top of this page steps through it with invented reads. {{tag:general}}

1. Add all four labelled nucleotides. Each growing strand takes the one that pairs with the next base of its template.
2. The block stops it after exactly one addition.
3. Image the surface. The colour at each cluster says which base was added.
4. Remove the dye and the block.
5. Repeat. The number of cycles sets the read length.

A cluster is needed because one molecule's glow is faint. Within a cluster some strands fall behind or run ahead, so the signal becomes muddier as cycles go on and later bases tend to be less reliable. {{tag:general}} Some instruments use fewer than four colours and infer the base from combinations. {{tag:general}}

In **paired-end** sequencing, a fragment is read from both ends, giving two reads that belong together. {{tag:general}}

### Quality scores

Each called base comes with an estimate of how likely it is to be wrong. This idea was established with the `phred` program, whose error probabilities were shown to match observed error rates for the sequencing data of its day[@ewing1998]. The [[Phred score]] is `Q = -10 x log10(p)`, where `p` is the error probability. {{tag:general}}

| Q | Chance the base is wrong | Expected errors in 100 bases at this Q |
| --- | --- | --- |
| 10 | 1 in 10 | 10 |
| 20 | 1 in 100 | 1 |
| 30 | 1 in 1,000 | 0.1 |
| 40 | 1 in 10,000 | 0.01 |

## From RNA to a library

The sequencer reads DNA, so RNA is first copied into [[cDNA]] by [[reverse transcription]]. The enzyme, reverse transcriptase, needs a **primer**, a short piece of DNA already paired to the RNA, which it extends. {{tag:general}} The choice of primer decides what is captured:

- An **oligo(dT)** primer, a run of T bases, pairs with the [[poly(A) tail]]. It favours messenger RNA and usually yields sequence near the 3' end of each transcript. {{tag:general}}
- **Random primers** or **gene-specific probes** can reach RNA that has lost its tail or broken into pieces, which is why probe-based chemistry is used for fixed tissue. {{tag:general}}

A [[library]] is the collection of DNA molecules prepared for sequencing. Besides the insert (the part from your sample), each molecule carries **adapters**: known sequences at the ends that let it attach to the surface and give the sequencing primers a place to start. {{tag:general}} A **sample index** is a short barcode that identifies which sample a molecule came from, so that several libraries can share one run; separating them afterwards is **demultiplexing**. {{tag:general}}

Losses occur at each step. Only some RNA molecules are captured and copied, so a count is a sample of what was there, not a census. {{tag:general}}

## PCR and its side effect

The [[PCR|polymerase chain reaction]] (PCR) copies DNA by repeating three temperature steps: separate the strands, let primers pair, extend them. Each cycle can at most double the amount, so 15 cycles give at most `2^15`, or 32,768 copies of each starting molecule. {{tag:general}}

Real efficiency is below 100% and differs between molecules. One study found PCR during library preparation to be a principal source of bias against sequences with very high or very low G and C content, and reduced the bias by changing the conditions[@aird2011].

For counting this is a problem. If you see 1,000 reads of a gene, did the sample hold 1,000 molecules, or 10 molecules copied 100 times?

## UMIs: counting molecules, not reads

A [[UMI|unique molecular identifier]] (UMI) is a short, usually random, sequence attached to each molecule **before** amplification. All PCR copies inherit it. Reads that share a UMI, gene and location are counted once[@kivioja2012].

{{include:06-sequencing-umi}}

With a random UMI of 10 bases there are `4^10`, about 1 million, possibilities; with 12 bases, about 17 million. {{tag:general}} The number needed depends on how many molecules of the same gene can occur in the same place, because only those can be confused.

A worked example for one gene at one location {{tag:teach}}:

| Reads | UMI | Interpretation |
| --- | --- | --- |
| 40 | `AACGTGTCAA` | one molecule |
| 25 | `GGTACCTTGA` | one molecule |
| 1 | `GGTACCTTGC` | probably an error copy of the line above |
| 14 | `TTGCAAGGCT` | one molecule |

Eighty reads. Counting distinct UMIs naively gives 4 molecules; merging the single read that differs by one base gives 3. Errors in UMI sequences are common, and methods that group similar UMIs into networks improved quantification in simulations and real data[@smith2017].

Two limits remain. UMIs cannot recover molecules that were never captured. And an error-correction rule can merge two real molecules whose UMIs happen to be similar. {{tag:general}}

### Sequencing depth and saturation

**Depth** is how many reads you spend on a library. At first, new reads reveal new molecules. Later, most reads are further copies of molecules already seen. The share of reads that are such repeats is often reported as [[sequencing saturation]]. {{tag:general}} In the toy table, `1 - 3 / 80` is about 96%, so more reads would add little. {{tag:teach}} Software packages define the figure in slightly different ways. {{tag:general}}

## Spatial barcodes

A [[spatial barcode]] is a known sequence that stands for a position. The trick is to make the position part of the molecule itself.

In the approach called spatial transcriptomics, tissue sections are placed on an array of reverse transcription primers that carry unique positional barcodes. RNA from the section is captured and copied, and sequencing then gives expression data that keep their two-dimensional position[@stahl2016].

Slide-seq packs DNA-barcoded beads, 10 µm across, onto a surface. The beads land randomly, so their barcodes are first read on the surface to build a map; a frozen section is then placed on top and its RNA captured[@rodriques2019slideseq].

The same barcoding idea identifies single cells. Drop-seq encloses cells with barcoded material in tiny droplets, gives each cell's RNA its own barcode and sequences everything together[@macosko2015]. There the barcode says which cell, but not where it sat.

{{include:06-sequencing-read}}

A typical captured molecule therefore carries three pieces of information. {{tag:general}}

| Part | Answers | How it is known |
| --- | --- | --- |
| Spatial barcode | Where? | Looked up in a table of barcode to coordinates |
| UMI | Which original molecule? | Random; only compared with other UMIs |
| Insert (cDNA) | Which gene? | Matched to a reference genome or transcriptome |

Read layouts differ between methods and versions, so always take positions and lengths from the documentation of the kit you used. {{tag:general}}

Note what the barcode locates: the place where the RNA was **captured**. RNA can drift sideways before capture, and one capture spot may collect material from several cells. {{tag:general}} The Slide-seq authors reported no detectable difference in the dimensions of brain structures compared with in situ hybridization, suggesting little drift in their setting. In their cerebellum data, about two thirds of beads could be assigned to a single cell type and about one third showed two[@rodriques2019slideseq]. [Chapter 18](18-spot-arrays.html) and [chapter 19](19-high-resolution.html) compare array designs.

Barcodes also appear in imaging methods, where they are read under the microscope instead of by a sequencer. [Chapter 14](14-merfish.html) and [chapter 15](15-in-situ-sequencing.html) cover those.

## From FASTQ to a count matrix

The sequencer's images and base calls end up as text files in [[FASTQ]] format, which stores each read's sequence together with a quality score for every base[@cock2010]. Each read takes four lines. The example is invented {{tag:teach}}:

```
@read_001
ACGTTGCAAGGCTTACGGAT
+
IIIIIIIIIIIIIIFFFF:#
```

The lines are an identifier, the bases, a separator and the qualities. Each quality character encodes a number: in the common Sanger style, the character's ASCII code minus 33. {{tag:general}} So `I` is Q40 and `#` is Q2. The format has existed in at least three incompatible variants, so check which one old files use[@cock2010].

The usual processing steps are: {{tag:general}}

1. **Demultiplex** by sample index.
2. **Extract** the spatial barcode and UMI from their positions in the read.
3. **Correct barcodes.** Match each to the list of valid ones, perhaps allowing one error.
4. **Trim** adapter and other unwanted sequence.
5. **Align** the insert to a reference. [[alignment|Alignment]] finds where in the genome or transcriptome a read came from.
6. **Assign** the read to a gene using an annotation file that records where genes lie.
7. **Collapse UMIs** so that each molecule counts once.
8. **Write the matrix.**

Alignment of RNA reads to a genome has a twist: introns have been removed, so one read can match two stretches that are far apart. Aligners must handle such **spliced** matches; STAR is a widely cited example[@dobin2013].

A read may match several places, for instance in gene families, and pipelines differ in whether they discard or share such reads. {{tag:general}} The reference and annotation versions change the results, so record them. {{tag:general}}

The [[count matrix]] is a table with one row per gene and one column per location (or the reverse), each entry being a number of UMIs. A separate table gives each location's coordinates, and usually an image of the tissue goes with it. {{tag:general}}

| | spot 1 | spot 2 | spot 3 |
| --- | --- | --- | --- |
| Gene A | 3 | 0 | 0 |
| Gene B | 0 | 12 | 1 |
| Gene C | 0 | 0 | 0 |

The numbers are invented {{tag:teach}}. Real matrices are very large and mostly zeros, so they are stored in **sparse** formats that record only the non-zero entries. {{tag:general}} [Chapter 29](29-computing.html) covers file formats.

<details class="deeper"><summary>Go deeper: when do two molecules get the same UMI?</summary>

If `n` molecules of one gene at one location each draw a UMI at random from `m` possibilities, the expected number of distinct UMIs is `m x (1 - (1 - 1/m)^n)`. {{tag:general}} It assumes all UMIs are equally likely, which real mixtures only approximate.

| UMI length {{tag:teach}} | m | Molecules n | Expected distinct | Lost to collisions |
| --- | --- | --- | --- | --- |
| 5 | 1,024 | 100 | about 95 | about 5% |
| 10 | 1,048,576 | 100 | about 100 | under 0.01% |
| 5 | 1,024 | 1,000 | about 639 | about 36% |

So a short UMI undercounts the most abundant genes most, which compresses differences between genes. Longer UMIs or a correction formula address this, while adding more places for sequencing errors to occur. {{tag:general}}
</details>

## Common confusions

- **Reads are not molecules.** Without UMIs, amplification inflates and distorts counts.
- **UMI counts are not the number of molecules in the cell.** Capture is incomplete.
- **A spot is not a cell.** Depending on the method it may hold several cells or a fragment of one.
- **More depth is not more sensitivity without limit.** Once a library is saturated, extra reads mostly repeat what you have.
- **A spatial barcode and a UMI do different jobs.** One is looked up for position; the other only separates molecules.

## Check yourself

<details class="answer"><summary>1. A base has Q20. What does that mean?</summary>

The estimated chance that it is wrong is 1 in 100.
</details>

<details class="answer"><summary>2. You see 500 reads for a gene at one spot, all with the same UMI. How many molecules do you count?</summary>

One. The reads are copies from amplification.
</details>

<details class="answer"><summary>3. Why must the UMI be added before PCR?</summary>

Only then do all copies of one original molecule share it. Added afterwards, copies would receive different tags and be counted separately.
</details>

<details class="answer"><summary>4. Half of your reads have spatial barcodes that match nothing in the list. Name two possible causes.</summary>

Poor base quality in the barcode cycles, or the wrong barcode list or read positions for this kit or slide. Damaged or incomplete barcodes are another possibility.
</details>

<details class="answer"><summary>5. Why can a poly(A) capture method struggle with degraded FFPE RNA?</summary>

Fragments that have been separated from the tail cannot be captured by an oligo(dT) primer. Probe-based chemistry can target them directly.
</details>

## What is not covered or not verified here

- Sources were checked at abstract level, except Slide-seq, checked in the full text; the reference list says so for each.
- The chemistry cycle details, quality score formula, library structure and pipeline steps are standard background not checked against a source here.
- Read layouts, barcode and UMI lengths of commercial kits, and instrument specifications are deliberately left out.
- Long-read sequencing, sequencing chemistries other than reversible terminators, and variant calling are not covered.
- All example reads, UMIs and counts are invented.

## References

{{references}}
