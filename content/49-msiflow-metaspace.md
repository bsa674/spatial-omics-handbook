# msiFlow and METASPACE: mass spectrometry images to molecules

<p class="lede">A mass spectrometry image is a spectrum at every pixel. Turning it into biology takes cleaning, alignment with microscopy, finding regions, and naming the peaks. msiFlow automates much of this; METASPACE is used here for the naming.</p>

<p class="meta">Chapter 49. Reading time about 6 minutes. Helpful first: [mass spectrometry imaging](24-mass-spec-imaging.html).</p>

## What you will be able to do

- Name msiFlow's seven workflows and how they connect.
- Say what annotation does and does not establish.
- Run the small demo and know which examples need a large machine.
- Submit data to METASPACE and read its false discovery rate.
- Separate a paper's version from a newer preprint's features.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:preprint}} marks work not yet peer reviewed. {{tag:general}} marks standard background or advice not checked against a source here. **Nothing in this chapter was installed or run.**

## The problem

The authors of msiFlow write that existing tools for MALDI imaging were incomplete, needed programming and had slow manual steps. They present open-source, vendor-neutral workflows from raw data import to figures, joined with immunofluorescence microscopy[@spangenberg2025].

| | |
| --- | --- |
| Goes in | Raw MALDI imaging files or imzML, immunofluorescence images, a configuration file[@spangenberg2025;@msiflowrepo] |
| Comes out | A peak list, aligned images, segmented regions and cell populations, statistics and molecular signatures[@spangenberg2025] |
| Not included in version 1 | Naming molecules; the authors searched LipidMaps by mass for tentative names[@spangenberg2025] |

{{include:49-msiflow-metaspace-flow}}

## The seven workflows

Each is a separate Snakemake workflow, run on its own or in sequence[@msiflowrepo]:

| Workflow | Does |
| --- | --- |
| `msi_preprocessing_flow` | Raw data to peak list |
| `msi_if_registration_flow` | Aligns the mass image with the microscope image |
| `msi_segmentation_flow` | Reduces dimensions and clusters pixels into regions |
| `if_segmentation_flow` | Picks out stained structures by thresholding |
| `region_group_analysis_flow` | Compares regions between two groups |
| `molecular_signatures_flow` | Finds which peaks mark a region or cell population |
| `molecular_heterogeneity_flow` | Looks for subgroups within a region |

Pre-processing includes smoothing, peak picking and alignment, removal of matrix and off-tissue pixels, filtering of peaks without spatial structure, normalisation, outlier removal and removal of isotope peaks[@spangenberg2025].

With these, the authors report spatially regulated ether-linked phospholipids containing arachidonic acid in leukocytes of infected mouse bladder[@spangenberg2025].

### Version 2

Release 2.0.0 (November 2026) adds mass recalibration, lipid annotation, batch correction and quality plots[@msiflowrepo]. These are described in a preprint posted on 13 November 2026[@spangenberg2026]. {{tag:preprint}} The Nature Communications paper describes the earlier version.

## Annotation with METASPACE

[[annotation|Annotation]] gives a peak a molecular formula. METASPACE is a web platform that does this with control of the false discovery rate: it compares real formulas with impossible decoy ones to estimate how many accepted annotations are wrong[@palmer2017]. A later machine-learning version, METASPACE-ML, reported higher precision and throughput than the earlier rules on 1,710 datasets from 47 laboratories[@wadie2024].

A formula is not a molecule. Isomers share a formula and a mass, so identity needs further evidence such as fragmentation ([chapter 24](24-mass-spec-imaging.html)). {{tag:general}}

## Run it yourself

The Docker version needs no package installation. On Windows, use Docker Desktop with WSL2 and run from WSL, with no spaces in paths[@msiflowrepo]. Setup is on [Set up and download](00-setup.html). Commands from the README[@msiflowrepo], **not tried**:

```bash
docker pull phispa1812/msiflow_cli:v2.0.0
git clone https://github.com/Immunodynamics-Engel-Lab/msiflow.git

# demo step 1: registration
docker run -v "$PWD/msiflow/demo/data/msi_if_registration:/home/user/msiflow/data" \
    -e WORKFLOW=msi_if_registration_flow -e CORES=4 phispa1812/msiflow_cli:v2.0.0
```

