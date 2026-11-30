# In situ sequencing

<p class="lede">One RNA molecule gives off too little light to survey a large piece of tissue quickly. In situ sequencing turns each captured molecule into a ball containing many copies of a short DNA barcode, then reads that barcode where it sits, over several rounds of imaging.</p>

<p class="meta">Chapter 15. Reading time about 16 minutes. Helpful first: chapter 14 for barcodes and Hamming distance.</p>

## What you will be able to do

- Explain how a padlock probe and rolling circle amplification make one bright spot from one molecule.
- Tell apart readout by ligation, by synthesis and by hybridisation.
- Decode a spot by hand and decide whether to trust it.
- Compare the targeted designs (padlock ISS, HybISS, STARmap, BaristaSeq) with untargeted FISSEQ.
- Say why these methods miss most molecules, and when that is acceptable.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## The idea: make the molecule bigger

[Chapter 14](14-merfish.html) described MERFISH, which gathers light by sticking many probes along one RNA. [[in situ sequencing|In situ sequencing]] (ISS) takes another route. It uses one probe to recognise a short stretch of the molecule, and then copies that probe many times on the spot. The copies stay together, so many dye molecules can bind in one place. The result is bright enough to image with a standard widefield fluorescence microscope, so large areas can be covered quickly[@gyllborg2020].

"Sequencing" needs a word of care. In most targeted versions, what is read is not the RNA of the cell. It is a barcode that the experimenter built into the probe. A few designs copy a stretch of the real sequence into the product and read that. The difference matters for what you can claim, so each method below states which it does.

## The padlock probe

A [[padlock probe]] is a single strand of DNA with three parts. The two ends, called arms, are complementary to two stretches of the target that lie right next to each other. The middle, called the backbone, is designed to pair with nothing in the cell and can carry a sequence of your choice. When both arms bind, the two ends of the probe meet. A [[ligase]] then joins them, and the probe becomes a closed circle wrapped around its target[@nilsson1994].

The closed circle is useful twice over. First, it works as a specificity check: ligases join ends efficiently only when they are properly paired, so a probe on the wrong sequence tends to stay open {{tag:general}}. The 1994 paper that introduced padlock probes, working on DNA targets, reported highly specific detection with minimal background[@nilsson1994]. Second, a circle can be copied without end.

[[Rolling circle amplification]] (RCA) uses a DNA polymerase that goes round the circle and pushes aside the strand it made on the previous lap. With a single primer this produces hundreds of linked copies of the circle within minutes, and if the product is held in place it can be imaged as a point of light[@lizardi1998]. The product is called a rolling circle product, [[amplicon]] or rolony. It is smaller than about 1 µm[@gyllborg2020][@chen2018barista].

{{include:15-in-situ-sequencing-padlock}}

The 3D version below lets the probe sit straight on the RNA, which is the direct route described in the next section. In the cDNA route, the target of the probe is a DNA copy of that stretch.

{{include:15-in-situ-sequencing-scene}}

### Getting from RNA to a probe target

For RNA, a widely used ISS route first makes [[cDNA]] by [[reverse transcription]] inside the fixed section, removes the RNA strand with an enzyme, and then lets the padlock bind the cDNA[@gyllborg2020]. An early demonstration used the target itself to prime RCA in place, and detected and genotyped individual transcripts, including a point mutation, in human and mouse cells and tissue[@larsson2010].

Reverse transcription is a step where molecules can be lost, and two later designs avoid it:

- **Direct RNA ISS** uses chimeric padlock probes and the enzyme T4 RNA ligase 2 to ligate straight on the RNA[@lee2024iss].
- **STARmap** uses a pair of probes, called SNAIL probes: a padlock and a separate primer that must bind side by side on the same RNA. Only then can the padlock be closed and copied, so a single stray probe gives no signal[@wang2018starmap].

## Reading the barcode

After RCA the section is full of amplicons, each carrying many copies of one gene's code. Reading it takes several cycles. In each cycle something fluorescent binds, an image is taken, and the signal is removed. There are three chemistries.

