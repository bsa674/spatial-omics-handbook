# Cyclic immunofluorescence

<p class="lede">A fluorescence microscope can separate only a few colours at once, but it takes dozens of proteins to tell apart the cell types in a tissue section. Cyclic methods stain a few proteins, take pictures, remove the signal and repeat on the same section until the list is complete.</p>

<p class="meta">Chapter 22. Reading time about 17 minutes. Helpful first: [microscopy and fluorescence](05-microscopy.html) and [the molecules](04-molecules.html).</p>

## What you will be able to do

- Explain how an antibody makes one protein visible, and why only a few can be seen at once.
- Compare t-CyCIF, CODEX (PhenoCycler), 4i and IBEX by how they add and remove signal.
- Work out the number of imaging cycles for a given antibody panel.
- Describe how an antibody is validated before its signal is trusted.
- Recognise two main image artefacts: spectral bleed and poor registration.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## Antibodies, briefly

An [[antibody]] is a protein made by the immune system that binds one particular target. The small part of the target that it recognises is the [[epitope]]. In **immunofluorescence** a researcher attaches a fluorescent dye to the antibody, lets it bind in a tissue section, and photographs where the light comes from. {{tag:general}}

There are two layouts. In **direct** staining the dye sits on the antibody that binds the target. In **indirect** staining an unlabelled **primary antibody** binds the target, and a dye-carrying **secondary antibody** then binds the primary. Indirect staining gives a stronger signal, but the secondary recognises the animal species the primary was raised in, so primaries used together usually have to come from different species. {{tag:general}}

Two limits follow. Dyes have broad, overlapping colour ranges, so a conventional microscope typically separates about four of them, one of which is often used for a DNA stain that marks nuclei. And the supply of suitable species combinations is small. {{tag:general}} A panel of 40 proteins cannot be read in one picture this way.

## The idea: stain, image, remove, repeat

Time can stand in for colour. Each **cycle** adds a few labelled reagents, images them, then destroys or removes the signal. The DNA stain is present in every cycle, so that the pictures can later be laid exactly on top of one another.

{{include:22-cyclic-if-cycle}}

The number of cycles is simple arithmetic. Suppose each cycle reads three antibodies plus one DNA stain, and the panel has 36 antibodies. You need `36 / 3 = 12` cycles. If one cycle takes a day, that is 12 days for one batch of slides. {{tag:teach}} Real timings depend heavily on the method, the imaged area and how much is automated.

The number of targets read from one sample is called its [[plex]]. A 40-plex image has 40 targets.

{{include:22-cyclic-if-scene}}

## Four ways to run the cycle

The methods differ mainly in where the label is and how it is made to go away.

| Method | What happens in a cycle | Reported scale | Note |
| --- | --- | --- | --- |
| t-CyCIF | Stain with dye-labelled antibodies, image, bleach the dyes chemically | Up to 60-plex on FFPE sections[@lin2018] | Uses conventional microscopes |
| CODEX / PhenoCycler | All antibodies bound once; dye-labelled DNA strands added and stripped off | Up to 60 markers[@black2021] | Needs DNA-conjugated antibodies |
| 4i | Indirect staining, image, remove antibodies | 40-plex[@gut2018] | Shown from millimetre to nanometre scale |
| IBEX | Stain, image, bleach with a borohydride chemical | More than 65 parameters[@radtke2020] | Open method, commercial antibodies |

The scale column gives what each source reports. The values come from different tissues, panels and years, so they are not a ranking.

### t-CyCIF

**Tissue-based cyclic immunofluorescence** (t-CyCIF) works on [[FFPE]] sections, the form in which hospitals usually store tissue[@lin2018]. In the published implementation each cycle stains three antigens (targets) and a DNA dye and images four channels. The dyes are then inactivated with hydrogen peroxide at high pH under white light, for one hour at room temperature. Before the first cycle, a round with secondary antibodies alone followed by bleaching reduces [[autofluorescence]] (light that tissue gives off by itself) and unspecific binding[@lin2018].

