# MERFISH and error-correcting codes

<p class="lede">A cell holds thousands of different RNAs. A microscope can tell apart only a handful of colours. MERFISH gets round this by giving every gene a barcode that is read over many rounds of imaging, and by designing the barcodes so that mistakes can be spotted and fixed.</p>

<p class="meta">Chapter 14. Reading time about 20 minutes. Helpful first: what DNA hybridization is, and how a fluorescence microscope works (chapters <a href="04-molecules.html">4</a> and <a href="05-microscopy.html">5</a>).</p>

{{include:scene-rounds}}

## What you will be able to do

- Explain how a few colours can identify hundreds or thousands of genes.
- Work out whether a measured barcode should be accepted, corrected or thrown away.
- Describe the experiment from tissue section to count table.
- Read the quality numbers in a MERFISH paper and know what they leave out.
- Run two small analyses, one on simulated molecules and one on real mouse brain cells.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or simulated numbers.

## The problem: counting RNAs where they sit

A gene that is switched on produces [[transcript|transcripts]]. Counting them tells you what a cell is doing. Counting them *in place* also tells you where that cell is, who its neighbours are, and where inside the cell each molecule sits.

Imaging a single RNA molecule became possible with **single-molecule fluorescence in situ hybridization**, or smFISH. You make DNA [[probe|probes]] that carry a [[fluorophore]] and pair with one RNA by [[hybridization]]. Early work used a few heavily labelled probes per RNA[@femino1998]. A widely used later design tiles each RNA with 48 or more short probes carrying one dye each, so that every molecule shows up as a bright spot that software can pick out[@raj2008].

smFISH is accurate and simple to reason about: one spot, one molecule. Its weakness is the number of genes. If each gene needs its own colour, you stop after a few, because dye spectra overlap {{tag:general}}.

### The first way out: image in rounds

Colour is not the only thing you can vary. You can also image the same sample again and again. After each round you remove the signal and add a new set of probes. Sequential hybridization used this idea to give each RNA a sequence of colours[@lubeck2014]. A related approach, osmFISH, runs repeated rounds of smFISH to map cell types in mouse somatosensory cortex[@codeluppi2018].

The second way is much more powerful: treat the rounds as the digits of a number.

## Barcodes: the arithmetic

Suppose you image 16 times, and in each round a given gene either lights up (1) or stays dark (0). The gene's identity is now a 16-bit word, its [[barcode]].

| Rounds (bits) | Possible words, 2 to the power of bits |
| --- | --- |
| 4 | 16 |
| 8 | 256 |
| 16 | 65,536 |
| 32 | about 4.3 billion |

Capacity grows exponentially while experiment time grows in a straight line. Sixteen rounds could in principle label every human gene several times over.

In practice you cannot use all those words, because the measurement is imperfect.

## Why errors are the real problem

Two things go wrong at each bit. A spot that should light stays dark (a **1 to 0** error), or something lights that should not (a **0 to 1** error). The first MERFISH paper measured averages of about 10% for 1 to 0 and 4% for 0 to 1 in cultured human fibroblasts[@chen2015]. These values belong to that experiment and should not be carried over to other tissues or instruments.

Those sound small. Now take a barcode with four 1s and twelve 0s. The chance of reading all 16 bits correctly, if bits fail independently, is

`0.90^4 × 0.96^12 = 0.66 × 0.61 = 0.40`

So **six molecules in ten are misread somewhere**. Worse, if every 16-bit word meant some gene, each of those errors would silently turn one gene into another. {{tag:general}}

The answer comes from information theory: do not use all the words. Use only words that are far apart.

### Distance between barcodes

The [[Hamming distance]] between two words is the number of positions where they differ. `1100` and `1010` are at distance 2.

If every pair of barcodes in your code book is at least distance 4 apart, then:

- A reading with **one** wrong bit is still closer to the true barcode than to any other. You can **correct** it.
- A reading with **two** wrong bits can sit exactly halfway between two barcodes. You cannot tell which, but you know something is wrong. You can **detect** it and discard the molecule.