| Readout | How a signal is made | Examples | Enzyme used to read |
| --- | --- | --- | --- |
| [[Sequencing by ligation]] | A ligase joins short labelled DNA pieces only where they match | Original ISS[@ke2013][@gyllborg2020], STARmap[@wang2018starmap], FISSEQ[@lee2014fisseq] | Ligase |
| [[Sequencing by synthesis]] | A polymerase adds one labelled nucleotide, which is imaged and then unblocked | BaristaSeq[@chen2018barista] | Polymerase |
| [[Sequencing by hybridization]] | Labelled DNA binds a stretch of the barcode, then is stripped off | HybISS[@gyllborg2020] | None |

**Original ISS.** Ke and colleagues developed a targeted method for sequencing short RNA fragments in preserved cells and tissue, and demonstrated both reading point mutations and multiplexed gene expression profiling in human breast cancer sections[@ke2013].

**HybISS** keeps the padlock and RCA steps and changes the readout. Each gene's backbone has a 20-nucleotide identifier. In every cycle, "bridge probes" bind the identifier and recruit one of four fluorescent detection probes; they are then stripped and the next set is added[@gyllborg2020]. In a side-by-side test on sequential mouse brain sections using four reference genes, HybISS reached a better signal-to-noise ratio than the ligation chemistry once several rounds had been run, as background built up with ligation; the authors put this down mostly to its harsher stripping and extra enzyme steps. The authors applied it to a 119-gene panel on a whole mouse brain section and 120 genes on human middle temporal gyrus[@gyllborg2020].

**STARmap** reads by a ligation method its authors designed, called SEDAL, with a two-base encoding scheme that lets many errors be rejected. The amplicons are chemically linked into a hydrogel (a water-filled polymer mesh) and the tissue is cleared of protein and lipid. With five-base barcodes it mapped 160 and then 1,020 genes in sections of mouse cortex[@wang2018starmap]. Its use in thick tissue is covered in [chapter 16](16-amplification-3d.html).

**BaristaSeq** was built to read real, unknown sequences: random barcodes introduced into cells, for uses such as lineage tracing or mapping where neurons send their axons. The padlock arms flank the barcode, a polymerase fills the gap between them, and only then is the circle closed, so the barcode is copied into the product. It is read with Illumina sequencing-by-synthesis reagents. In cultured hamster kidney cells carrying a virus-delivered barcode library, the improved recipe gave about five times more amplicons than the earlier gap-filling one, and 196 of 203 cells (97%) gave a 15-nucleotide read that exactly matched a known barcode. These are cell culture results, not tissue results[@chen2018barista].

## Worked example: decoding a spot by hand

All numbers here are invented. {{tag:teach}}

### The code book

Use four colours, called 1 to 4, and four cycles. The number of possible words is colours raised to the power of cycles, `4^4 = 256`. The HybISS paper writes this as `G = F^c`: genes equal fluorophores to the power of cycles[@gyllborg2020].

Our panel has only five genes, so we choose words that differ from each other in at least two positions:

| Gene | Cycle 1 | Cycle 2 | Cycle 3 | Cycle 4 |
| --- | --- | --- | --- | --- |
| A | 1 | 2 | 3 | 4 |
| B | 2 | 1 | 4 | 3 |
| C | 3 | 3 | 1 | 1 |
| D | 4 | 4 | 2 | 2 |
| E | 1 | 3 | 2 | 4 |

A and E are the closest pair: they differ in cycles 2 and 3 only. The smallest [[Hamming distance]] in the code is therefore 2. One misread colour can be noticed, because it cannot turn one listed word into another. It cannot always be repaired, because the wrong word may be equally close to two genes. HybISS likewise designs barcodes at least two apart[@gyllborg2020].

### The measurements

The images are first aligned so that the same spot sits at the same place in every cycle. Then the brightness of the spot is measured in each colour.

| Cycle | Colour 1 | Colour 2 | Colour 3 | Colour 4 | Brightest | Brightest / sum |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 820 | 60 | 70 | 50 | 1 | 820 / 1000 = 0.82 |
| 2 | 90 | 700 | 130 | 80 | 2 | 700 / 1000 = 0.70 |
| 3 | 40 | 90 | 600 | 70 | 3 | 600 / 800 = 0.75 |
| 4 | 100 | 80 | 120 | 700 | 4 | 700 / 1000 = 0.70 |

The word is `1-2-3-4`, which is gene A. The last column is the quality score defined in the HybISS paper: the strongest channel divided by the sum of all channels. With four colours it runs from 0.25 (all channels equal, no information) to 1[@gyllborg2020]. A later pipeline from the same laboratory found it more reliable to filter on the worst cycle than on the average, and normally used a cut-off of 0.5[@lee2024iss]. Here the worst cycle is 0.70, so the spot is kept.

