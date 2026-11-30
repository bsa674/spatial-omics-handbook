# History and family tree

<p class="lede">The names of spatial methods pile up quickly and can look unrelated. Most of them are new combinations of a few older ideas: pairing strands, cutting out tissue, weighing molecules and tagging things with DNA. Seeing where each came from makes the field much easier to hold in your head.</p>

<p class="meta">Chapter 9. Reading time about 12 minutes. Helpful first: <a href="04-molecules.html">the molecules</a>, <a href="05-microscopy.html">microscopy</a>, <a href="06-sequencing.html">sequencing</a> and <a href="07-single-cell.html">single-cell omics</a>.</p>

## What you will be able to do

- Name the older techniques that spatial omics grew from.
- Place the main method families on a timeline.
- Sort a new method by what it measures and how it keeps position.
- Say what each branch trades away.
- Read claims of a "first" with care.

**Evidence labels.** A numbered superscript points to the reference list, which says how each source was checked. {{tag:general}} marks standard background not checked against a source here.

## The question behind it all

Biologists have long wanted two things at once: to know *which* molecules are present and *where* they are. For most of the last century, histology and staining gave place with very few molecules, while biochemistry gave many molecules from ground-up tissue with no place {{tag:general}}. Spatial omics is the attempt to have both. A review that catalogued the literature traced spatial gene expression work back to 1987[@moses2022]; the roots of the techniques are older still.

## The timeline

{{include:09-history-timeline}}

| Year | Step | Source and DOI |
| --- | --- | --- |
| 1969 | Hybridization inside cytological preparations | Gall and Pardue, `10.1073/pnas.63.2.378`[@gall1969] |
| 1996 | Laser capture microdissection | Emmert-Buck et al., `10.1126/science.274.5289.998`[@emmertbuck1996] |
| 1997 | MALDI imaging of biological samples | Caprioli et al., `10.1021/ac970888i`[@caprioli1997] |
| 1998 | Single RNA transcripts visualised | Femino et al., `10.1126/science.280.5363.585`[@femino1998] |
| 2013 | In situ sequencing | Ke et al., `10.1038/nmeth.2563`[@ke2013] |
| 2014 | Sequential hybridization | Lubeck et al., `10.1038/nmeth.2892`[@lubeck2014] |
| 2014 | Fluorescent in situ RNA sequencing (FISSEQ) | Lee et al., `10.1126/science.1250212`[@lee2014] |
| 2014 | Imaging mass cytometry | Giesen et al., `10.1038/nmeth.2869`[@giesen2014] |
| 2014 | Multiplexed ion beam imaging (MIBI) | Angelo et al., `10.1038/nm.3488`[@angelo2014] |
| 2015 | MERFISH | Chen et al., `10.1126/science.aaa6090`[@chen2015] |
| 2015 | Droplet single-cell RNA sequencing | Macosko et al., `10.1016/j.cell.2015.05.002`[@macosko2015] |
| 2016 | Spatial transcriptomics on barcoded arrays | Ståhl et al., `10.1126/science.aaf2403`[@stahl2016] |
| 2019 | Slide-seq | Rodriques et al., `10.1126/science.aaw1219`[@rodriques2019slideseq] |
| 2022 | Spatial-ATAC-seq | Deng et al., `10.1038/s41586-022-05094-1`[@deng2022atac] |

## Five roots

### Root 1: finding a sequence where it is

[[In situ hybridization]] uses the fact that complementary nucleic acid strands find each other. In 1969 Gall and Pardue treated cells fixed on a slide so their DNA came apart, added radioactive RNA, and detected where it had paired by [[autoradiography]]. Their test case was the many copies of ribosomal RNA genes in toad egg cells[@gall1969]. Note the direction: labelled RNA found DNA.

