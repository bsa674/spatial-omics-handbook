# From smFISH to combinatorial barcodes

<p class="lede">Fluorescent probes can make single RNA molecules visible and countable where they sit. The method is simple and accurate, but a microscope separates only a few colours. This chapter follows how the field got from one gene per colour to thousands of genes.</p>

<p class="meta">Chapter 13. Reading time about 14 minutes. Helpful first: [the molecules measured](04-molecules.html) and [microscopy and fluorescence](05-microscopy.html).</p>

## What you will be able to do

- Explain how FISH became a way of counting single molecules.
- Describe why many short probes give a more trustworthy spot than one long label.
- Outline how spots are found and counted, and where counting fails.
- Work out how many genes a colour code over several rounds can name.
- Distinguish seqFISH, seqFISH+, osmFISH and smHCR.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## From hybridization to FISH

Two strands of nucleic acid with complementary sequences pair with each other. This is [[hybridization]]. If you label one strand and let it find its partner inside a fixed cell, the label shows where the partner is. That is [[in situ hybridization]]: hybridization "in place".

An early form used radioactive RNA on squashed cell preparations and detected it with photographic film, a method called autoradiography. It located the ribosomal RNA genes in toad egg cells[@gall1969].

Swapping the radioactive label for a [[fluorophore]] gave **FISH**, fluorescence in situ hybridization. It is faster and sharper, and different dyes can be seen side by side {{tag:general}}.

Ordinary FISH for RNA tells you that a transcript is present and roughly how bright the signal is. Brightness is hard to turn into a number of molecules, because it depends on probe binding, background and imaging settings {{tag:general}}.

## smFISH: one spot, one molecule

**Single-molecule FISH** (smFISH) makes each RNA molecule show up as its own spot, so that expression is measured by counting.

The first challenge is brightness. One dye is dim, and cells glow faintly on their own ([[autofluorescence]]). The answer is to put many dyes on each RNA.

- An early design used a few oligonucleotide probes, each carrying five dyes. With careful calibration and image processing, points of light in cultured cells matched single messenger RNA molecules[@femino1998].
- A later design used 48 or more short probes, each carrying one dye, tiled along the RNA. Each molecule appeared as a spot that software could identify. It was shown in yeast, worms, fly tissue and mammalian cells[@raj2008].

{{include:13-smfish-tiling}}

{{include:13-smfish-scene}}

Tiling gives a useful kind of robustness {{tag:general}}:

- If some probes fail to bind, the rest still make a spot.
- If one probe binds the wrong RNA, it carries only one dye and stays below the threshold.
- Brightness comes from agreement among many independent sequences.

A numerical illustration with invented values. {{tag:teach}} Suppose each of 48 probes binds its target with probability 0.6, independently. A molecule then carries about `48 x 0.6 = 29` dyes, and nearly all molecules carry between about 22 and 36. A stray probe carries one. The two are easy to separate. With only 5 probes the average would be 3, about 1% of molecules would carry none at all, and many would be hard to tell from strays.

The cost is that the target must be long enough to take many probes, and each new gene needs its own set. One variant, smiFISH, uses unlabelled gene-specific probes plus a shared labelled detector oligonucleotide, which lowers cost and so allows more probes per RNA[@tsanov2016].

## Counting spots

A typical analysis runs as follows {{tag:general}}.

1. **Image in 3D.** Take a stack of focal planes, because molecules sit at different depths.
2. **Filter.** Subtract slowly varying background and boost small round features.
3. **Find local maxima.** Each is a candidate spot.
4. **Threshold.** Keep candidates brighter than a chosen value.
5. **Assign to cells.** Use outlines of cells or nuclei ([[segmentation]]).
6. **Count.** The result is a number of molecules per gene per cell.

Software such as FISH-quant automates counting in 3D images[@mueller2013], and the smiFISH authors describe automated tools running from probe design to analysis[@tsanov2016].

**The threshold.** Plot the number of spots found against the threshold. With good data there is a flat stretch where the count barely changes, because real spots are well above noise. Choose a value there. With poor data there is no flat stretch, and the count is largely your choice {{tag:general}}.

**Where counting goes wrong** {{tag:general}}:

| Problem | Effect |
| --- | --- |
| Two molecules closer than the [[diffraction limit]] | Counted as one: undercount |
| An active gene with many nascent RNAs in one place | One very bright blob standing for many molecules |
| Autofluorescent granules or dye clumps | False spots |
| Degraded or masked RNA | Missed molecules |
| Wrong cell outlines | Right molecules in the wrong cell |

The first two can be partly handled by using the brightness of a typical single spot to estimate how many molecules a blob holds {{tag:general}}.

## The colour limit

smFISH is often used as the reference against which newer methods are judged. Its weakness is breadth. Dyes absorb and emit over broad ranges of wavelength, and overlap between them limits how many species can be told apart at once[@lubeck2012]. Experiments of the kinds discussed here typically use four or five colours[@eng2019].

There are three ways round this {{tag:general}}:

1. **Combine colours** on one molecule.
2. **Image the same sample repeatedly**, changing probes between rounds.
3. Both.