### Two spots that go wrong

**Spot X** reads `1-3-3-4`. No gene has this word. It is one step from A (cycle 2) and one step from E (cycle 3). A strict decoder discards it. A decoder that also uses the brightness values might notice that cycle 2 was a near tie and favour one gene, but that is a probability, not a certainty.

**Spot Y** has intensities `400, 380, 120, 100` in cycle 2. The brightest is colour 1, with quality `400 / 1000 = 0.40`. This is below 0.5, so the spot is dropped. A possible cause is two amplicons from different genes overlapping, so that the spot is mixed {{tag:general}}.

### Spare words as a warning system

We used 5 of 256 words. A background speck that gives four random colours lands on a listed gene with chance `5 / 256`, about 2%, and on an unlisted word the rest of the time. With 200 genes and only four cycles the chance would be `200 / 256`, about 78%, and most junk would pass as a gene. Longer codes cost time and buy safety. STARmap used this logic: with 160 genes among 1,024 possible five-base codes, it counted reads falling on the unused codes and reported 1 to 4% sequencing errors[@wang2018starmap]. That figure concerns misread sequences, not missed molecules.

### From spots to cells

Decoding gives a list of points with gene names. Cells still have to be outlined and the points assigned to them, the subject of [chapter 31](31-segmentation.html). A targeted panel measures few genes, so cell types are often named with help from single-cell RNA sequencing. pciSeq is a probabilistic method of this kind; applied to inhibitory neurons in mouse hippocampal area CA1, it recovered an arrangement matching what was already known[@qian2020].

## Untargeted sequencing: FISSEQ

FISSEQ (fluorescent in situ sequencing) drops the gene panel. Random primers reverse transcribe the RNA they meet. Each cDNA is circularised, copied by RCA, chemically cross-linked in place, and then sequenced by ligation, with no gene-specific probe[@lee2014fisseq]. It is an [[untargeted method]], and it reads real sequence, so it can in principle show splice variants and sequence differences.

In human fibroblasts the authors reported 27-base reads with a median per-base error of 0.64%. One dataset held 14,960 amplicons representing 4,171 genes; an experiment simulating wound healing gave 156,762 reads covering 8,102 genes[@lee2014fisseq]. The authors note that FISSEQ yields far fewer reads than ordinary RNA sequencing, that ribosomal RNA made up a large share (51 to 82% of amplicons in two culture media), and that genes involved in RNA and protein processing were under-represented[@lee2014fisseq]. The published protocol states that library construction and sequencing can be done within 14 days, with 2 more days for image analysis[@lee2015fisseq].

So "8,102 genes" is a total across many cells, not the number measured in each cell.

ExSeq combines in situ sequencing with [[expansion microscopy]], which swells the sample so that molecules move apart. It has both untargeted and targeted forms; the untargeted form read out thousands of genes, including splice variants, in mouse brain[@alon2021]. Expansion is explained in [chapter 16](16-amplification-3d.html).

| Question | Targeted (padlock, STARmap) | Untargeted (FISSEQ) |
| --- | --- | --- |
| Gene list | Chosen before the experiment | Not needed |
| What is read | Usually a designed barcode | The cDNA sequence |
| Reads spent on unwanted RNA | Only probed genes are amplified | Many, including ribosomal RNA |
| Can find something unexpected | Only within probed genes | Yes, in principle |

## What limits the method

### Sensitivity

[[Detection efficiency]] is the share of molecules present that end up counted. Each step can lose some: reverse transcription, probe binding, ligation, amplification and readout. Published figures do not agree, and they were not measured the same way.

| Figure | What it refers to | Source |
| --- | --- | --- |
| About 30% | RNA detection by padlock probing without gap filling, as summarised by a later paper citing the 2013 work | [@chen2018barista] |
| About 1 to 5% | Estimated capture efficiency of cDNA-based ISS | [@lee2024iss] |
| About 2 to 10% | Estimated capture efficiency of direct RNA ISS | [@lee2024iss] |

Do not average these. The practical point is that ISS usually records a minority of molecules, possibly a very small one. The 2024 paper measured direct RNA detection at 2.38 times the sensitivity of the cDNA route (standard deviation 1.18) in mouse brain, or 1.96 times after correcting for spots found off the tissue. The price was some tolerance of mismatches by the ligase, so closely related transcripts can be hard to separate[@lee2024iss].

