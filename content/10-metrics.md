# Metrics

<p class="lede">Every spatial method is advertised with a few numbers: resolution, genes, sensitivity, area. Each can be defined and measured in several ways, so two honest figures may not be comparable. This chapter says what each number means, how it is measured and where comparisons go wrong.</p>

<p class="meta">Chapter 10. Reading time about 12 minutes. Helpful first: the maths you need (chapter 8) and history and family tree (chapter 9).</p>

## What you will be able to do

- Tell pixel size apart from effective resolution.
- Say what a detection efficiency is measured against.
- Estimate a false discovery rate from negative controls.
- Work out the area covered and the rough imaging time of an experiment.
- Read a benchmark and list what limits its conclusions.

**Evidence labels.** A numbered superscript points to the reference list, which says how each source was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## Resolution, pixels and spots

[[Resolution]] is the smallest separation at which two things can be told apart. A [[pixel]] (or bin, or spot) is the unit in which positions are recorded. They are often quoted as if they were the same.

{{include:10-metrics-resolution}}

**Imaging methods.** A light microscope cannot separate points much closer than about `0.61 × wavelength / NA`, where NA (numerical aperture) describes how widely the objective lens gathers light. For 600 nm light and NA 1.4 this is about 260 nm {{tag:general}}. A single isolated spot can be located far more precisely than that, but two molecules closer than the limit still merge.

**Capture methods.** Position comes from the barcoded surface. Both the size of a feature and the [[pitch]], the distance between centres, matter. A comparison of sequencing-based methods preferred spot spacing over spot size as the measure of physical resolution[@you2024].

A worked case: spots 55 µm across with 100 µm between centres, in a hexagonal pattern {{tag:general}}. Each spot covers `3.14 × 27.5² = 2,376 µm²`. Each spot's share of the surface is `0.866 × 100² = 8,660 µm²`. So the spots cover about 27% of the area, and tissue between them is largely unsampled.

**Smaller is not free.** Splitting a surface into smaller pixels spreads the same molecules over more of them. Going from 10 µm to 2 µm pixels gives 25 times as many pixels with, on average, one twenty-fifth of the molecules each {{tag:teach}}. Users then often combine neighbouring bins, which gives resolution back. An early bead array reported barcodes at 2 µm resolution[@vickovic2019]. A study of a newer commercial slide, written by the company that sells it, describes single-cell-scale resolution in formalin-fixed human colorectal cancer[@oliveira2025] {{tag:vendor}}. Neither statement means each 2 µm unit holds a usable cell profile.

## Diffusion

In capture methods RNA must leave the cells and reach the surface. [[Diffusion]] sideways on the way blurs the map, however fine the barcodes are.

**How it is measured.** Pick a gene with a sharp known boundary in a well-understood tissue and measure how far its signal trails past the edge, for example by the distance over which one side of the signal profile falls, taken at half its maximum[@you2024]. Another way is to count transcripts that appear outside the tissue as a function of distance from its edge[@ren2025].

{{include:10-metrics-scene}}

**What benchmarks found.** A study of 11 sequencing-based methods on mouse brain, olfactory bulb and embryonic eye reported that diffusion varied between methods and between tissues and strongly affected effective resolution. One method, Stereo-seq, showed severe spreading in one comparison and the best control in another tissue. The authors also found that permeabilisation time, the step that opens the tissue to let RNA out, had a large effect[@you2024].

So a diffusion figure belongs to a tissue and a protocol, not to a platform alone.

## Sensitivity and detection efficiency

[[Sensitivity]] is how much of what is present gets detected. [[Detection efficiency]] expresses it as a fraction, but the true number of molecules in a cell is unknown. Every figure is therefore a ratio to a **reference**.

| Reference | How the ratio is made | Weakness |
| --- | --- | --- |
| smFISH on the same genes | Molecules per cell, method ÷ smFISH | Only a few genes; smFISH is not perfect either {{tag:general}} |
| Single-cell RNA sequencing | Counts per cell, method ÷ scRNA-seq | scRNA-seq itself misses most molecules {{tag:general}} |
| Another platform | Counts for shared genes | Says nothing absolute |
| Total counts per area | UMIs or molecules in a matched region | Depends on tissue, region size and sequencing |

Example: smFISH finds 40 molecules of a gene per cell and a new method finds 12, so the efficiency relative to smFISH is `12 / 40 = 30%` {{tag:teach}}.