The demo has three steps: registration; segmentation of the stain (copy the registered image `UPEC_12.tif` into the `if_segmentation` folder first); and signatures (copy the segmented image into `Ly6G_signatures/bin_imgs`). Change the folder and `WORKFLOW` for each. The README gives about five minutes on a normal desktop[@msiflowrepo].

For a graphical version:

```bash
docker run -v <path-to-data>:/home/user/msiflow/data -p 8501:8501 phispa1812/msiflow_gui:v2.0.0
# then open localhost:8501 in a browser
```

**Memory.** Most example workflows need 8 GB, but the examples for pre-processing and segmentation need **at least 120 GB**[@msiflowrepo]. The full example data are about 200 GB; single parts range from 2 MB to tens of gigabytes[@msiflowdata].

Settings to play with, in each folder's `config.yaml`[@msiflowrepo]:

| Workflow | Setting (value shipped) | Effect |
| --- | --- | --- |
| stain segmentation (demo) | `threshold_algorithm: otsu` | How the cut-off is chosen |
| stain segmentation (demo) | `gauss_sigma: 1`, `min_size: 10` | Smoothing, and smallest object kept |
| MSI segmentation | `method: umap`, `n_components: 2` | Dimension reduction |
| MSI segmentation | `n_neighbors: 15`, `min_dist: 0.0` | Local against broad structure |
| MSI segmentation | `method: k-means`, `n_clusters: 3` | Clustering and number of regions |

Change one setting at a time and look at the region map each time. {{tag:general}}

**METASPACE.** In a browser, upload an imzML file with its companion `.ibd` file, describe the instrument, polarity and sample, choose a database, and wait for results; then filter by false discovery rate. {{tag:general}} The academic service takes public submissions; private use is a paid service according to its operators, which was not rechecked. Do not upload data you are not allowed to make public. {{tag:general}}

## Maintenance and limits

msiFlow: Apache-2.0, release 2.0.0 on 3 November 2026, tested on Ubuntu 20.04[@msiflowrepo]. METASPACE: Apache-2.0, release 2.5.0 on 24 November 2026[@metaspacerepo]. As a web service it can change under you, so record the date, database version and settings of each submission. {{tag:general}}

<details class="deeper"><summary>Go deeper: clustering pixels and then testing them</summary>

If regions are found from the spectra and then compared by their spectra, differences are guaranteed in part by construction. Comparisons between groups of animals should use one value per animal and region, not one per pixel, for the reasons in chapter 12. {{tag:general}}

</details>

## Common confusions

- **msiFlow and METASPACE are separate**: one processes, the other names.
- **An annotation at 10% false discovery rate still includes errors**, and applies to the set, not to one peak.
- **A UMAP region is not an anatomical region** until checked against histology.
- **Pixels are not replicates.**
- **A feature in release 2.0.0 is not covered by the 2025 paper.**

## Check yourself

<details class="answer"><summary>Why register to immunofluorescence at all?</summary>

The mass image does not say which cells are where. The stain does, so molecules can be assigned to populations.

</details>

<details class="answer"><summary>Two lipids have the same formula. What can annotation say?</summary>

The formula, with a false discovery estimate; not which of the two is present.

</details>

<details class="answer"><summary>You have 16 GB of memory. What can you try?</summary>

The demo and the smaller example parts, not the pre-processing or segmentation examples that need 120 GB.

</details>

<details class="answer"><summary>What would you note about a METASPACE result a year from now?</summary>

Submission date, database and version, mass tolerance and other settings, and the threshold used.

</details>

## What is not covered or not verified here

- Nothing was installed, run or uploaded.
- The 2.0.0 preprint was checked by title, authors and abstract only.
- The msiFlow paper was searched for particular points, not read from start to finish. Its accuracy comparisons are not reproduced.
- METASPACE's submission terms and limits were not read on its site.

## References

{{references}}