{{include:d-hamming}}

This is the "error-robust" in MERFISH, which stands for multiplexed error-robust FISH[@chen2015].

### Why constant weight, and why only four 1s

The [[Hamming weight]] of a word is the number of 1s in it. MERFISH code books usually give every barcode the same low weight, commonly four. There are two reasons[@chen2015][@wang2018]:

1. Missing a signal (1 to 0) is more likely than inventing one, so fewer 1s means fewer chances to fail.
2. If all barcodes have the same number of 1s, no barcode has more signals to lose than another. This removes one source of bias between genes. Others remain, such as RNA length and probe number.

A third benefit follows from simple counting: with four 1s in 16 rounds, only about a quarter of the molecules are lit in any one round, which keeps the image less crowded. {{tag:general}}

### How many barcodes survive these rules

There are 1,820 ways to place four 1s in 16 positions. Demanding distance 4 between every pair cuts this to **140**. That is the 16-bit "modified Hamming distance 4" (MHD4) code of the first paper, which used 130 words for RNAs and kept 10 as controls[@chen2015].

<details class="deeper"><summary>Go deeper: where the number 140 comes from</summary>

Take all positions 0 to 15. Choose four of them, and keep the choice only if the exclusive-or (XOR) of the four position numbers equals zero. Once three positions are chosen, the fourth is forced, so every set of three positions belongs to exactly one barcode. There are 560 sets of three, and each barcode contains four of them, giving 560 / 4 = 140. Mathematicians call this a Steiner quadruple system. It also shows why the distance is 4: two barcodes can never share three positions, so they share at most two and differ in at least four bits.

The script in worked example 1 builds this code and checks both properties. It is one valid construction; it is not claimed to be the word-for-word code book of any published experiment.
</details>

### Try it

Flip bits and watch the verdict. One flipped bit is repaired. Two are rejected.

{{include:widget-decoder}}

### How much does correction buy?

With the error averages above, the chance of exactly one wrong bit is the sum of two cases: one of the four 1s is lost (about 0.18), or one of the twelve 0s switches on (about 0.20). Add the 0.40 read exactly and you get about **0.78** of molecules recovered (worked example 1 reproduces this by simulation). The first MERFISH paper quotes a calling rate of about 80%, but it estimated that from the same two error rates, so the agreement is built in and is not independent confirmation. The same paper reports about four times as many molecules detected with the correcting code[@chen2015], a larger gain than the roughly twofold this simple average-rate model predicts. Treat the model as an illustration. A more direct check of detection is the comparison with smFISH further down.

Move the sliders to see how quickly things get worse when error rates rise.

{{include:widget-rates}}

### Codes in published experiments

| Study | Bits | Code | What it encoded |
| --- | --- | --- | --- |
| Chen 2015[@chen2015] | 16 | Distance 4, weight 4 | 130 RNAs plus 10 control words |
| Chen 2015[@chen2015] | 14 | Distance 2, weight 4 | 985 RNAs plus 16 control words |
| Xia 2019[@xia2019] | 69 (3 colours, 23 rounds) | Distance 4, weight 4 | 10,050 genes plus 2,853 blanks |
| Zhang 2023[@zhang2023] | 32 (16 rounds) | Distance 4, weight 4 | about 1,100 genes plus blanks |

The second row is instructive. A distance-2 code fits all 1,001 words of weight 4 into 14 bits, but it can only detect a single error, not repair it. In the same study its calling rate was about a third of the distance-4 code's, and its agreement with bulk RNA sequencing was weaker[@chen2015]. More genes were bought with worse data.

## Building the barcode physically

How do you make one particular RNA light up in rounds 2, 7, 9 and 15, and no others? Doing it directly would need a different dye-labelled probe set for each round. MERFISH splits the job in two.

