# Proteomics by mass spectrometry

<p class="lede">Antibody methods show where chosen proteins are. To find out which proteins are present without choosing them first, pieces of tissue can be cut out and analysed by mass spectrometry. The cost is that each place measured must be collected and run as its own sample.</p>

<p class="meta">Chapter 25. Reading time about 10 minutes. Helpful first: [the molecules](04-molecules.html) and mass spectra in [chapter 24](24-mass-spec-imaging.html).</p>

## What you will be able to do

- Describe how a mass spectrometer identifies proteins from their fragments.
- Explain how laser microdissection turns a place into a sample.
- Outline Deep Visual Proteomics and nanoPOTS.
- Reason about the trade between depth, resolution and number of places.
- Spot the main sources of bias, loss and over-interpretation.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## Reading proteins by weight

The [[proteome]] is the set of proteins present in a cell or tissue. Mass spectrometry is a widely used way to study its composition and function without picking targets in advance[@aebersold2016].

The common approach is called **bottom-up** proteomics, and runs as follows. {{tag:general}}

1. **Lyse** the sample, meaning break it open and dissolve the proteins.
2. **Digest** the proteins with an enzyme, usually trypsin, into short pieces called [[peptide|peptides]].
3. Separate the peptides by [[liquid chromatography]] (LC): they are pushed through a thin packed column and come out at different times.
4. Weigh them as they emerge, break chosen ones apart and weigh the fragments. This second weighing is called **tandem mass spectrometry** (MS/MS).
5. Match the fragment patterns against a database of protein sequences, with a false discovery rate set as in [chapter 24](24-mass-spec-imaging.html).

LC-MS/MS gives names with much more confidence than a single mass does, because the fragments carry sequence information. What you pay is time: each sample occupies the instrument for minutes to hours. {{tag:general}}

Unlike DNA, proteins cannot be copied in the tube. There is no PCR for proteins, so a smaller piece of tissue simply gives less to measure. {{tag:general}} This one fact drives the whole chapter.

## Cutting out places: laser microdissection

[[laser capture microdissection|Laser microdissection]] is the removal of chosen parts of a tissue section under a microscope with the help of a laser. The method published in 1996 as laser capture microdissection lays a thin plastic film over the section; a laser pulse activates the film above the chosen cells, which then stick to it and are lifted away[@emmertbuck1996]. Another widely used design cuts around the shape with an ultraviolet laser and drops or catapults the piece into a well. {{tag:general}}

Either way, the user decides which places matter, based on how the section looks. The record of space is the outline and its position. Nothing between the outlines is measured. {{tag:general}} The same logic of chosen regions appears for RNA in [chapter 20](20-roi-methods.html).

{{include:25-ms-proteomics-flow}}

## Deep Visual Proteomics

**Deep Visual Proteomics** (DVP) joins four steps: high-resolution microscopy of the section; image analysis with artificial intelligence to find cells and sort them by appearance; automated laser microdissection of the chosen cells or nuclei; and very sensitive mass spectrometry[@mund2022]. Its authors wrote software that passes cell outlines from the scanning microscope to the dissection microscope[@mund2022].

Their demonstrations show two uses[@mund2022]:

- In cultured cells, nuclei were excised one by one and grouped by their appearance, and the groups had distinct protein profiles. The analysis of five such classes covered 3,653 protein groups.
- In an archived primary melanoma, protein changes were traced from normal pigment cells to fully invasive tumour, including lower interferon signalling and antigen presentation in the invasive part.

A [[protein group]] is the unit usually counted: when the peptides found cannot tell several related proteins apart, they are reported together. {{tag:general}}

Note what is combined here. "Single-cell" selection means cells are chosen one at a time. A measurement is often a **pool** of many such cut-outs of the same class, collected into one well to give enough material. The pool is spatially informed but is not one cell. {{tag:general}}

