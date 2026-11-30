# openDVP: choosing cells in images, measuring their proteins

<p class="lede">Deep Visual Proteomics images a tissue, picks cells or regions, cuts them out with a laser and measures their proteins by mass spectrometry. Much of it happens at instruments. openDVP supplies the computing on either side.</p>

<p class="meta">Chapter 48. Reading time about 6 minutes. Helpful first: [proteomics by mass spectrometry](25-ms-proteomics.html) and [segmentation](31-segmentation.html).</p>

## What you will be able to do

- Separate the steps done by software from those done at instruments.
- Say what a contour for laser microdissection is.
- Explain the trade between spatial detail and number of proteins.
- Install openDVP and follow its tutorials with demo data.
- Say why a framework differs from a one-command pipeline.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. **Nothing in this chapter was installed or run.**

## The problem

Deep Visual Proteomics combines imaging, laser microdissection and sensitive mass spectrometry to profile chosen cell types in place[@mund2022]. The authors of openDVP write that wider use was held back by the lack of an open end-to-end workflow, and offer an experimental and computational framework built on open tools and common data formats[@nimo2026].

| | |
| --- | --- |
| Goes in | Multiplexed images, segmentation masks and measurements; later, a table of proteins per sample from a separate search program[@nimo2026;@opendvpdata] |
| Comes out | Chosen shapes exported for the laser microscope, then protein data joined to the images in [[AnnData]] and SpatialData[@nimo2026] |
| Not included | Staining, imaging, laser cutting, mass spectrometry and the search of its raw files {{tag:general}} |

{{include:48-opendvp-flow}}

## The two halves

**Before the instrument.** Images are processed and cells found, using tools such as MCMICRO, QuPath and napari; cells are typed or regions marked; the shapes to be cut are chosen and exported as [[contour|contours]] with reference points that the microscope uses to find them again[@nimo2026]. The framework offers a fast route needing no image analysis expertise and a second route using machine-learning methods[@nimo2026].

**After the instrument.** The mass spectrometry files are searched elsewhere; the demonstration data include a protein table produced by DIA-NN[@opendvpdata]. openDVP then analyses that table and links each measurement to where its material came from[@nimo2026].

## What was reported

Applied to three studies of archived tissue (placenta, early lung cancer and locally relapsed breast cancer)[@nimo2026]:

| Sample type | Reported[@nimo2026] |
| --- | --- |
| Placenta cell groups, about 150 cells or an equal amount of tissue per replicate | 3,994 proteins across groups |
| Tumour and stroma regions of 50 to 100 cells | 5,956 proteins in total |
| Single immune cells | Only 3 of the 50 single-cell samples passed a filter of more than 400 proteins |
| Single larger tumour cells | Up to 1,500 proteins per shape |

The lesson is the trade: pooling more material gives deeper measurement and blurs finer differences. The authors also describe profiling whole cellular neighbourhoods as a scalable middle path, with on average 26 per cent more protein identifications than the comparison approach[@nimo2026].

These figures depend on the tissue, cell size and mass spectrometer, and should not be carried to another set-up. {{tag:general}}

## Run it yourself

openDVP is a Python package for Linux, Windows and macOS, needing Python 3.12 or 3.13[@opendvprepo]. It therefore runs directly in PowerShell. Commands from its README[@opendvprepo], **not tried**:

```powershell
conda create --name opendvp python=3.12
conda activate opendvp
pip install opendvp
```

An optional viewer is added with `pip install "opendvp[napari]"`; it brings in a library under the GPL-3.0 licence, unlike the MIT licence of openDVP itself[@opendvprepo].

Then download the demonstration data, one file of about 133 MB under CC BY 4.0[@opendvpdata]:

```powershell
New-Item -ItemType Directory -Force data/opendvp | Out-Null
curl.exe -L -o data/opendvp/data.tar.gz "https://zenodo.org/records/15830141/files/data.tar.gz?download=1"
tar -xzf data/opendvp/data.tar.gz -C data/opendvp
```

Follow the three tutorials in the documentation in order: image analysis, analysis of the protein data, and joining the two[@opendvprepo;@opendvpdocs].

Things worth changing as you go, with what to watch {{tag:general}}:

| Change | Watch |
| --- | --- |
| The brightness cut-offs (gates) that call a cell positive | How many cells of each type, and where they lie |
| The number and size of shapes selected per group | Total area collected, which limits protein depth |
| The filter on how complete a protein must be across samples | How many proteins remain |
| How missing values are filled in | Whether differences between groups survive |

The tutorials' own parameter names are not listed here, because they were not read in detail.

You can finish the computing without any special instrument, but you cannot produce new protein data without a laser microdissection microscope and a mass spectrometer. {{tag:general}}

## Framework, not pipeline

There is no single command that takes images to protein maps. You write or adapt notebooks, and a person decides which cells to cut. {{tag:general}} That gives freedom and a duty to record choices: which gates, which shapes, which filters.

## Maintenance and limits

MIT licence, release 0.8.0 of 16 September 2026, last change seen on 31 October 2026[@opendvprepo]. The peer-reviewed paper appeared in 2026[@nimo2026]; the repository still asks to cite the earlier preprint[@opendvprepo].

<details class="deeper"><summary>Go deeper: where bias can enter</summary>

Shapes are chosen from images that were already analysed. If the choice favours bright, large or well separated cells, the proteome describes those, not the whole population. Cuts through a section also include slices of neighbouring cells above and below. Both are reasons to say exactly how shapes were selected. {{tag:general}}

</details>

## Common confusions

- **openDVP does not run the mass spectrometer or search its files.**
- **A sample named by cell type is material cut from many cells**, with some neighbours.
- **More proteins in a larger sample is not better science** if the groups are mixed.
- **A missing protein is not an absent protein.**
- **Installing the package does not reproduce the study**; the full study data were not examined.

## Check yourself

<details class="answer"><summary>Why does the method need reference points on the slide?</summary>

To convert positions in the image into positions on the laser microscope, so the right shapes are cut.

</details>

<details class="answer"><summary>You want rare immune cells. What is the difficulty?</summary>

Each is small and yields little protein, so many must be pooled, and position detail is lost in pooling.

</details>

<details class="answer"><summary>Which steps could you redo from the public demonstration data?</summary>

The image analysis, the protein table analysis and their joining, but not the cutting or measuring.

</details>

<details class="answer"><summary>What would you report about shape selection?</summary>

The rule used, the number and area of shapes per sample, any manual choices and what was excluded.

</details>

## What is not covered or not verified here

- Nothing was installed or run, and the demonstration data were not downloaded or opened.
- The paper was searched for the figures quoted, not read from start to finish. The wet-lab protocol is not described.
- The tutorials were not read step by step.
- Public availability of the full study data was not checked.

## References

{{references}}