1. **Encoding probes** go on once. Each has a target region, 30 nucleotides in the designs cited here, that pairs with the RNA, plus overhanging **readout sequences** that pair with nothing in the cell[@chen2015][@wang2018]. The set of readout sequences attached to an RNA *is* its barcode.
2. **Readout probes** go on in each round. One readout probe corresponds to one bit. It carries a dye and binds only its own readout sequence.

{{include:scene-probes}}

The split pays off in time. Readout probes bound in about 15 minutes, whereas probes that must find the RNA directly needed more than 10 hours[@chen2015]. A likely reason is that readout sequences are designed for easy pairing and stick out from the RNA {{tag:general}}. The slow step happens once.

Many encoding probes sit on each RNA, which brings many dyes together into one spot. Numbers vary by design: about 192 per RNA in the first 140-gene experiment[@chen2015], 92 in a later 130-gene library[@wang2018], up to 48 for the 10,050-gene design[@xia2019] and 64 in the whole mouse brain atlas[@zhang2023]. Not all of them bind: one study estimated that typically fewer than a third of 92 probes are on the RNA at once[@wang2018].

One consequence matters for study design. An RNA must be long enough to take enough probes. The atlas study left out genes that could not fit 40 probes, roughly those shorter than 500 nucleotides, and also very highly expressed genes[@zhang2023].

## The experiment, step by step

{{include:d-workflow}}

**1. Fix and section.** Tissue is preserved and cut into thin slices, about 10 µm in much MERFISH work[@zhang2023][@fang2024]. Poor RNA quality at this stage cannot be repaired later {{tag:general}}.

**2. Bind encoding probes.** A long incubation, for example 24 to 48 hours in a thick-tissue protocol[@fang2024].

**3. Anchor and clear.** Tissue glows on its own and probes stick to things that are not RNA. A [[clearing]] step helps: the sample is embedded in a polyacrylamide gel, RNAs are anchored to the gel, and proteins and lipids are removed. This lowered background without detectable loss of RNA[@moffitt2016c]. Recipes digest with detergents and proteinase K for many hours, often a day or more,[@zhang2023][@wang2018].

**4. Repeat the rounds.** Add readout probes, wash, image every field of view, remove the signal, repeat. The first paper removed signal by photobleaching and took about 20 hours per experiment[@chen2015]. Switching to chemical cleavage of the dye, together with larger fields of view and several colours, raised throughput by two orders of magnitude, to as many as 40,000 cells in 18 hours[@moffitt2016t]. Later protocols cleave the dye with the reducing agent TCEP in about 15 minutes[@zhang2023][@fang2024].

**5. Decode, segment, count.** All computing, described next.

## From images to molecules

The microscope produces a large stack of images: every field of view, every round, every colour. Turning them into a list of molecules takes several steps.

1. **Register.** The stage and sample move slightly between rounds. Images are aligned using [[fiducial]] markers, often fluorescent beads. {{tag:general}}
2. **Filter.** Remove uneven background and sharpen spots. {{tag:general}}
3. **Build pixel traces.** For each pixel, list its brightness in every bit. Many pipelines work this way[@xia2019][@zhang2023]; the first paper instead fitted spots and linked them across rounds[@chen2015].
4. **Match.** Compare each trace with the barcodes and keep pixels close enough to one. Neighbouring pixels with the same call are merged into one molecule[@xia2019].
5. **Filter calls.** Drop molecules that are dim, tiny or otherwise suspect, tuned to reach a target error rate[@zhang2023].
6. **Assign to cells.** [[Segmentation]] decides which molecules belong to which cell. Chapter 31 covers it.

{{include:d-decode}}

### Blank barcodes: how you know your error rate

You cannot inspect millions of molecules by hand. Instead, some valid barcodes are deliberately **left unassigned**. No probe in the sample carries them, so every time one is "detected", it is a mistake. These **blanks** act as a built-in alarm.