DVP was later applied to archived skin biopsies from patients with drug reactions, including toxic epidermal necrolysis, a severe reaction in which the outer skin detaches. The study reports around 5,000 proteins per cell type in keratinocytes and immune cells, and strong interferon signatures in the severe disease. The authors then tested JAK inhibitor drugs, which block that signalling route, in cell and mouse models[@nordmann2024].

## Small samples without losing them

When there are only a few cells, much of the protein can stick to tube walls and pipette tips. **nanoPOTS** (nanodroplet processing in one pot for trace samples) does the whole preparation in droplets of less than 200 nanolitres to reduce those surface losses. With sensitive LC-MS the authors identified about 1,500 to 3,000 proteins from about 10 to 140 cells, and quantified about 2,400 proteins from single thin sections of human pancreatic islets[@zhu2018]. They also report more than 3,000 proteins consistently from as few as 10 cells when using "match between runs"[@zhu2018], a computational step that carries an identification from one run to a matching signal in another where it was not fragmented.

Combined with automated dissection, the same preparation was used to cut a section into a regular grid of squares, called **voxels**, and map more than 2,000 proteins at 100 µm spacing across mouse uterus around the time of embryo implantation[@piehowski2020]. This gives a true map, in the sense that the places are not chosen by appearance.

Other work pushes input lower still:

- A workflow with miniaturised preparation, very low flow chromatography and an instrument with ion mobility separation quantified proteomes of single cells taken from suspension[@brunner2022].
- **scDVP** combined DVP with multiplexed mass spectrometry on mouse liver and reports a depth of 1,700 proteins from a slice of one hepatocyte. Liver cells change their protein content with distance from the central vein, and the study found half of the measured proteome differing in a spatial manner[@rosenberger2023]. The shapes came from 10 µm sections, so each held a third to a half of a hepatocyte[@rosenberger2023].
- A framework for archived (fixed) tissue reports up to 2,000 proteins from single hepatocyte outlines and nearly 5,000 from 50-cell regions in mouse liver, and profiled 146 small regions of human tonsil[@makhmut2023].

## Depth against resolution

**Depth** means how many proteins are quantified. **Resolution** is the size of the smallest place. They pull against each other because a smaller place holds less protein.

| Study | Material per measurement | Reported depth |
| --- | --- | --- |
| scDVP, mouse liver[@rosenberger2023] | A slice of one hepatocyte | 1,700 proteins |
| Low-input FFPE workflow, mouse liver[@makhmut2023] | One hepatocyte outline / 50 cells | Up to 2,000 / nearly 5,000 |
| nanoPOTS, cell populations[@zhu2018] | About 10 to 140 cells | About 1,500 to 3,000 |
| nanoPOTS voxel grid, mouse uterus[@piehowski2020] | 100 µm voxel | More than 2,000 |

Do not read this as a league table. The cell types, preservation, instruments, years and counting rules differ. Within one study, the FFPE liver comparison does show the expected direction: more cells, more proteins[@makhmut2023].

### Counting the budget

For scale, the scDVP study estimates roughly 250 picograms of protein in one hepatocyte slice[@rosenberger2023]. Suppose a cell cut-out of another type holds 200 pg. A 50-cell pool then holds about `50 × 200 pg = 10 ng`. {{tag:teach}}

Now suppose each sample takes 40 minutes of instrument time. 36 samples a day fit. A 5 mm by 5 mm area cut into 100 µm squares has `50 × 50 = 2,500` squares, which is about 69 days. Choosing 100 regions by appearance takes under three days. {{tag:teach}} This is why most designs select, and few map everything.

<details class="deeper"><summary>Go deeper: data acquisition and missing values</summary>

The instrument cannot fragment everything at once. In **data-dependent acquisition** it picks the strongest peptide signals at each moment, so weak ones are picked in some runs and not others. In **data-independent acquisition** it fragments wide mass windows in turn and software untangles the mixture, which usually gives fewer gaps. {{tag:general}}

