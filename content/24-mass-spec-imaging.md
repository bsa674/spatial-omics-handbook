# Mass spectrometry imaging

<p class="lede">Many molecules that matter in tissue, such as lipids, sugars, amino acids and drugs, cannot be tagged with an antibody or a DNA probe. Mass spectrometry imaging weighs the molecules themselves, spot by spot, and draws a picture for each mass.</p>

<p class="meta">Chapter 24. Reading time about 13 minutes. Helpful first: [the molecules](04-molecules.html) and time-of-flight in [chapter 23](23-imc-mibi.html).</p>

## What you will be able to do

- Explain how an ion image is built from a grid of mass spectra.
- Compare MALDI, DESI and SIMS.
- Say what a matrix does and why its application matters.
- Explain what an annotation is and what its false discovery rate means.
- Explain why two different molecules can be indistinguishable.
- Describe how SpaceM links these measurements to single cells.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## The idea

A [[metabolite]] is a small molecule made or used by the chemistry of a cell. Lipids are the fatty molecules that, among other things, make up membranes. Neither is written directly in the genome, so sequencing cannot read them. {{tag:general}}

A **mass spectrometer** turns molecules into **ions**, charged particles, and records how many arrive at each mass-to-charge ratio, `m/z`. The result is a **mass spectrum**: a list of peaks, each with a position (`m/z`) and a height (intensity). {{tag:general}}

[[mass spectrometry imaging|Mass spectrometry imaging]] (MSI) records one spectrum at each point of a grid across a tissue section. Choose one `m/z` value, colour every pixel by the height of that peak, and you have an [[ion image]]. One run gives thousands of such images. No label is needed and no target has to be chosen in advance, although only molecules that become ions and rise above noise are seen. {{tag:general}}

{{include:24-mass-spec-imaging-cube}}

{{include:24-mass-spec-imaging-scene}}

## Three ways to get ions off a surface

### MALDI

In **matrix-assisted laser desorption/ionisation**, the section is coated with a thin layer of a light-absorbing chemical, the [[matrix]]. A laser pulse heats the matrix, which lifts molecules off the surface and helps them gain or lose a charge. An early imaging paper coated tissue sections with matrix and collected an ordered array of spectra, producing ion images of peptides and proteins[@caprioli1997].

### DESI

In **desorption electrospray ionisation**, a fine spray of charged solvent droplets is aimed at the surface, and the impact produces gaseous ions of the material there. It works on conducting and insulating surfaces in open air, and changing the sprayed solution can favour particular compounds[@takats2004]. No matrix and no vacuum around the sample are needed. The sprayed spot is usually much wider than a laser spot, so the pictures are usually coarser. {{tag:general}}

### SIMS

**Secondary ion mass spectrometry**, met in [chapter 23](23-imc-mibi.html), strikes the surface with an ion beam. It can reach very fine spots, below a micrometre, but the impact tends to break larger molecules into fragments. {{tag:general}} In MIBI the thing measured is a metal tag; here it is whatever the tissue itself releases.

| | MALDI | DESI | SIMS |
| --- | --- | --- | --- |
| Energy source | Laser | Charged solvent spray | Ion beam |
| Added chemical | Matrix | Solvent | None required {{tag:general}} |
| Environment | Vacuum or near-ambient {{tag:general}} | Open air[@takats2004] | Vacuum {{tag:general}} |
| Typical strength {{tag:general}} | Broad range: lipids, metabolites, peptides | Gentle, little preparation | Finest detail, elements and small fragments |
| Typical weakness {{tag:general}} | Matrix peaks and uneven coating | Coarser pixels | Fragmentation |

## The matrix

The matrix is a choice that shapes what you see. Different matrix chemicals favour different molecule classes, and each is used in **positive mode** (collecting positive ions) or **negative mode**. {{tag:general}} It can be applied by spraying a solution or by **sublimation**, in which solid matrix is vapourised and condenses on the cold section. Spraying wets the tissue and can extract more molecules but can also move them; dry application moves less but may extract less. {{tag:general}} Crystal size can limit resolution, and the matrix itself produces peaks, mostly at low mass. {{tag:general}}