Fluorescent labels later replaced radioactivity {{tag:general}}. In 1998 Femino and colleagues used probes carrying several dyes each, calibrated the light from a single probe, and obtained spots consistent with single messenger RNA molecules[@femino1998]. A later design using many singly labelled probes made this routine (chapter 14 covers that line).

### Root 2: taking the piece you want

[[Laser capture microdissection]] (LCM) goes the other way: instead of measuring in place, it lifts chosen cells out and measures them in a tube. A film is laid over a section and a laser pulse makes it stick to the cells under the beam. The first report showed that DNA, RNA and enzyme activity could be recovered[@emmertbuck1996]. Position is kept because you chose and recorded it. The price is that you get only the regions you picked.

### Root 3: weighing molecules point by point

[[Mass spectrometry imaging]] records a spectrum of molecular masses at each point of a grid, then draws one picture per mass. In 1997 Caprioli and colleagues coated tissue with a light-absorbing matrix, fired a laser at it (the method called MALDI) and mapped peptides and proteins, including insulin in a rat pancreas islet[@caprioli1997]. No probe or antibody is needed, but a peak in the spectrum still has to be matched to a molecule {{tag:general}}.

### Root 4: antibodies

Antibodies that bind chosen proteins, joined to a visible label, are the base of immunostaining {{tag:general}}. The limit is the number of colours. Two 2014 methods replaced dyes with metal isotopes and read them by mass. [[Imaging mass cytometry]] ablates the tissue with a laser and reported 32 proteins and protein modifications at subcellular resolution[@giesen2014]. MIBI sputters the surface with an ion beam; it demonstrated ten labels on formalin-fixed breast tumour sections, with a stated capability of up to 100 targets[@angelo2014]. A capability is not the same as a demonstration. The other route, repeated rounds of fluorescence, is covered in chapter 22.

### Root 5: DNA sequencing and barcodes

Cheap massively parallel sequencing made it practical to read millions of tags at once {{tag:general}}. If a DNA tag records *which cell* a molecule came from, you get [[single-cell RNA sequencing]], as in Drop-seq[@macosko2015]. If the tag records *where* it was, a [[spatial barcode]], you get sequencing-based spatial methods.

## The growth of the branches

### Imaging RNA in place

Two ideas widened single-molecule imaging from a few genes to many. The first is to image in rounds: sequential hybridization gave each RNA a series of colours, one per round, shown at first for 12 genes in yeast cells[@lubeck2014], and MERFISH added error-correcting barcodes[@chen2015] (chapter 14).

The second is to read a sequence inside the tissue, called [[in situ sequencing]]. Ke and colleagues sequenced short targeted stretches of RNA in preserved cells and human breast cancer sections, including point mutations[@ke2013]. FISSEQ sequenced copies of RNA from thousands of genes (30-base reads from 8,102 genes) in cultured human fibroblasts, without choosing targets in advance[@lee2014]. Targeted methods give more signal per chosen gene; untargeted ones can find what you did not ask for {{tag:general}}.

### Capturing RNA on a surface

In 2016 Ståhl and colleagues placed tissue sections on an array of primers, each spot with its own positional barcode, and sequenced the captured RNA, in mouse brain and human breast cancer[@stahl2016]. Slide-seq transferred RNA onto a surface covered in barcoded beads whose positions had been determined, aiming at a scale comparable to single cells[@rodriques2019slideseq]. Here the tissue is destroyed, but the barcodes keep the map.

### Beyond RNA

Barcoding in place also reaches other layers. Spatial-ATAC-seq uses a transposase to mark open DNA in the section and microfluidic channels to add position barcodes. It mapped [[chromatin accessibility]] in mouse embryos, mouse and human brain, and human tonsil[@deng2022atac].

## The family tree

{{include:09-history-tree}}

The boxes for DNA, histone marks, spray-based imaging, microdissection proteomics and multi-omics are drawn from general knowledge {{tag:general}}; chapters 24 to 28 treat them with sources.

A second way to sort methods cuts across the molecule layers: **how is position kept?** {{tag:general}}

