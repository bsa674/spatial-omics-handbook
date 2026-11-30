# MAGPIE: putting genes and metabolites on one map

<p class="lede">Visium measures gene expression at spots; mass spectrometry imaging measures molecules at pixels. To compare them, the two must share coordinates and units. MAGPIE does that, for this particular pairing.</p>

<p class="meta">Chapter 51. Reading time about 6 minutes. Helpful first: [spot arrays](18-spot-arrays.html), [mass spectrometry imaging](24-mass-spec-imaging.html) and [multi-omics](28-multi-omics.html).</p>

## What you will be able to do

- Explain why two measurements of one tissue do not line up on their own.
- Place landmarks that give a trustworthy alignment.
- Choose between an affine and a bendable transform.
- Say how pixels are pooled into spots and what is lost.
- Arrange the inputs and run the pipeline.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. **Nothing in this chapter was installed or run.**

## The problem

Matched measurements can come from the same section or from neighbouring ones. Sections differ, and handling distorts them. MAGPIE co-registers spatial transcriptomics, mass spectrometry imaging and tissue images, and was demonstrated with Visium combined with MALDI and DESI imaging[@williams2026]. One way to obtain both from a single section is the protocol of Vicari and colleagues[@vicari2024].

| | |
| --- | --- |
| Goes in | Space Ranger output; an intensity table (pixels by peaks) and a table of pixel positions; optionally a stained image from the mass spectrometry section[@magpierepo] |
| Comes out | The mass spectrometry data in the Visium coordinate system, also written in Space Ranger's format and pooled per spot[@williams2026;@magpierepo] |
| Not included | Processing raw mass spectra, naming molecules, and the joint analysis itself {{tag:general}} |

{{include:51-magpie-flow}}

## Alignment

A [[landmark]] is a point you recognise in both images. MAGPIE includes a small web app (built with Shiny) for clicking matching points, and accepts landmarks made by other tools[@williams2026]. To find structure in the mass data it can show a summary colouring, such as the first principal component, or chosen peaks[@magpietut].

From the landmarks a transform is computed, either **affine** (shift, rotate, scale, shear) or **thin-plate spline**, which bends[@williams2026]. The authors' recommendations from their tests[@williams2026]:

- Obtain a stained image of the mass spectrometry section; it made landmark choice and alignment more robust.
- Use more landmarks rather than fewer.
- Where points are hard to place, an affine transform avoids exaggerated distortion; very dissimilar serial sections may need a bendable one.

## Pooling pixels into spots

By default MAGPIE enlarges each Visium spot so that no gaps remain, then pools the mass pixels falling inside, giving one measurement of each kind per spot[@williams2026]. The authors prefer this to inventing finer expression values by computation, while warning that the difference in scale can affect how strong co-location appears. They suggest the true spot size when the mass image is much finer than the spots, and pooling at pixel size when it is coarser[@williams2026].

With neighbouring sections, a spot and "its" pixels are different cells. Correlation then describes regions, not cells. {{tag:general}}

## Run it yourself

MAGPIE is a small Python and Snakemake tool, stated as tested on Windows 11 and macOS[@magpierepo]. Commands from its README[@magpierepo], **not tried**:

```powershell
git clone https://github.com/core-bioinformatics/magpie.git
cd magpie
conda env create -f magpie_environment.yml
conda activate magpie

# arrange input/<sample>/visium and input/<sample>/msi (see below), then:
shiny run magpie_shiny_app.py     # choose landmarks and download them
snakemake --cores 4
```

```text
input/<sample>/
  visium/   filtered_feature_bc_matrix.h5 and the spatial/ folder
  msi/      MSI_intensities.csv   pixels in rows, peaks in columns
            MSI_metadata.csv      same pixel order, with x and y
            MSI_HE.png            optional stained image
```

Follow the tutorial first. It uses one mouse brain sample from the same-section study and takes about 5 to 10 minutes[@magpierepo;@magpietut]. Where to download that sample was not confirmed here.

Settings are written inside the `Snakefile`[@magpiesnake]:

| Setting | Value shipped | Effect |
| --- | --- | --- |
| `no_HE_transform` | `affine` | Transform when there is no stain of the MS section |
| `MSI2HE_transform` | `affine` | Mass image to its own stain |
| `HE2HE_transform` | `TPS` | Stain to Visium stain |
| `radius_to_use` | `visium_expanded` | Size of the area pooled for each spot |
| `agg_fn` | `mean` | How pixels are combined |
| `only_within_tissue` | `False` | Keep only spots marked as tissue |

Experiments worth doing {{tag:general}}:

1. Place landmarks twice, a day apart. How much do spot values change?
2. Switch `affine` and `TPS` and look at `transformed.png` for distortion.
3. Change the pooling radius and see whether your favourite co-location survives.

`selected.txt` or `exclude.txt` in the input folder choose which samples run[@magpierepo].

## Maintenance and limits

Release 1.0.0 is dated 24 March 2026; the last change seen on 26 November 2026 was 8 January 2026[@magpierepo]. **No licence file** was detected by the hosting site, so ask the authors about reuse[@magpierepo]. The pipeline starts from already processed mass data, and its output quality rests on the manual points. {{tag:general}}

It is one tool for one pairing. Other combinations need other methods ([chapter 28](28-multi-omics.html)). {{tag:general}}

<details class="deeper"><summary>Go deeper: checking an alignment</summary>

Landmarks used to compute the transform will fit well by construction, especially with a bendable one. To test the alignment, keep a few points aside and measure how far they land from their partners, or compare an outline or structure that was not used. {{tag:general}}

</details>

## Common confusions

- **Same coordinates does not mean same cells.**
- **A bendable transform that fits every landmark can still be wrong between them.**
- **Pooling to spots discards the finer mass resolution.**
- **A correlation between a gene and a peak is not a pathway.**
- **An unnamed peak stays unnamed after alignment.**

## Check yourself

<details class="answer"><summary>Why must the two mass spectrometry tables list pixels in the same order?</summary>

Intensities and positions are matched by row; a different order would put values in the wrong places.

</details>

<details class="answer"><summary>When would you choose affine over a spline?</summary>

When there are few or uncertain landmarks, or the sections differ little, to avoid distortion from a misplaced point.

</details>

<details class="answer"><summary>The mass pixels are much smaller than a spot. What does the mean hide?</summary>

Variation within the spot, including a small region of high intensity.

</details>

<details class="answer"><summary>How would you test an alignment fairly?</summary>

With landmarks or structures that were not used to compute it.

</details>

## What is not covered or not verified here

- Nothing was installed or run. The environment file pins older versions that were not tested here.
- The paper was searched for its method and recommendations, not read from start to finish; its accuracy figures are not reproduced.
- The tutorial was read only in part, and the location of its sample data was not confirmed.
- The licence is unresolved.

## References

{{references}}