### Combining colours at once

If a gene is labelled with a particular mixture of dyes, mixtures can name more genes than there are dyes. One study visualised 11 genes at once in cultured cells[@levsky2002]. Another labelled RNAs with unique combinations of dyes and used super-resolution microscopy (which resolves below the diffraction limit) to read them, measuring 32 genes in single yeast cells[@lubeck2012].

## Sequential hybridization and seqFISH

The second idea is to use **time**. Hybridize probes, image, remove the signal, hybridize a new set of probes to the same RNAs, image again. A molecule stays where it is, so its spot can be followed from round to round. If a gene is given a different colour in different rounds, the order of colours is its [[barcode]]. This was introduced as sequential hybridization[@lubeck2014] and became known as **seqFISH**[@shah2016].

{{include:13-smfish-rounds}}

With `F` colours and `N` rounds there are `F` to the power `N` possible barcodes[@shah2016].

| Rounds | 4 colours | 5 colours |
| --- | --- | --- |
| 1 | 4 | 5 |
| 2 | 16 | 25 |
| 3 | 64 | 125 |
| 4 | 256 | 625 |

Capacity multiplies with each round, while time only adds.

### Errors and a spare round

A molecule must be seen correctly in every round. Invented illustration: if each round detects a molecule with probability 0.9, then all of 4 rounds succeed with probability `0.9 x 0.9 x 0.9 x 0.9 = 0.66`. {{tag:teach}}

A 2016 study of the mouse hippocampus added error tolerance by using one more round than strictly needed. With 5 colours, 3 rounds would give 125 codes; using 4 rounds, genes could still be assigned uniquely when the signal from any one round was missing[@shah2016].

To see how a spare round can work, give the colours the numbers 0 to 4 and set the fourth digit to the sum of the first three, keeping only the last digit in base 5. {{tag:teach}} The barcode 1, 3, 4 gets fourth digit `8 - 5 = 3`. If round 2 is lost and you read 1, ?, 4, 3, only one value of the missing digit fits: 3. This is a teaching construction and is not claimed to be the code used in the paper.

What that study reported[@shah2016]:

- 125 genes in total: 100 barcoded in 4 rounds, and 25 highly expressed genes imaged separately, one per colour per round, over 5 rounds.
- Of decoded barcodes, 78.9% were seen in all 4 rounds and 21.1% in 3 of 4.
- Barcoded counts agreed with amplified single-molecule FISH (smHCR, below) with a correlation of 0.85 and a slope of 0.84, which the authors read as 84% efficiency.
- Of 625 possible codes, the 100 used ones were detected about 915 times per cell on average, and the 525 unused ones about 4.6 times each. Unused codes act as a check on false calls, like the blanks of [chapter 14](14-merfish.html).
- A further experiment with 249 genes had a lower barcoding efficiency, 71%.

Probes were removed between rounds by digesting them with DNase, an enzyme that cuts DNA[@shah2016].

Putting very abundant genes in separate, non-barcoded rounds is a common way to keep them from swamping the others {{tag:general}}.

## seqFISH+ and pseudocolours

Thousands of genes raise a new problem: **crowding**. If too many molecules light up in one image, their spots merge. More barcodes do not help if the spots cannot be separated.

**seqFISH+** replaces the handful of real colours with many [[pseudocolour|pseudocolours]][@eng2019]. A pseudocolour is not a new dye. It is one of many separate hybridization-and-imaging steps within one digit of the barcode. A molecule whose digit is "7" lights up in step 7 and stays dark in the others.

The published scheme[@eng2019]:

- 20 pseudocolours in each of 3 fluorescent channels, 60 in all.
- Barcodes are built within one channel: three digits give `20 x 20 x 20 = 8,000` codes.
- A fourth round makes them correctable, giving 24,000 codes across the 3 channels.
- Molecules are spread over 60 separate images, so each can be localised more precisely than the diffraction limit would normally allow, using an ordinary confocal microscope.

The authors imaged 10,000 genes, with 80 rounds of hybridization (20 pseudocolours times 4). Measured against smFISH for 60 genes in cultured fibroblasts, detection efficiency was 49%. They also imaged mouse brain cortex, subventricular zone and olfactory bulb[@eng2019].

The trade is clear. A larger palette means fewer molecules per image and a short barcode, but more imaging steps per digit {{tag:general}}.

<details class="deeper"><summary>Go deeper: how dilution and barcode length trade off</summary>

Suppose 6,000 molecules in a cell are to be imaged in one channel. {{tag:teach}} With 5 colours in separate images, each image holds about 1,200 spots. With 20 pseudocolours, each holds about 300.

For capacity, 5 colours need 6 digits to exceed 8,000 codes (`5^6 = 15,625`), whereas 20 pseudocolours need 3. But 6 digits of 5 images make 30 images, and 3 digits of 20 make 60. So the larger palette costs images and buys sparser ones. These sums ignore error-correcting rounds and assume molecules spread evenly among pseudocolours, which real expression does not do.
</details>

## osmFISH: rounds without a code

