# Atlases and datasets

<p class="lede">Much can be learned without running a new experiment. Public repositories and atlases hold spatial data from many tissues. Using them well means knowing what was measured, what was done to it, and what you are allowed to do.</p>

<p class="meta">Chapter 41. Reading time about 6 minutes. Helpful first: [computing and file formats](29-computing.html) and [study design](12-study-design.html).</p>

## What you will be able to do

- Tell a repository, a database, an atlas and a coordinate framework apart.
- Name places to look for spatial data.
- Check a dataset before building on it.
- Respect licences and the privacy of donors.
- Cite data so that others can find the same files.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here.

## Four kinds of resource

| Kind | What it is |
| --- | --- |
| Repository | Where authors deposit their files, usually as they supplied them |
| Database | A collection that someone has gathered, often reprocessed, with search and viewers |
| Atlas | A planned survey of an organ or organism, built to be a reference |
| Coordinate framework | A common 3D space into which data from many animals or sections can be placed |

These descriptions are general. {{tag:general}}

{{include:41-atlases-datasets-levels}}

## Repositories

- **GEO**, NCBI's repository for high-throughput gene expression data[@edgar2002].
- **BioStudies**, at EMBL-EBI, which gathers the data belonging to a study[@sarkans2018].
- **Image Data Resource**, which publishes and links imaging datasets[@williams2017idr].
- **METASPACE** is widely used for imaging mass spectrometry annotation {{tag:general}}; the method of controlling false discovery rates in metabolite annotation was published by its developers[@palmer2017].
- **Zenodo** and **Dryad** take files of any kind, and many spatial studies use them. {{tag:general}}
- Raw sequencing reads from human donors are often under **controlled access**, which needs an application. {{tag:general}}

## Atlases and programmes

| Resource | Aim or content |
| --- | --- |
| Human Cell Atlas | An international effort to define all human cell types by molecular profiles and relate them to location and shape[@regev2017] |
| HuBMAP | A US programme to map the human body at single-cell resolution[@hubmap2019] |
| Human Tumor Atlas Network | Atlases of tumour transitions in space and time[@rozenblatt2020] |
| Allen Brain Cell Atlas | A whole mouse brain atlas combining about 4.0 million quality-passing single cells with about 4.3 million cells measured by MERFISH, organised into 5,322 clusters[@yao2023] |
| A second mouse brain atlas | MERFISH registered to a common framework[@zhang2023] |
| Allen Common Coordinate Framework | A 3D reference mouse brain with labelled structures, built from 1,675 animals[@wang2020ccf] |
| MOSTA | Mouse organ development mapped with Stereo-seq[@chen2022mosta] |
| Human Protein Atlas | A tissue map of the human proteome using transcriptomics and antibody staining[@uhlen2015] |
| Kidney atlas | Single-cell and spatial profiles of healthy and injured human kidneys[@lake2023] |

## Spatial databases

- **SODB**, a web platform of spatial omics datasets with analysis modules[@yuan2023sodb].
- **STOmicsDB**, for sharing, analysing and viewing spatial transcriptomics data[@xu2024stomics].
- **spatialLIBD**, a package to explore Visium data, including the cortex study used in this book[@pardo2022].
- **Museum of Spatial Transcriptomics**, a curated review of the literature and methods back to 1987, useful for finding who measured what[@moses2022].

Databases change and move. Record the date, the version and the exact files. {{tag:general}}

## Before you use a dataset

The FAIR principles ask that data be findable, accessible, interoperable and reusable[@wilkinson2016]. For your own use, check {{tag:general}}:

1. **What was measured**: platform, panel or whole transcriptome, tissue, preservation.
2. **Who and how many**: donors or animals, sections per donor, conditions, and whether batch and condition are confounded.
3. **What was done to it**: raw or filtered, normalised or not, which genes removed.
4. **Where the labels came from**: independent experts, or the same measurements.
5. **Coordinates**: units, orientation, and whether they match the image.
6. **Permission**: the licence of the data, which can differ from that of the paper or the code.
7. **People**: human data come with consent terms. Do not attempt to identify donors.

## Datasets used in this book

| Data | Chapters | Source | Terms as recorded when downloaded |
| --- | --- | --- | --- |
| Human prefrontal cortex Visium with hand-drawn layers[@maynard2021] | 18, 29, 32, 34, 35, 36, 37, 38 | Study's public storage | No separate data licence found |
| Mouse brain MERFISH atlas | 14 | Allen Brain Cell Atlas | CC BY 4.0 |
| Colorectal cancer CODEX table | 22 | Mendeley Data | CC BY 4.0 |
| Mouse kidney peptide MALDI test set | 24 | Zenodo 1560646 | MIT |
| Spatial ATAC, mouse brain | 26 | GEO GSM6043256 | No explicit data licence |
| In situ sequencing test crop | 30, 31 | starfish test data | Not recorded |
| Annotated nuclei images | 31 | BioStudies S-BSST265 | CC0 |
| Mouse hypothalamus MERFISH[@moffitt2018] | 33, 36 | Copy distributed by Squidpy | Original deposited on Dryad; the copy's terms not checked |
| Human prefrontal cortex single nuclei[@nagy2020] | 34 | GEO GSE144136 | No data licence noted; not checked further |
| Ligand-receptor pair table | 37 | LIANA package | Not checked |

"No licence found" is not permission to redistribute. In this book these files stay on the reader's own computer. Anyone who plans to publish or share the figures made from them should ask the authors first. {{tag:general}}

## Citing data

Cite the paper **and** the dataset: its accession or DOI, the version and the date downloaded. If you used a copy that someone else processed, say so. {{tag:general}}

<details class="deeper"><summary>Go deeper: why atlases disagree</summary>

Two atlases of the same organ may use different donors, dissociation methods, platforms, gene panels and naming schemes. Differences in cell type names often reflect how finely each group chose to divide, not a disagreement about the cells. Mapping between them needs the underlying data, not just the names. {{tag:general}}

</details>

## Common confusions

- **Public does not mean free to redistribute.**
- **An open paper does not imply openly licensed data.**
- **An atlas is a reference, not the truth for your sample.**
- **A processed file is someone's analysis**, with choices you inherit.
- **Many cells from few donors are still few donors.**

## Check yourself

<details class="answer"><summary>You find cell type labels in a downloaded file. What do you ask first?</summary>

How they were made. Labels derived from the same expression data are not an independent check of a method run on that data.

</details>

<details class="answer"><summary>The paper is CC BY. May you reuse the data the same way?</summary>

Not necessarily. Check the terms where the data are deposited.

</details>

<details class="answer"><summary>Why record the download date as well as the accession?</summary>

Files can be updated or replaced under the same name or page.

</details>

<details class="answer"><summary>What does a coordinate framework add?</summary>

A shared space, so that data from different animals and sections can be compared by location.

</details>

## What is not covered or not verified here

- The kinds of resource, the checklist and the advice are standard knowledge not checked against a source.
- Resource papers were checked by abstract only, and their websites were not visited for this chapter, so current contents and addresses may differ.
- The terms in the table are those noted when each file was obtained, and were not rechecked. They are not legal advice.
- The list of resources is a selection, not a survey.

## References

{{references}}
