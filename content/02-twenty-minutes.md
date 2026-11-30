# Spatial omics in 20 minutes

<p class="lede">A tissue is an arrangement, not a soup. Spatial omics measures many molecules at once while keeping track of where each came from. This chapter gives the whole picture in one pass; the rest of the handbook fills it in.</p>

<p class="meta">Chapter 2. Reading time about 10 minutes, plus the 3D view. Helpful first: nothing.</p>

{{include:02-twenty-minutes-scene}}

## What you will be able to do

- Say what spatial omics measures and why position matters.
- Name the four ways methods keep track of position.
- Weigh the trade-offs between breadth, detail, area and sensitivity.
- Describe the data that comes out and the main steps that turn it into findings.
- Ask the right first questions of any spatial study.

**Evidence labels.** A numbered superscript points to the reference list, which says how each source was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## Why position matters

Cells with the same DNA behave differently, and part of what makes them behave as they do is where they are: which cells touch them, how far they are from a blood vessel, which layer of an organ they sit in. Pathologists have read arrangement from stained sections for well over a century, but an ordinary stain names very few molecules. {{tag:general}}

The main way to measure thousands of genes in individual cells, [[single-cell RNA sequencing]], first takes the tissue apart, and the arrangement is lost. Taking it apart can also change what is measured: in a study of mouse kidney, different dissociation and storage protocols favoured different cell types[@denisenko2020]. [Chapter 7](07-single-cell.html) explains this method.

**Spatial omics** keeps both: many molecules, and their places. "Omics" means measuring a whole class of molecules at once, or at least a large part of it. {{tag:general}}

A small illustration {{tag:teach}}. Two tumour samples each contain 20% immune cells. In one, the immune cells are mixed among the tumour cells. In the other, they form a ring outside it. Any method that grinds up or dissociates the tissue would report the same 20% for both. Only a measurement that keeps position can tell them apart.

## What can be measured

| Molecule | What it tells you | How it is usually recognised |
| --- | --- | --- |
| RNA | Which genes are being read | Matching DNA probes, or capture and sequencing |
| Protein | Which machinery is present | Antibodies, or mass of the protein's pieces |
| Chromatin | Which DNA is open or marked | Enzymes that tag DNA, then sequencing |
| DNA | Gains, losses and lineages of cells | Probes or sequencing |
| Metabolites and lipids | What chemistry is going on | Their own mass |

Each is a different question. An RNA map is not a protein map: transcript levels alone often fail to predict protein levels[@liu2016]. [Chapter 4](04-molecules.html) introduces the molecules.

## Four ways to keep track of position

{{include:02-twenty-minutes-routes}}

### 1. Image the molecules where they are

Labelled probes or antibodies bind their targets in the section, and a microscope records where the light comes from. A microscope can separate only a few colours at once, so methods repeat: label, image, remove the label, and again. [[MERFISH]] gives each gene a barcode read over many rounds, designed so that some reading errors can be detected and corrected[@chen2015]. For proteins, one approach tags antibodies with DNA and reveals them in cycles[@goltsev2018].

You get fine positions, often finer than a cell. In exchange you usually choose the targets beforehand, and imaging a large area takes time. {{tag:general}} See [chapter 14](14-merfish.html) for MERFISH and [chapter 5](05-microscopy.html) for the microscope itself.

### 2. Capture molecules onto a barcoded surface

A section is laid on a surface covered in DNA primers. Each location has its own [[spatial barcode]]. RNA from the tissue binds, the barcode becomes part of the copied molecule, and a sequencer later reads gene and place together. This was shown with an array of spots in 2016[@stahl2016]; [[Slide-seq]] used barcoded beads to reach a scale comparable to single cells[@rodriques2019slideseq].

No gene list is needed in advance. In exchange, a capture location need not match a cell, and only part of the RNA is captured. {{tag:general}} Related chemistry uses channels pressed against the section to write barcodes into it, for example to map open chromatin[@deng2022atac] or histone marks[@deng2022cuttag].

### 3. Cut out regions

[[Laser capture microdissection]] lifts chosen cells from a section under the microscope[@emmertbuck1996], and they are then analysed like any small sample. Position is known because you chose it. You learn only about the regions you picked. {{tag:general}}

### 4. Scan the surface

A laser or beam visits one point after another. In [[mass spectrometry imaging]], molecules released at each point are weighed, which maps many kinds of molecule without labels[@buchberger2018]. [[Imaging mass cytometry]] instead stains with metal-tagged antibodies and reads the metals after laser ablation[@giesen2014].

## The trade-offs

Four properties pull against one another. {{tag:general}}

| Property | The question |
| --- | --- |
| Breadth (plex) | How many different molecules can be measured? |
| Detail (resolution) | How small a distance can be separated? |
| Area | How much tissue can be covered? |
| Sensitivity | What share of the molecules present is detected? |