Low efficiency is not purely bad. Fewer spots means less overlap and faster imaging at low magnification: the same authors report about 25 minutes per cycle for a square of side 7.5 mm at 20x in five channels. They also note that weakly expressed transcripts can be hard to detect[@lee2024iss].

### Optical crowding

An amplicon takes up room. When spots overlap, colours mix and decoding fails; this is [[optical crowding]]. In STARmap, the share of amplicons rejected by error filtering rose from 20% in a four-gene test on very highly expressed genes to 40% in the 1,020-gene experiment, and the authors considered that 1,020 genes approached the optical capacity of a cell[@wang2018starmap]. Ways to cope include reading highly expressed genes in separate later cycles, which HybISS permits[@gyllborg2020], thinning the signal on purpose (FISSEQ "partition sequencing" reads a random subset of amplicons at a time)[@lee2014fisseq], and physically expanding the sample[@alon2021].

### Other limits

- **The panel is the experiment.** A gene without probes is invisible in a targeted run.
- **Probe design.** Short or very similar transcripts offer few good binding sites {{tag:general}}.
- **Probes per gene.** Several probes on one gene change how many amplicons each molecule can give; HybISS used up to five[@gyllborg2020]. Counts are therefore not directly comparable between genes {{tag:general}}.
- **Autofluorescence.** In aged human brain, lipofuscin pigment hid many spots until it was chemically quenched[@gyllborg2020].

<details class="deeper"><summary>Go deeper: why gap filling is harder than a plain padlock</summary>

To capture real sequence, the polymerase has to fill the gap between the arms and stop exactly at the other arm. Too little copying leaves a gap that cannot be ligated. A polymerase that displaces the far arm copies too far, which also blocks ligation. The BaristaSeq authors traced lost efficiency to this over-extension and switched to a polymerase without strand-displacement activity. Even then, gap filling gave fewer amplicons than a padlock that needed no filling[@chen2018barista].

</details>

## Relation to commercial instruments

Padlock probes with RCA also underlie some commercial systems, notably 10x Genomics Xenium, which reads its barcodes by hybridisation. [Chapter 17](17-commercial-imaging.html) covers them. Chapter 43 walks through an analysis pipeline for ISS images.

## Common confusions

- **"In situ sequencing reads the transcriptome."** Targeted ISS reads designed barcodes for chosen genes.
- **"Brighter spots mean higher sensitivity."** Amplification makes a captured molecule bright. It says nothing about how many molecules were captured.
- **"A low error rate means few missed molecules."** Decoding errors and detection efficiency are separate quantities.
- **"One spot is one molecule, so counts are absolute."** One spot comes from one circle. Most molecules may never have formed one.

## Check yourself

<details class="answer"><summary>1. Why does a padlock probe need both arms to bind?</summary>

Only when both are paired do the ends meet so that the ligase can close the circle. Without a circle there is no rolling circle amplification.
</details>

<details class="answer"><summary>2. With four colours and six cycles, how many words exist?</summary>

`4^6 = 4,096`.
</details>

<details class="answer"><summary>3. In the example code book, a spot reads 2-1-4-1. What do you do?</summary>

It differs from B (2-1-4-3) in one position and from every other gene in at least three, so B is clearly the nearest word. A strict pipeline still rejects inexact reads. One that corrects them should say so and check its error rate with unused words.
</details>

<details class="answer"><summary>4. Which kind of method would you consider for reading random barcodes that identify individual neurons?</summary>

One that copies the unknown sequence into the amplicon and reads it base by base, such as BaristaSeq. A plain padlock backbone would only report the probe's own code.
</details>

<details class="answer"><summary>5. Why might lower detection efficiency let you image faster?</summary>

Spots are sparser, so they can be separated at lower magnification, and each field of view then covers more tissue.
</details>

## What is not covered or not verified here

- The original ISS paper (Ke 2013) was checked at abstract level only. Statements about its ligation chemistry rest on later papers.
- The padlock, RCA, genotyping, pciSeq, ExSeq and FISSEQ protocol papers were checked at abstract level only.
- The "about 30%" detection figure is quoted second-hand from the BaristaSeq introduction.
- Other readout chemistries and many later ISS variants are not covered. Costs and reagent suppliers were not checked.

## References

{{references}}