Be careful with one distinction. The *fraction of calls that are blanks* is not the *misidentification rate*, because errors also land on real genes, where you cannot see them. In the 10,000-gene experiment only 1.1% of detected barcodes were blanks, while the estimated misidentification rate was about 4%[@xia2019].

A second check is the **confidence ratio**: for each barcode, the number of exact reads divided by the number that needed a one-bit correction. This ratio is typically higher for real barcodes than for control words[@chen2015].

Software for these steps includes MERlin, which the whole-brain atlas used for decoding[@zhang2023], the starfish library, and PIPEFISH, a pipeline built on starfish that was demonstrated on MERFISH, seqFISH and in situ sequencing data[@cisar2023]. Chapter 44 walks through PIPEFISH.

## Worked example 1: decoding simulated molecules

This script builds the 140-word code, uses 120 words for imaginary genes and 20 as blanks, and passes 200,000 molecules through the error rates above. {{tag:teach}}

```python
# the heart of examples/01_barcode_decoding.py
sent = used[true_gene]                        # each molecule's true barcode
flip = rng.random(sent.shape) < np.where(sent == 1, 0.10, 0.04)
read = sent ^ flip                            # noisy reading

d = (read[:, None, :] != used[None, :, :]).sum(-1)   # distance to every barcode
best = d.argmin(1)
call = np.where(d[np.arange(len(read)), best] <= 1, best, -1)   # allow 1 bit
```

Output from running it on this machine:

```
barcodes: 140   minimum Hamming distance: 4
3-bit subsets covered: 560 of 560, each once: True

exact match only
  molecules called:               40.2%
  molecules called correctly:     40.2%
  wrong among all calls (truth):  0.08%
  blank-to-gene calls per code:   0.07%   <- what an experiment can see

with 1-bit correction
  molecules called:               80.5%
  molecules called correctly:     78.3%
  wrong among all calls (truth):  2.65%
  blank-to-gene calls per code:   2.20%   <- what an experiment can see
```

<figure><img src="assets/img/decoding.png" alt="Two charts from the simulation: correction roughly doubles the share of molecules called, and blank barcodes sit at the bottom of the ranked counts." loading="lazy"><figcaption>Left: correction rescues many molecules. Right: the 20 blanks collect far fewer calls than almost every gene. Simulated data.</figcaption></figure>

Three things to notice:

- Correction roughly doubles the number of molecules you keep here.
- It also raises the error among accepted calls, because some molecules with three wrong bits now fall within one bit of a wrong barcode. Sensitivity is traded for accuracy.
- The blank-based number, which is all a real experiment can see, is not the same as the true error rate. Treat it as an indicator.