Molecules also compete for charge. A compound that is abundant and easy to ionise can hide another in the same spot, an effect called [[ion suppression]]. {{tag:general}} So a dim region in an ion image may mean less of the molecule, or the same amount in a region that suppresses it. Intensities are not concentrations without calibration.

## Pixel size against signal

A smaller pixel contains less material. Halving the pixel width divides its area, and the number of molecules available, by four; it also needs four times as many pixels to cover the same area. {{tag:teach}}

At 50 µm pixels, a 10 mm by 10 mm section has `200 × 200 = 40,000` pixels. At 10 µm it has one million. At 10 pixels per second these take about 67 minutes and 28 hours. {{tag:teach}}

Sensitivity is therefore the usual limit. **MALDI-2** fires a second laser into the lifted plume to ionise more molecules. Its developers report up to two orders of magnitude more ions for a range of lipids, vitamins and sugars, with a 5 µm laser spot[@soltwisch2015]. A later version that shines the laser through the sample from behind reached a pixel size of 600 nm on mouse brain tissue[@niehaus2019]. These are results for particular compound classes and set-ups.

## From peak to name

A peak is a number, not a name. A **high-resolution** instrument measures `m/z` finely enough to narrow down the [[sum formula]], the count of each element, such as C6H12O6. {{tag:general}} A molecule can appear with different charge carriers attached, called **adducts** (for example a proton or a sodium ion), and with a pattern of smaller peaks from naturally heavier isotopes. {{tag:general}}

Assigning a formula to an image is called **annotation**. The METASPACE platform is built on a method that scores how well a candidate formula matches the data and estimates the [[false discovery rate]] (FDR), the expected share of wrong entries among those accepted[@palmer2017]. The score combines spatial and spectral evidence: do the isotope peaks have the expected sizes, and do their images look alike? {{tag:general}}

The FDR comes from a **target-decoy** strategy[@palmer2017]. The software also searches for decoys, formulas combined with chemically implausible adducts, which should not match anything real. How often decoys score highly shows how often chance matches occur. {{tag:general}}

A small example. At some score threshold, suppose 200 real candidates and 20 decoys pass, with equal numbers of targets and decoys searched. The estimated FDR is `20 / 200 = 10%`: about 20 of the 200 are expected to be false. It does not say which ones. {{tag:teach}}

<details class="deeper"><summary>Go deeper: what the FDR does not cover</summary>

The estimate in the METASPACE method is at the level of the molecular sum formula[@palmer2017]. It says nothing about which structure with that formula is present. It also depends on the database searched: a molecule missing from the database cannot be annotated, and a larger, less relevant database adds more chances for accidental matches. {{tag:general}}

Reasonable follow-up for an important hit is to confirm it by another route: fragmenting the ion in the instrument (**tandem MS**, or MS/MS), comparing with a chemical standard, or running an extract of a neighbouring section through liquid chromatography and mass spectrometry. {{tag:general}}

</details>

## Isomers

**Isomers** are different molecules with the same formula, and so the same mass. Glucose and galactose are both C6H12O6. A review of the field states that imaging MS on its own generally cannot tell structural isomers apart, which is why "annotation" is a more honest word than "identification"[@alexandrov2020]. Related trouble comes from **isobars**, different formulas whose masses are too close for the instrument. {{tag:general}}

Two ways to add a second dimension of separation:

- **Ion mobility**: ions drift through a gas and separate by their size and shape before being weighed[@alexandrov2020].
- **A chemical reaction inside the instrument**: for lipids, reaction with ozone breaks double bonds. One study combined this with imaging and showed that lipid isomers differing in double-bond position, or in which position of the backbone holds each chain, had distinct distributions in tissue[@paine2018].

The practical point: an ion image may be the sum of several molecules with different locations[@paine2018].

## Single cells: SpaceM

MSI pixels do not follow cell borders. **SpaceM** combines MALDI imaging with light microscopy. It images the cells before and after the laser has run, finds the marks that the laser left in the matrix, and so works out which part of which cell each measurement came from. Ambiguous marks that sample several cells can be filtered out. The authors report more than 100 metabolites from more than 1,000 cells per hour. As a test, they grew human epithelial cells and mouse fibroblasts together and predicted the cell type from metabolites alone with 91.3% accuracy[@rappez2021].