Reported values show why the reference matters. The first MERFISH paper found a ratio of about 0.82 to smFISH across 15 genes in cultured cells[@chen2015]. In a later study a library of high-abundance RNAs detected on average about 21% of smFISH counts without sample expansion and about 100% with it, so crowding, not chemistry alone, set the number[@wang2018]. An analysis of Xenium on mouse brain put its detection efficiency at 1.2 to 1.5 times that of single-cell RNA sequencing (Chromium version 2), depending on metric and region[@marcosalas2025]. That is a different yardstick, and the three figures cannot be lined up. One senior author of the Xenium analysis was an adviser to 10x Genomics when it was first submitted[@marcosalas2025].

**Sequencing depth.** For capture methods, counts rise with the number of reads. [[Saturation]] is reached when extra reads mostly repeat known molecules. In the 11-method study none of the runs reached saturation, from 300 million to 4 billion reads, and the ranking of sensitivity changed once data were downsampled to equal numbers of reads[@you2024]. Ask whether a comparison matched reads, area and tissue.

## Specificity and false discovery

[[Specificity]] is the other half. A method can look sensitive by counting noise.

### Negative controls

A [[negative control]] is a probe that matches nothing in the sample, or a barcode that no probe carries (called a blank). Any count from it is an error. A simple estimate of the [[false discovery rate]] compares rates per code {{tag:general}}.

Invented example: 500 genes, 50 blanks; 1,000,000 gene calls and 1,000 blank calls. {{tag:teach}}

1. Calls per blank: `1,000 / 50 = 20`
2. Average calls per gene: `1,000,000 / 500 = 2,000`
3. Estimated share of a typical gene's calls that are false: `20 / 2,000 = 1%`

The blank share of all calls is only `1,000 / 1,001,000 = 0.1%`, ten times smaller, because there are ten times fewer blanks than genes. Rare genes fare worse than the average: a gene with only 40 calls would be half noise.

Published data show the same distinction: in a MERFISH experiment on about 10,000 genes, 1.1% of detected barcodes were blanks while the estimated misidentification rate was about 4%[@xia2019].

Different kinds of control catch different errors. One benchmark found that negative probes gave stronger signal than negative codes on the two imaging platforms it examined, and concluded that nonspecific probe binding was the main source of background[@ren2025].

### Specificity from biology

Another approach asks whether genes that never appear together in a cell, according to single-cell data, stay apart in the spatial data. One study calls the share of such pairs that stay apart "negative co-expression purity". All the technologies it compared averaged above 0.8. Xenium, similar to the best in detection efficiency there, scored slightly below the other commercial platforms on this measure, except CosMx[@marcosalas2025]. This measure also picks up segmentation mistakes, since a wrongly drawn boundary mixes two cells.

## Plex

[[Plex]] is the number of targets. It may mean genes designed into a panel, genes detected, or genes detected well enough to use. These can differ greatly {{tag:general}}.

seqFISH+ imaged 10,000 genes, with a reported detection efficiency of 49%[@eng2019]. Raising plex has costs: more optical crowding, longer experiments, or fewer probes per gene. The authors of one benchmark name crowding as a limiting factor for larger panels[@ren2025]. "Whole transcriptome" in a capture method means no gene was chosen in advance, not that every expressed gene is detected in every pixel {{tag:general}}.

## Area and throughput

[[Throughput]] is tissue or samples per unit time. For imaging it follows from simple arithmetic. {{tag:teach}}

- One camera field of 0.2 × 0.2 mm is 0.04 mm².
- A 1 cm² section is 100 mm², so `100 / 0.04 = 2,500` fields (ignoring overlap).
- With 16 rounds that is 40,000 field visits.
- At 2 seconds each, imaging takes 80,000 seconds, about 22 hours, before any washing.

Halving the area halves this time. Imaging several focal depths multiplies it. Capture methods image little, but the area is limited by the slide, and a larger area needs more reads to keep the same depth. {{tag:general}}

## Cost drivers

Prices change too fast and differ too much between sites to quote. The structure is more stable {{tag:general}}:

| Driver | Imaging methods | Capture methods |
| --- | --- | --- |
| Per experiment | Probe panel, reagents, slide | Slide or array, library kit |
| Grows with area | Instrument time, data storage | Sequencing reads, number of slides |
| Grows with plex | Probe design, more rounds | Little (no panel), except probe-based kits |
| Equipment | Dedicated or custom microscope | Imaging for histology, access to a sequencer |
| Often forgotten | Computing, staff time, failed runs, pilot sections | The same |

Compare cost per **usable biological replicate**, not per cell. One expensive section from one patient cannot show how patients differ (chapter 12).