**osmFISH** is cyclic smFISH: probe a few genes, image, remove, and probe the next few[@codeluppi2018]. Each gene is read directly in its own round and colour, with no barcode. The authors used it to describe the cellular organisation of the mouse somatosensory cortex[@codeluppi2018].

Its logic follows from the absence of a code {{tag:general}}:

- A spot's identity is immediate; there is no decoding step and no chain of rounds that must all succeed.
- A failed round loses only the genes in that round.
- The number of genes grows only in proportion to the rounds: 3 colours over 10 rounds give 30 genes. {{tag:teach}}
- Highly expressed genes can have a round to themselves.

It suits a short list of well-chosen marker genes.

## Brighter spots: smHCR

In thick or autofluorescent tissue, even 48 dyes may not stand out. The [[hybridization chain reaction]] (HCR) adds signal without an enzyme. Two kinds of DNA hairpin sit stably together in solution until an initiator strand appears; the initiator opens one, which opens the other, and so on, building a long chain[@dirks2004]. If probes on an RNA carry the initiator and the hairpins carry dyes, a chain of dyes grows at each target {{tag:general}}.

**smHCR** uses this for single molecules. One study reported about 20-fold amplification with diffraction-limited spots, and, combined with tissue clearing and light-sheet microscopy (which lights one thin plane at a time), detected single messenger RNAs deep inside brain slices 0.5 mm thick[@shah2016hcr]. A later HCR design (version 3.0) suppresses background automatically, so that stray reagents do not produce amplified signal even if they stick non-specifically[@choi2018].

The 2016 hippocampus seqFISH work used smHCR amplification to cope with tissue background[@shah2016]. Amplification has costs: spots can grow and crowd, brightness varies, and extra steps take time {{tag:general}}. [Chapter 16](16-amplification-3d.html) returns to amplification.

## The family side by side

| Method | How a gene is identified | Genes grow with rounds | Needs decoding |
| --- | --- | --- | --- |
| smFISH[@raj2008] | Its own colour | Not applicable (one round) | No |
| osmFISH[@codeluppi2018] | Its own round and colour | In proportion | No |
| seqFISH[@shah2016] | Order of colours over rounds | Exponentially in principle | Yes |
| seqFISH+[@eng2019] | Order of pseudocolours | Exponentially, with many images per digit | Yes |
| MERFISH ([chapter 14](14-merfish.html)) | On or off pattern over bits | Exponentially in principle, reduced by error correction | Yes |

The last two columns are consequences of the designs, not measured performance {{tag:general}}. Detection figures from different studies use different genes, cells and reference methods, so do not rank the methods by them.

## Towards MERFISH

Two questions remain once rounds act as digits. How should the code be chosen so that mistakes can be found and fixed, including a false signal and not only a lost one? And how can the probes be built so that each round is quick? MERFISH answers the first with barcodes chosen to be far apart and the second by splitting probes into an encoding part and a readout part. [Chapter 14](14-merfish.html) covers both.

## Common confusions

- **"A pseudocolour is a new dye."** It is a separate imaging step using the same few dyes.
- **"Combinatorial coding removes crowding."** It creates capacity; crowding still limits how many molecules can be read.
- **"smFISH is perfectly quantitative."** It can miss molecules and merge close ones, and its threshold is a choice.
- **"More rounds are free."** Each takes time and adds a chance to lose signal or shift the sample.
- **"seqFISH and seqFISH+ differ only in gene number."** The palette and the barcode design differ.

## Check yourself

<details class="answer"><summary>1. Why does one off-target probe rarely create a false molecule in tiled smFISH?</summary>

It delivers only one dye, far dimmer than a spot built from many probes, so thresholding removes it. Several off-target sites close together could still mislead.
</details>

<details class="answer"><summary>2. How many barcodes do 4 colours give over 5 rounds?</summary>

`4 x 4 x 4 x 4 x 4 = 1,024`. Fewer genes would be assigned if some codes are reserved for error handling or controls.
</details>

<details class="answer"><summary>3. In osmFISH, 3 colours and 12 rounds give how many genes at most?</summary>

36, if every colour in every round carries a different gene.
</details>

<details class="answer"><summary>4. What problem do pseudocolours mainly address?</summary>

Optical crowding: molecules are divided among many images, so fewer overlap in each.
</details>

<details class="answer"><summary>5. Your spot count halves when the threshold is raised slightly. What does this tell you?</summary>

Signal and background are not well separated. The count depends heavily on the choice, so check probes, sample and imaging before trusting it.
</details>

## What is not covered or not verified here

- Full text was consulted only for the seqFISH hippocampus study and the seqFISH+ paper, and only for the passages quoted. Other sources were checked at abstract level.
- The sequential hybridization letter and the FISH-quant letter have no abstract; only their records were checked.
- The number of genes and rounds in the osmFISH study is not given, because only its abstract was checked.
- Probe design rules, wet-laboratory recipes and imaging settings are not covered.
- In situ sequencing is in [chapter 15](15-in-situ-sequencing.html).

## References

{{references}}