**Try next:** set `P10` to 0.2 and rerun. Predict the result with the slider widget first. Note that the widget counts wrong calls as a share of all molecules, while the script counts them as a share of accepted calls.

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-py python examples/01_barcode_decoding.py
conda run --no-capture-output -n spatial-py node build.mjs
```

Your numbers appear in the terminal. The figure in the chapter updates after the rebuild; the tables and text were typed in and do not. The original figure is saved in `examples/output_original/`.

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `P10, P01` (19) | 0.10 and 0.04 | how reading errors change what correction can rescue |
| `N_GENES, N_BLANK` (20) | 120 and 20 | how the number of blanks affects the error estimate (together at most 140) |
| `N_MOL` (20) | 200,000 | how steady the estimates are with fewer molecules |
| `default_rng(0)` (21) | seed 0 | how much changes by chance alone |

- Edit `examples/01_barcode_decoding.py`.

## What limits MERFISH

### Optical crowding

Two molecules closer together than the [[diffraction limit]] merge into one spot. The first paper estimated that about 2 to 3 molecules per cubic micrometre could be resolved per round, while the total RNA density in a cell was estimated at about 200 per cubic micrometre[@chen2015]. Barcodes spread the load across rounds, but they cannot remove this ceiling.

{{include:d-crowding}}

[[Expansion microscopy]] swells the sample so that molecules physically move apart. With a 2.3-fold expansion in each direction, a library of about 130 high-abundance RNAs went from detecting on average 21% of the molecules seen by smFISH to about 100%[@wang2018]. The 10,000-gene experiment also used about 2-fold expansion[@xia2019].

### Sensitivity depends on the design

"MERFISH detects X% of molecules" has no single answer.

| Setting | Detection relative to smFISH |
| --- | --- |
| 15 genes checked, first paper[@chen2015] | ratio 0.82 |
| 10,050 genes, long RNAs[@xia2019] | about 79%, inferred indirectly through a 130-gene MERFISH run |
| High-abundance library, not expanded[@wang2018] | about 21% (mean) |
| Same library, expanded[@wang2018] | about 105% (mean) |

For scale, one of these papers cites 5 to 40% as typical detection efficiency for single-cell RNA sequencing[@xia2019].

### Other limits

- **Targeted, not whole transcriptome.** You choose the genes in advance. A gene left off the panel is invisible.
- **Short and very abundant genes** are hard, as above.
- **Area and time.** Every added field of view must be imaged in every round. {{tag:general}}
- **Thickness.** Most work uses thin sections. Confocal optics, deep-learning image enhancement and adapted preparation have extended MERFISH to mouse brain slices up to 200 µm thick[@fang2024].
- **Segmentation.** Molecules are measured precisely, but cell boundaries are inferred, so counts can leak between neighbours. {{tag:general}}

## Relatives of MERFISH

**seqFISH+** also images in rounds, but instead of on/off bits it uses 60 "pseudocolours" (20 in each of three channels) and a four-letter word per gene. It profiled 10,000 genes with 80 rounds of hybridization, strips probes with formamide, and reported a detection efficiency of 49%[@eng2019]. The pseudocolour trick spreads molecules over more images, which eases crowding at the price of more rounds.

**osmFISH** skips combinatorial barcodes altogether[@codeluppi2018], which keeps decoding trivial but gains genes only in a straight line with rounds.

**In situ sequencing** reads barcodes by sequencing amplified copies {{tag:general}}; it is the subject of chapter 15.

## What MERFISH has been used for

- **A brain region.** In the mouse hypothalamic preoptic area, a 155-gene panel (135 barcoded, 20 imaged one by one) profiled about a million cells, identified about 70 neuron populations and inferred which were active during social behaviours from a marker of recent activity, cFos[@moffitt2018].
- **A cortical area.** About 300,000 cells of the mouse primary motor cortex and adjacent areas resolved into 95 clusters, many arranged in layers[@zhang2021].
- **A whole brain.** Panels of about 1,100 genes were imaged in about 10 million cells. More than 5,000 cell clusters, defined from single-cell RNA sequencing, were transferred onto those cells and placed in a common 3D reference[@zhang2023].

## See it in real data

Below are cells from one hemisphere of one mouse in that whole-brain atlas, redistributed under CC BY 4.0[@zhang2023]. Each point is a cell, placed in the Allen [[CCF|common coordinate framework]] and coloured by the class the authors assigned. For speed the page shows a random 150,000 cells, which fall in 129 sections.

{{include:scene-atlas}}

<p class="meta">What this is and is not: a stack of thin sections registered into one 3D space, not a volume imaged intact. Positions along the front-to-back axis come from registration. Class labels were transferred computationally from single-cell RNA sequencing. Dark class colours have been lightened.</p>

Things to try:

1. Press **Clear classes**, then tick one class at a time. Some are confined to one region; support cells such as vascular cells appear across the whole brain (you can check this in the viewer).
2. Drag the **one section** slider from front to back, then press **Front**.
3. Look from the **Top**: the gaps between sections show where the sampling is.

## Worked example 2: neighbourhoods in one section

A common first spatial question is "who sits next to whom?" For each cell, take its 20 nearest neighbours and record what fraction belongs to each class. Grouping cells with similar neighbourhoods gives [[niche|niches]]. As a check, shuffle the class labels across positions and see what you would get by chance.

```python
# the heart of examples/02_atlas_export_and_neighbourhoods.py
_, nb = cKDTree(pos).query(pos, k=21)
nb = nb[:, 1:]                                             # drop the cell itself
composition = np.stack([(codes[nb] == c).mean(1) for c in range(n_classes)], 1)
niche = KMeans(8, n_init=10, random_state=0).fit_predict(composition)
```

```
cells in metadata: 2,846,908   with atlas (CCF) coordinates: 2,616,328
sections: 147   cell classes: 34
viewer: 150,000 cells, 129 sections, 1.6 MB