That test used cultured cells of two quite different types. It does not tell us how well cells would be separated in a tissue section, where they are packed in three dimensions and a section cuts through them. {{tag:general}}

## Handling the sample

Metabolites change within seconds to minutes after blood supply stops, so tissue is usually frozen quickly. Standard formalin fixation and paraffin embedding removes many lipids and small molecules, although some methods work on such tissue for particular classes. Embedding compounds used for cryosectioning can contaminate spectra. {{tag:general}} See [tissue handling](11-tissue-handling.html).

## Analysing the data

The usual steps are these. {{tag:general}}

1. **Pick peaks** and align them across pixels.
2. **Normalise**, often by the total signal of each pixel, to even out differences in extraction. This can distort results where one very strong molecule dominates a region.
3. **Annotate** against a database with an FDR threshold.
4. **Segment** the image into regions with similar spectra, or register it to a stained section and use the pathologist's regions.
5. **Compare** groups of samples, treating each animal or patient as one replicate.

MSI data are large images with many channels, and a review discusses the computing this calls for, including machine learning[@alexandrov2020]. [Chapter 49](49-msiflow-metaspace.html) walks through pipeline code.

## Worked example: analysing a mass spectrometry image

{{example:msi}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-py python examples/06_msi_ion_images.py
conda run --no-capture-output -n spatial-py node build.mjs
```

Running the script replaces the results shown above with yours after the rebuild. The results as first published are saved in `examples/output_original/`. Some sentences in the results and elsewhere in the chapter quote the original numbers or settings and will not change by themselves.

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `TOL` (27) | 0.25 | wider or narrower m/z windows in the ion images |
| `prominence` factor (66) | 0.01 | more or fewer peaks picked |
| `60` peaks used for grouping (70) | 60 | whether weak peaks matter to the groups |
| group numbers (72) | 2, 3, 4 | finer division of the tissue |

- Edit `examples/06_msi_ion_images.py`.
- Keep 2 among the group numbers: line 79 uses it to find the control spot.

## Explore the data

{{include:24-mass-spec-imaging-map}}

## Common confusions

- **"MSI sees all metabolites."** It sees those that ionise in the chosen mode, from that preparation, above the noise.
- **"Brighter means more concentrated."** Ion suppression and uneven matrix also change brightness.
- **"An annotation with 10% FDR is an identification."** It is a formula-level candidate, and several isomers may share it.
- **"Smaller pixels are always better."** They cost signal and time.
- **"No label means no bias."** Matrix, polarity and instrument settings all select what appears.

## Check yourself

<details class="answer"><summary>What is plotted in an ion image?</summary>

The intensity of one chosen `m/z` value at each pixel position.

</details>

<details class="answer"><summary>Which of MALDI, DESI and SIMS uses a solvent spray in open air?</summary>

DESI.

</details>

<details class="answer"><summary>At a score threshold, 500 targets and 25 decoys pass, with equal numbers searched. What is the estimated FDR?</summary>

`25 / 500 = 5%`. About 25 of the 500 are expected to be wrong, but we do not know which.

</details>

<details class="answer"><summary>An ion matches C6H12O6. Can you call it glucose?</summary>

Not from mass alone. Other sugars share the formula. A further separation or reference standard is needed.

</details>

<details class="answer"><summary>Why does SpaceM need microscopy?</summary>

To know where the laser sampled relative to cell outlines, so that signals can be assigned to cells.

</details>

## What is not covered or not verified here

- Matrix chemistry and application, DESI and SIMS resolution, ion suppression, sample handling and the decoy construction are background knowledge not checked against a source.
- Several sources were checked by abstract only, as marked.
- The worked example uses a peptide data set, not metabolites, with no database annotation or FDR estimate. The map viewer above shows the same peptide data; no 3D viewer of real metabolite data has been built.
- Absolute quantification, imaging of N-glycans and digested peptides, drug imaging, three-dimensional MSI and current commercial instruments are not covered.
- No benchmark comparing annotation tools or ionisation methods on the same tissue is cited.

## References

{{references}}