The authors report that the ratio of signal to background often *rose* with cycle number, because background fell with repeated bleaching. They also tested tissue loss over 10 cycles on a tissue microarray, a slide holding many small cores. Among four example cores, the fall in cell number ranged from about 2% to what the authors call an unusually high 46%[@lin2018]. Loss can differ greatly between samples, so measure it on your own material.

### CODEX, now sold as PhenoCycler

**Co-detection by indexing** (CODEX) separates binding from reading. Every antibody carries its own short DNA tag, a barcode, and all antibodies are applied to the section together. The first version revealed the tags a few at a time by extending DNA in place with fluorescent building blocks, and was used on normal and autoimmune mouse spleens[@goltsev2018]. The later protocol instead cycles dye-carrying DNA strands that pair with the tags, called **reporters**: add, image, strip off, add the next set. It covers both FFPE and fresh-frozen tissue[@black2021].

Because the antibodies stay bound, only the small reporters move in and out. The protocol's authors state that their washing, hybridisation and stripping steps did not reduce marker intensity or damage tissue shape, citing their own earlier test[@black2021]. The price is paid up front: antibodies have to be coupled to DNA and checked after coupling. Akoya Biosciences sells an instrument and reagent line based on this approach under the name PhenoCycler. {{tag:general}}

### 4i

**Iterative indirect immunofluorescence imaging** (4i) uses indirect staining over repeated rounds. It was shown to give 40-plex readouts, capturing tissue-scale context as well as organelles and other structures inside cells[@gut2018]. After imaging, the antibodies are washed off with an elution buffer so that the next set can bind. {{tag:general}} Its appeal is that unmodified antibodies work. Its risks are incomplete removal, so that an old signal carries into a later cycle, and epitopes that change under repeated treatment. {{tag:general}}

### IBEX

**Iterative bleaching extends multiplexity** (IBEX) repeats antibody labelling, imaging and chemical bleaching on one section. Its authors report more than 65 parameters without physical degradation of the section, using various conventional microscopes[@radtke2020]. In the manual protocol, 15 minutes in 1 mg/ml lithium borohydride removed the signal of a listed set of dyes[@radtke2022]. The list matters: a dye that does not bleach cannot be used early in the schedule. The protocol also provides antibody lists, tissue panels and alignment software[@radtke2022].

<details class="deeper"><summary>Go deeper: why the order of a panel matters</summary>

A cyclic panel is a schedule, not just a list. Several constraints act on the order. {{tag:general}}

- Some epitopes weaken after repeated chemical treatment, so fragile targets go early.
- Dim markers are placed in channels and cycles with low background. Since background can fall with cycle number, as t-CyCIF reported[@lin2018], a later cycle is sometimes the better place.
- Two antibodies whose targets sit very close can block each other, which is called **steric hindrance**.
- A dye that bleaches slowly can leave residue, so it should not be followed by a dim marker in the same channel.
- With indirect staining, a left-over primary can catch the next round's secondary.

A useful habit is to image once after removal and before the next stain. That picture shows what is left over. Repeating one marker early and late shows how much its signal changed.

</details>

## Related methods that are not cyclic

Imaging mass cytometry and multiplexed ion beam imaging (MIBI) also use antibodies, but tag them with metals and read the metals by mass instead of by light. All tags are read without staining cycles. MIBI was described as able to analyse up to 100 targets, and its first paper showed ten labels on FFPE breast tumour sections[@angelo2014]. These methods are the subject of [chapter 23](23-imc-mibi.html).

## Is the antibody telling the truth?

Every method in this chapter measures where antibodies are, not where proteins are. The two agree only if each antibody is specific and sensitive enough under the exact conditions used.

An international working group proposed five "pillars" of validation, to be applied separately for each use[@uhlen2016]:

| Pillar | The question it asks |
| --- | --- |
| Genetic | Does the signal vanish when the gene is knocked out or turned down? |
| Orthogonal | Does it agree with a method that does not use antibodies? |
| Independent antibodies | Does a second antibody to a different epitope give the same pattern? |
| Tagged protein | Does it match a version of the protein carrying a known label? |
| Capture then mass spectrometry | What does the antibody actually pull out? |

The group suggested at least one pillar as the minimum for calling an antibody validated for a given application[@uhlen2016]. A test in a western blot, where proteins are unfolded on a membrane, says little about fixed tissue. {{tag:general}}

Multiplexing adds work. A Perspective on these methods notes that each antibody has to be checked alone and then within the whole panel, that this can take weeks or months for a complex panel on a new tissue, and that antibody databases do not report multiplexing issues such as epitope stability and steric hindrance[@hickey2022].

In practice, look for the following. {{tag:general}}

- A **positive control** tissue known to express the target, and a **negative control** known not to.
- The right place in the cell: a nuclear protein should look nuclear.
- Sensible combinations: many cells positive for two markers that should never occur together suggest a problem.
- A titration, meaning a series of dilutions, to find the concentration that best separates signal from background.
- Comparison of the antibody before and after any chemical coupling.

## Spectral bleed

A dye's light does not stop at the edge of its filter. Light from one dye that is recorded in a neighbouring channel is called **bleed-through**, an effect of [[spectral overlap]]. {{tag:general}}

Suppose channel B records 5% of whatever channel A emits. A cell reads 4,000 in channel A for a bright marker and carries none of marker B. Channel B still reads `0.05 × 4000 = 200`. If true positives for B read around 300, that false 200 is hard to tell apart from them. {{tag:teach}}

Defences are: put markers that occur in the same cells into well separated channels or different cycles; avoid placing a dim marker next to a very bright one; image single-dye controls and subtract the measured fraction, a step called **compensation** or **unmixing**. {{tag:general}} Autofluorescence is a related problem, often strong in FFPE tissue. A cycle imaged with no reporter, a blank cycle, records it so that it can be subtracted. {{tag:general}}

## Registration

**Registration** means moving and, if needed, warping images so that the same point of tissue falls on the same pixel. Between cycles the slide is moved or re-mounted, and the tissue can shift or deform. Large sections add a second problem: they are photographed as many overlapping tiles that have to be **stitched** into one picture. {{tag:general}}

ASHLAR is an open-source Python tool that stitches and registers cycles together and writes whole-slide images in the OME-TIFF format[@muhlich2022]. It is one part of larger pipelines, which [chapter 47](47-mcmicro.html) covers.

Why it matters: suppose a pixel is 0.5 µm and one cycle is offset by 10 pixels, which is 5 µm. A lymphocyte is only several micrometres across, so a marker from that cycle would be assigned to a neighbouring cell. {{tag:teach}} To check, overlay the DNA stain of the first and last cycles in two colours. Coloured fringes show misalignment, and nuclei present in only one show tissue loss. {{tag:general}}

## From images to cells

After registration the usual steps are these. {{tag:general}}

1. Correct background and uneven illumination.
2. Find nuclei and cell outlines ([[segmentation]], see [chapter 31](31-segmentation.html)).
3. Average each marker over each cell, giving a table of cells by proteins.
4. Group cells and name the groups from their marker combinations.
5. Study which types sit next to which.

Step 4 differs from RNA analysis. There are tens of features, not thousands, and each was chosen in advance. A cell type with no distinguishing marker in the panel cannot be identified. Intensities are relative: twice the brightness does not guarantee twice the protein, and values from separately stained batches need care before they are compared. {{tag:general}}

Spill-over between cells is a further trap. In dense lymphoid tissue the membrane of one cell lies against the next, so the measured average of a cell can include its neighbour's signal. {{tag:general}}