Gaining on one usually costs on another, in money, time or both. A figure quoted for one of them says nothing about the rest, and depends on the tissue and how it was preserved. [Chapter 10](10-metrics.html) defines these properly. {{tag:general}}

A useful habit is to start from the biological question {{tag:teach}}:

| Question | What it needs most | A reasonable family to consider |
| --- | --- | --- |
| Which genes mark an unknown region? | Breadth | Capture on a barcoded surface |
| Which of 300 known genes does each cell express? | Detail | Imaging in place |
| Where does a drug and its breakdown products go? | Label-free chemistry | Mass spectrometry imaging |
| What does this one rare structure contain? | Selected material | Cutting out regions |

These are starting points for discussion, not recommendations of products.

## What the data look like

Whatever the method, you usually end with three things. {{tag:general}}

1. A [[count matrix]] or intensity table: how much of each molecule at each location or in each cell.
2. Coordinates: where each location or cell is.
3. An image of the same or a neighbouring section.

Imaging methods first give a list of individual molecules with positions, which must then be assigned to cells. {{tag:general}}

| cell | x (µm) | y (µm) | gene A | gene B | gene C |
| --- | --- | --- | --- | --- | --- |
| 1 | 10 | 12 | 8 | 0 | 1 |
| 2 | 18 | 13 | 7 | 0 | 0 |
| 3 | 40 | 55 | 0 | 5 | 2 |

The numbers are invented {{tag:teach}}. Cells 1 and 2 look alike and sit side by side; cell 3 differs in both ways.

## From data to findings

The analysis usually runs in this order. {{tag:general}}

1. **Process raw data.** Turn images or sequencing reads into molecules and positions.
2. **Define the units.** Outline cells in images ([[segmentation]]), or take spots and bins as they are.
3. **Quality control.** Remove damaged areas, empty locations and obvious artefacts.
4. **Normalise.** Allow for differences in total counts.
5. **Group and name.** Cluster similar units and give them cell type or region names.
6. **Use the positions.** Find genes with spatial patterns, recurring neighbourhoods, and who sits next to whom.
7. **Compare samples.** Test differences between individuals, not between cells.

Step 7 deserves a warning now. A thousand cells from one patient are one patient. Methods that ignore variation between biological replicates can report many differences where none exist[@squair2021]. [Chapter 8](08-maths.html) shows why.

Each step involves choices that change the answer, which is why later chapters spend so long on them. {{tag:general}}

## How old is this field?

The names are recent; the ingredients are not. A review that catalogued the literature traced spatial gene expression work back to 1987[@moses2022]. In situ hybridization, microdissection and mass spectrometry imaging all predate the term "spatial omics". [Chapter 9](09-history.html) draws the family tree.

## Five questions to ask of any spatial study

1. **What was measured**, and was the list of targets chosen in advance?
2. **What is one data point**: a molecule, a cell, a spot, a pixel or a region?
3. **How much was missed?** Which cells, genes or areas are absent, and how would the authors know?
4. **How many independent samples** support the conclusion?
5. **Was anything checked another way**, for instance by staining?

## Common confusions

- **Spatial does not mean single-cell.** Many methods measure spots or pixels that hold parts of several cells.
- **Whole transcriptome does not mean every molecule.** It describes which genes could be detected.
- **A coloured map is not a photograph.** It is the result of processing and naming choices.
- **Neighbours are not proof of communication.** Being close makes an interaction possible, not certain.

## Check yourself

<details class="answer"><summary>1. Why can single-cell sequencing not answer where a cell type is?</summary>

The tissue is taken apart before measurement, so positions are lost. A cell barcode identifies a droplet, not a place.
</details>

<details class="answer"><summary>2. In which of the four routes is position read by a sequencer?</summary>

Capture by position: the spatial barcode is part of the sequenced molecule.
</details>

<details class="answer"><summary>3. A method reports 5,000 genes. Does that tell you its sensitivity?</summary>

No. Breadth is how many genes can be measured. Sensitivity is the share of molecules detected.
</details>

<details class="answer"><summary>4. A study compares 40,000 cells from one patient with 40,000 from one control. How strong is a claim about the disease?</summary>

Weak. There is one individual per group, whatever the number of cells.
</details>

## What is not covered or not verified here

- This is an overview. The general statements are developed, and where possible sourced, in later chapters.
- The sizes in the 3D view are rough orders of magnitude from general knowledge, and its shapes are not to scale.
- Cited papers were checked in this handbook's earlier chapters or reference ledger, mostly at abstract level; the reference list says how.
- No method or product is ranked or recommended.

## Where to go next

Read the foundations in order, from [cells and tissues](03-cells-tissues.html) to [history](09-history.html), if the words above were new. If you already know them, go to the method you care about, then come back to [the maths](08-maths.html) when an analysis step puzzles you.

## References

{{references}}