## How comparisons mislead

{{tag:general}} unless cited:

1. **Different panels.** Total counts depend on which genes were chosen. Compare shared genes only.
2. **Different tissue or preservation.** In one tumour benchmark the capture method Stereo-seq was run on fresh-frozen tissue, while Visium HD, CosMx and Xenium used formalin-fixed paraffin-embedded ([[FFPE]]) blocks from the same tumours[@ren2025]. A difference involving Stereo-seq mixes platform with preservation.
3. **Different units.** Per cell, per µm², per spot and per read give different winners.
4. **Different segmentation.** Larger cell outlines collect more molecules. One study restricted its efficiency comparison to a conservative nucleus-based segmentation to reduce this effect[@marcosalas2025].
5. **More counts, more noise.** In a colon, liver and ovarian tumour study, CosMx with a panel of about 6,000 genes detected more transcripts in total than Xenium with about 5,000, but showed more negative control signal[@ren2025].
6. **Versions and dates.** Chemistry and software change; a result describes one version.
7. **Who ran it.** Note vendor authorship and which method the authors developed.

<details class="deeper"><summary>Go deeper: three benchmarks, side by side</summary>

| Study | Material | What it compared | One finding |
| --- | --- | --- | --- |
| Wang 2025[@wang2025] | FFPE tissue microarrays, 17 tumour and 16 normal tissue types | Xenium, MERSCOPE, CosMx | On matched genes Xenium gave higher counts per gene without losing specificity |
| Rademacher 2025[@rademacher2025] | Frozen sections of one tumour type, medulloblastoma | RNAscope HiPlex, Molecular Cartography, MERSCOPE, Xenium, Visium | Reimaging slides afterwards improved segmentation |
| Marco Salas 2025[@marcosalas2025] | Mouse brain for the platform comparison | Xenium against other imaging methods | Commercial platforms had very similar detection efficiency |

The first reports a sensitivity advantage and the third reports similar efficiency. This is not necessarily a contradiction: tissue, preservation, genes, versions and calculation differ. It does show that no single number settles the question.
</details>

## A checklist for any metric

1. What exactly was counted, and per what unit?
2. Against which reference?
3. On which tissue, preserved how, and when?
4. Were depth, area and gene set matched?
5. How were errors estimated?
6. How many independent samples?

## Common confusions

- **Pixel size is not resolution.** Diffusion, spacing and low counts can make it much coarser.
- **Subcellular is not single-cell.** Assigning molecules to cells is a separate step.
- **More genes detected is not better by itself.** Check negative controls.
- **A ratio to scRNA-seq above 1 is not above 100% capture.** The reference misses molecules too.

## Check yourself

<details class="answer"><summary>1. A method has 1 µm barcodes and molecules drift 10 µm. What resolution should you expect?</summary>

Closer to the drift than to the barcode size. Fine barcodes cannot undo movement that happened before capture.
</details>

<details class="answer"><summary>2. 200 genes, 20 blanks, 400,000 gene calls, 800 blank calls. Estimate the false share for a typical gene.</summary>

Per blank `800 / 20 = 40`; per gene `400,000 / 200 = 2,000`; `40 / 2,000 = 2%`.
</details>

<details class="answer"><summary>3. Platform A reports twice the counts per cell of platform B. Name three things to check.</summary>

Whether the genes are the same, whether cell outlines are comparable, and whether negative controls are also higher. Tissue and preservation too.
</details>

<details class="answer"><summary>4. Why downsample sequencing data before comparing capture methods?</summary>

Counts depend on reads spent. Matching reads compares what each method yields for similar sequencing cost, though unsaturated runs could gain more with more reads.
</details>

<details class="answer"><summary>5. How long does the imaging example take for 0.5 cm² and 8 rounds?</summary>

1,250 fields × 8 = 10,000 visits × 2 s = 20,000 s, about 5.6 hours.
</details>

## What is not covered or not verified here

- No prices are given; none were verified.
- Spot dimensions in the coverage example, the optical limit formula and the false discovery estimate are general background.
- The benchmarks were not read end to end. Abstracts and the passages behind each quoted statement were checked; supplements were not.
- The 3D scene shows geometry only. Its drift distances are invented and no platform is being modelled.
- The preservation of the tissues in the 11-method study and of the mouse brain data in the Xenium analysis was not checked.
- The MERFISH figures from Chen 2015 and Xia 2019 and the seqFISH+ figure rely on the checks recorded for chapter 14.
- Protein and metabolite metrics are left to chapters 22 to 25.

## References

{{references}}