section Zhuang-ABCA-1.080: 37,068 cells; median distance to 20th neighbour 62 um

share of a cell's 20 neighbours that belong to its own class
class                              cells  observed  shuffled  ratio
31 OPC-Oligo                        7975     47.6%     21.5%    2.2
30 Astro-Epen                       6677     31.8%     18.0%    1.8
01 IT-ET Glut                       6069     59.0%     16.4%    3.6
33 Vascular                         5612     28.5%     15.1%    1.9
34 Immune                           1688      5.7%      4.5%    1.3
09 CNU-LGE GABA                     1215     54.7%      3.3%   16.6
18 TH Glut                          1131     32.6%      3.1%   10.7
14 HY Glut                          1049     43.3%      2.8%   15.4

niches (k-means on neighbourhood composition)
  niche 1:  2,294 cells; 30 Astro-Epen 69%, 33 Vascular 9%
  niche 2:  7,626 cells; 01 IT-ET Glut 65%, 33 Vascular 11%
  niche 3:  6,063 cells; 31 OPC-Oligo 70%, 30 Astro-Epen 12%
  niche 4:  7,235 cells; 01 IT-ET Glut 16%, 31 OPC-Oligo 14%
  niche 5:  1,018 cells; 04 DG-IMN Glut 91%, 30 Astro-Epen 3%
  niche 6:  1,849 cells; 09 CNU-LGE GABA 57%, 31 OPC-Oligo 15%
  niche 7:  8,095 cells; 33 Vascular 34%, 30 Astro-Epen 22%
  niche 8:  2,888 cells; 14 HY Glut 33%, 12 HY GABA 24%
```

<figure><img src="assets/img/niches.png" alt="One mouse brain section shown twice: coloured by cell class, and coloured by numbered niche, where niches form contiguous anatomical regions." loading="lazy"><figcaption>Real data from one section[@zhang2023]. The clustering saw only each cell's neighbour mix, not its coordinates. Several niches still come out as clear layers or regions (2, 3, 5, 6, 8). Niche 7 is a broad mixed area and niche 1 forms thin strands. Colours on the left follow the atlas; the viewer above has its legend.</figcaption></figure>

How to read this, and how not to:

- A ratio well above 1 means a class clusters with itself more than chance would give. Here some region-specific neuron classes reach 10 to 17, while immune cells (1.3) are spread almost evenly.
- Rare classes get large ratios easily, because their shuffled value is tiny. Read the observed share as well.
- Shuffling over the whole section is a weak null. Anatomy alone makes almost everything look non-random. Stricter tests shuffle within regions. {{tag:general}}
- The niche count of 8 was chosen by hand. Change it and the map changes.
- One section from one animal supports no statement about mice in general.

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-py python examples/02_atlas_export_and_neighbourhoods.py
conda run --no-capture-output -n spatial-py node build.mjs
```

Your numbers appear in the terminal. The figure in the chapter updates after the rebuild; the tables and text were typed in and do not. The original figure is saved in `examples/output_original/`.

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `K` (26) | 20 neighbours | smaller or larger neighbourhoods |
| `N_NICHES` (26) | 8 | fewer niches |
| `N_VIEW` (26) | 150,000 | fewer cells in the 3D viewer, for a slower computer |