A small panel decision shows how this plays out. Suppose a study asks which T cells sit next to tumour cells. It needs at least a marker for tumour cells, markers that separate the T cell subsets of interest, a few markers for common neighbours so that they are not mistaken for T cells, a membrane or nuclear stain to help segmentation, and any state markers the question requires. Listing these before buying antibodies shows which ones the conclusion depends on, and those deserve the strictest validation. {{tag:teach}}

## Worked example: phenotyping cells in colorectal cancer

{{example:codex}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-py python examples/05_codex_phenotyping.py
conda run --no-capture-output -n spatial-py node build.mjs
```

Running the script replaces the results shown above with yours after the rebuild. The results as first published are saved in `examples/output_original/`. Some sentences in the results and elsewhere in the chapter quote the original numbers or settings and will not change by themselves.

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `N_CELLS` (24) | 30,000 | whether rare types appear with more cells |
| `TYPES` (27) | marker lists | how naming depends on the markers you choose |
| the `50` in `arcsinh(x / 50)` (63) | 50 | the effect of the transform |
| `resolution` (77 and 192) | 1.0 | more or fewer clusters |
| the `0.8` cut for "unnamed" (82) | 0.8 | the trade between naming more clusters and naming them wrongly |

- Edit `examples/05_codex_phenotyping.py`.

## Explore the data

{{include:22-cyclic-if-map}}

## Common confusions

- **"High plex means every protein is measured."** Only the chosen antibodies are measured. A panel of 40 or 60 is a small, targeted set.
- **"A bright signal proves the protein is there."** It shows that light is there. Unspecific binding, autofluorescence and bleed-through also give light.
- **"CODEX stains in cycles."** The antibodies are applied together; it is the DNA reporters that cycle.
- **"A published antibody is validated for my experiment."** Validation applies to a use: this clone, this fixation, this retrieval step, this tissue.
- **"Extra cycles are free."** Each cycle adds time and a chance of tissue loss or misalignment.

## Check yourself

<details class="answer"><summary>A panel has 30 antibodies and each cycle reads three plus a DNA stain. How many antibody cycles are needed, and why repeat the DNA stain?</summary>

Ten cycles. The nuclear pattern is the common landmark used to register cycles, and it also reveals lost cells.

</details>

<details class="answer"><summary>What is the main difference between t-CyCIF and CODEX?</summary>

t-CyCIF adds new dye-labelled antibodies each cycle and then inactivates the dyes. CODEX binds the DNA-tagged antibodies at the start and cycles short dye-carrying DNA strands.

</details>

<details class="answer"><summary>Why can indirect staining cause trouble in a cyclic experiment?</summary>

Secondary antibodies recognise a species, not a target. If a primary from an earlier cycle is not fully removed, the next secondary against that species will light it up again.

</details>

<details class="answer"><summary>Two markers that should never share a cell appear together along the border between two cell groups. Give three explanations.</summary>

Spill-over from imperfect segmentation, misregistration between the two cycles, or bleed-through between channels if the two were imaged together. An unspecific antibody is a fourth possibility.

</details>

<details class="answer"><summary>An antibody works well in a western blot. Is it validated for your FFPE sections?</summary>

No. Validation is specific to the application. It needs testing in FFPE tissue with controls, alone and then in the panel.

</details>

## What is not covered or not verified here

- The antibody removal step of 4i, the PhenoCycler product name and current instrument specifications are background knowledge and were not checked against a source. Vendor specifications change.
- Several sources were checked by abstract only, as marked in the reference list. Their headline plex numbers were not traced into the full text.
- No head-to-head comparison of these four methods on the same tissue is cited, so none is ranked.
- Signal amplification variants, super-resolution use and thick-tissue versions are not covered.
- The worked example starts from per-cell averages published by the authors. Image processing and segmentation were not rerun, and the R version has not been written.

## References

{{references}}