| How position is kept | Examples | Main strength | Main price |
| --- | --- | --- | --- |
| Look at molecules where they are | smFISH, MERFISH, in situ sequencing, antibody imaging | Fine detail | Targets mostly chosen in advance; imaging time |
| Tag molecules with a positional barcode, then sequence | Spot arrays, bead arrays, spatial-ATAC | Can cover the whole transcriptome | Pixels may not match cells; molecules can drift |
| Cut out regions and measure them separately | Laser capture microdissection | Works with many downstream assays | Only chosen regions; few samples per run |
| Scan the surface with a laser, ion beam or spray | MALDI imaging, IMC, MIBI | No need for sequencing | Identification or antibody panel limits what you learn |

To place a new method, ask three questions: which molecule, how is position kept, and are the targets chosen in advance? The answers predict much of its behaviour. {{tag:general}}

<details class="deeper"><summary>Go deeper: why "first" is a slippery word</summary>

Dates in a timeline mark particular published papers, not the birth of an idea. Methods usually have earlier relatives: probe designs, chemistries and instruments developed for other purposes. Several groups often work on the same goal at once: two of the 2014 entries in the table both attach metals to antibodies. Publication dates can also differ between online and print. When you write "the first", state exactly what was first (for example, the first demonstration at a given scale) and cite the paper that says so. Where you cannot, write "an early method". {{tag:general}}
</details>

## What history teaches about choosing

- **New does not replace old.** Hybridization, microdissection and mass spectrometry are all still in use {{tag:general}}.
- **Each branch keeps its parent's limits.** Imaging methods inherit optical crowding; capture methods inherit sequencing cost and molecular diffusion; antibody methods depend on antibody quality {{tag:general}}.
- **Branches combine.** Single-cell data are often used to interpret spatial data (chapter 7), and several readouts can be layered on one section (chapter 28).
- **Headline numbers are dated.** A plex or resolution figure describes one paper at one time. Chapter 10 explains how to compare them.

## Common confusions

- **In situ hybridization is not in situ sequencing.** The first tests for a sequence you already chose by pairing a probe; the second reads bases or a barcode.
- **"Spatial transcriptomics" has two meanings.** It names the whole field and also the 2016 array method.
- **Sequencing-based does not mean sequencing in place.** Capture methods sequence in a machine, after the molecules have left the tissue.
- **A timeline is not a ranking.** Later methods are not better at everything.

## Check yourself

<details class="answer"><summary>1. What did Gall and Pardue label, and what did it find?</summary>

They labelled RNA with tritium and used it to find the matching genes in the DNA of cells on a slide.
</details>

<details class="answer"><summary>2. How does laser capture microdissection keep spatial information?</summary>

You choose the cells under the microscope, so you know where each sample came from. Unchosen areas are not measured.
</details>

<details class="answer"><summary>3. What changes between single-cell and spatial barcoding?</summary>

The meaning of the DNA tag: which droplet (cell) in the first case, which position in the second.
</details>

<details class="answer"><summary>4. Why do mass-based antibody methods allow more targets than ordinary fluorescence?</summary>

Metal isotopes can be told apart by mass, with far less overlap than dye colours.
</details>

<details class="answer"><summary>5. A new method reads proteins by tagging antibodies with DNA that is captured on a barcoded surface. Where does it go on the tree?</summary>

Protein layer, position kept by positional barcodes, targets chosen in advance through the antibody panel.
</details>

## What is not covered or not verified here

- The timeline is a selection. Many important methods and precursors are missing, including cyclic fluorescence methods, which chapter 22 covers.
- Sources were checked at abstract level for this chapter, except where the reference list says otherwise. The sequential hybridization paper has no abstract, so its full text was checked.
- No claim is made that any listed paper was the very first of its kind.
- The history of immunostaining, of fluorescent labels and of sequencing machines is general background.

## References

{{references}}