- Edit `examples/02_atlas_export_and_neighbourhoods.py`.
- It needs the two files in `data/zhuang/` (about 1.1 GB together).
- The figure has eight colours (line 112). Add more before setting `N_NICHES` above 8.
- The printed header says 20 neighbours whatever `K` is.

## Commercial MERFISH and independent comparisons

Vizgen sells MERFISH as the MERSCOPE platform. {{tag:general}} Vendor specifications change often, so look for independent tests on your kind of tissue:

- On formalin-fixed, paraffin-embedded ([[FFPE]]) tumour and normal tissues, a benchmark of Xenium, MERSCOPE and CosMx found that Xenium gave more transcript counts per matched gene without losing specificity. All three supported cell typing, with Xenium and CosMx finding slightly more clusters than MERSCOPE, and with different false discovery and segmentation error rates. The samples were not screened for RNA integrity first, although the MERSCOPE instructions recommend it, so its results in particular may reflect sample quality[@wang2025].
- A study on frozen medulloblastoma sections compared four imaging methods, including MERSCOPE, with Visium. Reimaging slides after the run noticeably improved cell segmentation on Molecular Cartography and Xenium. This could not be done on MERSCOPE, because its clearing step removes most of the tissue[@rademacher2025].

Results depend on tissue, preservation, panel and software version, so one benchmark does not settle which platform is better for you.

## Reading a MERFISH paper

Ask these before believing the biology:

1. What code was used, and can it correct errors or only detect them?
2. How many blanks, and what do they show? Is a misidentification rate stated separately?
3. Was detection checked against smFISH, and agreement against bulk RNA sequencing and between replicates?
4. How were cells segmented, and how were molecules outside cells handled?
5. How were genes chosen? Could the panel have created the result by what it left out?
6. How many animals or patients, as distinct from how many cells?

## Common confusions

- **"A million cells" is not a million replicates.** Biological replicates are individuals.
- **Single-molecule resolution is not single-cell accuracy.** Segmentation sits between them.
- **Error-robust is not error-free.** Distance 4 corrects one wrong bit, no more.
- **More genes is not automatically better.** Crowding and code choice can lower quality for each gene.

## Check yourself

<details class="answer"><summary>1. Why can a distance-2 code not correct errors?</summary>

A single wrong bit can leave the reading exactly one step from two different barcodes. You know it is wrong but not which was meant.
</details>

<details class="answer"><summary>2. In a distance-4, weight-4 code, reading X has five 1s and is one bit from barcode Y. What happens?</summary>

The simplest explanation is one 0 to 1 error, and the decoder assigns X to Y. It can still be wrong if several bits flipped.
</details>

<details class="answer"><summary>3. Your blank fraction is 1%. Is your error rate 1%?</summary>

No. Errors that land on real genes are hidden. Estimate the misidentification rate from the per-code blank rate and report how you did it.
</details>

<details class="answer"><summary>4. A very highly expressed gene is added to the panel. Why might other genes suffer?</summary>

Its molecules crowd the rounds in which it lights up, overlapping other spots. Options include imaging it separately in a non-barcoded round, leaving it out, or expanding the sample. {{tag:general}}
</details>

<details class="answer"><summary>5. Why do readout probes bind so much faster than encoding probes?</summary>

Probably because their targets are designed sequences sitting exposed on overhangs (general knowledge; the cited result is the timing). The first paper reported about 15 minutes against more than 10 hours for direct hybridization.
</details>

## What is not covered or not verified here

- Several sources were checked at abstract level only: the two 2016 methods papers, the smFISH and osmFISH papers, the motor cortex atlas, PIPEFISH, and most of the two platform comparisons. The reference list states this for each one.
- The sequential hybridization letter has no abstract; only its record was checked.
- Supplementary files were not retrieved, so some experimental details (for example the hypothalamus code length) are omitted.
- Vendor specifications were deliberately left out.
- The two worked examples are teaching analyses, not a reproduction of any paper's pipeline.

## References

{{references}}