**Multiplexing** by chemical labels lets several samples share a run; one label channel can be given a larger "carrier" or reference sample. It saves time but can compress differences between channels. {{tag:general}}

A missing value in low-input data often means "below detection", not "absent". Filling gaps with invented small numbers (imputation) changes variance and test results, so report how many values were filled. {{tag:general}}

</details>

## Choosing what to cut

The selection is part of the measurement. {{tag:general}}

- **By stain.** Antibody or dye staining marks a cell type, and those areas are cut.
- **By shape.** A classifier sorts cells by appearance, as in DVP. Its errors become mixtures in the sample.
- **By grid.** Unbiased in place, expensive in time.
- **Section depth.** A cut-out is a column through the section and may include parts of cells above or below.

Controls worth having: an empty piece of slide or membrane next to the tissue, to measure background; repeat pools from the same region, to measure technical spread; and several patients or animals, since repeats from one block are not independent (see [study design](12-study-design.html)). Common contaminants such as keratin from skin and hair need watching, except of course where keratin is the biology. {{tag:general}}

## Compared with other protein methods

| | LC-MS on cut-outs | Antibody imaging | Mass spectrometry imaging |
| --- | --- | --- | --- |
| Targets | Discovery, thousands | Chosen panel, tens {{tag:general}} | Discovery; mostly smaller molecules {{tag:general}} |
| Identification | Peptide fragments | Antibody specificity | Mass, formula-level for many {{tag:general}} |
| Spatial detail | Chosen outlines or coarse grid | Subcellular {{tag:general}} | Pixel grid |
| Sample kept | Cut-outs are consumed {{tag:general}} | Often largely kept {{tag:general}} | Surface sampled {{tag:general}} |

See [cyclic immunofluorescence](22-cyclic-if.html) and [IMC and MIBI](23-imc-mibi.html). A common design uses discovery proteomics to find candidates and antibody imaging to place them in many more cells. {{tag:general}} The openDVP pipeline will be walked through in [chapter 48](48-opendvp.html).

## Common confusions

- **"Single-cell selection means single-cell proteomes."** Often the cut-outs are pooled.
- **"Not detected means not expressed."** At low input many real proteins fall below detection.
- **"This is imaging."** Most of these studies measure selected places, and a picture of results fills in only those places.
- **"The protein count measures quality."** It depends on input, instrument time, database, filtering and counting rules.
- **"Transcript data would give the same answer."** RNA and protein levels do not match one to one. {{tag:general}}

## Check yourself

<details class="answer"><summary>Why is a small piece of tissue harder for proteins than for RNA or DNA?</summary>

Proteins cannot be amplified, so signal is limited to the molecules present and lost during handling.

</details>

<details class="answer"><summary>What are the four steps joined in Deep Visual Proteomics?</summary>

High-resolution imaging, AI-based image analysis, automated laser microdissection and ultra-sensitive mass spectrometry.

</details>

<details class="answer"><summary>What problem does nanoPOTS address?</summary>

Loss of tiny amounts of protein on surfaces during preparation, by working in nanolitre droplets.

</details>

<details class="answer"><summary>At 40 minutes per sample, how long do 90 samples take?</summary>

3,600 minutes, which is 2.5 days of continuous running, before blanks and quality checks.

</details>

<details class="answer"><summary>A study compares tumour and stroma outlines from one patient with ten cuts of each. What can it claim?</summary>

Differences within that patient's block. The ten cuts are not ten patients.

</details>

## What is not covered or not verified here

- The LC-MS/MS workflow, acquisition modes, labelling, contaminants and the ultraviolet cutting design are background knowledge not checked against a source.
- Brunner, Makhmut, Aebersold and Emmert-Buck were checked by abstract only.
- Proximity labelling, expansion-based spatial proteomics, top-down proteomics, modifications such as phosphorylation, and current instrument models are not covered.
- No head-to-head benchmark of low-input workflows on identical samples is cited.

## References

{{references}}
