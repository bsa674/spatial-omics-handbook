# Sopa: from platform output to cells

<p class="lede">Commercial imaging instruments deliver images and, often, transcripts that are already decoded. What remains is to find cells, count what is in them and package the result, on files too large for ordinary tools. Sopa does this for many platforms.</p>

<p class="meta">Chapter 45. Reading time about 6 minutes. Helpful first: [commercial in situ platforms](17-commercial-imaging.html), [computing](29-computing.html) and [segmentation](31-segmentation.html).</p>

## What you will be able to do

- Say where Sopa starts and what it does not do.
- Explain why large images are processed in overlapping patches.
- Choose between the Python package and the Nextflow pipeline.
- Pick a technology profile and write a samplesheet.
- Run the built-in toy test.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. **Nothing in this chapter was installed or run.**

## The problem

Each platform writes its own files, and most existing methods were not designed for images holding millions of cells. Sopa converts each into a common [[SpatialData]] object[@marconato2025] and applies the same steps to all[@blampey2024].

| | |
| --- | --- |
| Goes in | A platform's output folder: Xenium, MERSCOPE, CosMx, Visium HD, PhenoCycler, MACSima, Molecular Cartography and others[@sopanf] |
| Comes out | A SpatialData `.zarr` folder, files for the Xenium Explorer viewer and an HTML report[@sopanf;@blampey2024] |
| Not included | Decoding raw imaging rounds. For Visium HD it runs Space Ranger first to process reads[@sopanf] |

{{include:45-sopa-flow}}

## Patches

Segmenting a whole slide at once needs more memory than most computers have. Sopa cuts images and transcripts into **overlapping** [[patch|patches]], segments each, then merges: two outlines that overlap strongly are treated as one cell, two that barely touch are kept apart[@blampey2024].

The overlap exists so that a cell cut by one patch edge is whole in a neighbour. {{tag:general}} The authors report that patching did not harm segmentation quality in their tests, and that depending on the task Sopa needed 10 to 100 times less memory and ran up to 100 times faster than standard approaches, with the largest image processed on a laptop with 16 GB[@blampey2024]. These are the authors' tests of the 2024 version.

## Step by step

| Step | Notes[@sopanf] |
| --- | --- |
| Process reads | Visium HD only, with Space Ranger |
| Find tissue | Optional |
| Segment cells | Cellpose, Baysor, Proseg, ComSeg, StarDist and others |
| Aggregate | Count transcripts in each cell, or average channel brightness |
| Annotate | Optional cell typing |
| Export | SpatialData, viewer files and report |

The choice of segmentation is the decision that most affects the counts. [Chapter 31](31-segmentation.html) shows how errors there move transcripts between cells. An independent benchmark of Xenium analysis compared segmentation among other steps[@marcosalas2025]; read it before choosing for Xenium. {{tag:general}}

## Two ways to use it

| | Python package | nf-core/sopa |
| --- | --- | --- |
| For | Trying steps one at a time | Running many samples the same way |
| Needs | Python 3.12 or later; installable on all operating systems[@sopalib] | Nextflow and Docker or Singularity; on Windows through WSL[@sopanf;@nextflowdoc] |
| Control | Full, in code | Parameters and profiles |

The older Snakemake version is deprecated in favour of the nf-core pipeline[@sopalib].

## Run it yourself

Environments are on [Set up and download](00-setup.html). Commands are from the documentation[@sopanf;@sopausage;@sopalib] and **have not been tried**.

First, the built-in test, which generates its own toy data and is limited to 4 processors, 15 GB and one hour[@sopanf]:

```bash
nextflow run nf-core/sopa -r 1.0.2 -profile test,docker --outdir results_test
```

Then your own data. Write `samplesheet.csv`:

```text
sample,data_path
SAMPLE1,/path/to/one/xenium_directory
```

```bash
nextflow run nf-core/sopa -r 1.0.2 -profile docker,xenium_proseg \
    --input samplesheet.csv --outdir results
```

Or in Python, in a new environment (this is the documented minimal example)[@sopalib]:

```python
import sopa

sdata = sopa.io.xenium("path/to/data")
sopa.make_image_patches(sdata)
sopa.segmentation.cellpose(sdata, "DAPI", diameter=30)
sopa.aggregate(sdata)
```

What the data folder must contain[@sopausage]:

| Platform | Needed |
| --- | --- |
| Xenium | `transcripts.parquet`, `experiment.xenium` and the focused morphology image or folder |
| MERSCOPE | `detected_transcripts.csv`, the `images` folder and the micron-to-pixel transform file |
| CosMx | Field-of-view positions, the morphology image folder and the transcript table |

Settings to play with[@sopausage;@sopatest]:

| Setting | Example | Effect |
| --- | --- | --- |
| profile | `xenium_proseg`, `xenium_cellpose`, `xenium_baysor`, `cosmx_cellpose`, `merscope_proseg` and more | Platform and segmentation method together |
| `--use_scanpy_preprocessing` | `true` | Adds clustering and a UMAP |
| `--min_transcripts` | `5` (in the test profile) | Cells with fewer are dropped |
| `diameter` (Python Cellpose) | `30` | Expected cell size in pixels |
| `-r` | `1.0.2` | Pins the pipeline version |
| `-params-file` | `params.yaml` | Keeps all settings in one file |

Run one sample with two profiles and compare cell numbers, transcripts per cell and the share of transcripts left outside cells. {{tag:general}}

For data to try it on, the documentation points to a public 10x Visium HD lung cancer sample; its size was not recorded[@sopausage].

## Maintenance and limits

On 26 November 2026 the Python package was at 2.3.1 (20 November 2026) and the nf-core pipeline at 1.0.2 (3 November 2026), with licences BSD-3-Clause and MIT[@sopanf;@sopalib]. The repository has moved to a new organisation since the paper, which still gives the old address[@blampey2024;@sopalib].

Fast change cuts both ways: bugs get fixed, and results can shift between versions. Pin the version. {{tag:general}}

<details class="deeper"><summary>Go deeper: counts that depend on the method</summary>

A transcript near a boundary can be given to either neighbour, or to none. Methods that use transcript positions to draw boundaries may produce cleaner profiles partly because they use the very molecules being counted. Comparing such counts with the same data's markers is therefore not an independent check. {{tag:general}}

</details>

## Common confusions

- **Sopa does not decode raw images** from these instruments.
- **A patch overlap is not a duplicate count**: overlapping outlines are merged.
- **Passing the toy test shows that installation works**, not that your data will fit in memory.
- **A laptop result for one task does not mean every method runs there.**
- **The package and the pipeline have separate version numbers.**

## Check yourself

<details class="answer"><summary>Why must the patch overlap be wider than a cell?</summary>

So every cell lies entirely inside at least one patch; otherwise some cells would only ever be seen cut.

</details>

<details class="answer"><summary>You have decoded Xenium output. Which earlier chapters' steps are already done?</summary>

Registration of rounds and decoding. Segmentation, counting and quality checks remain.

</details>

<details class="answer"><summary>Two profiles give different cell counts. Which is right?</summary>

Neither can be assumed. Check outlines against the stain and ask what each method uses as evidence.

</details>

<details class="answer"><summary>Why add `-r` to the command?</summary>

Without it you get whatever version is cached, and a rerun later may not match.

</details>

## What is not covered or not verified here

- Nothing was installed or run, including the toy test.
- The memory and speed figures are the authors' and were not reproduced. The paper was searched for them, not read from start to finish.
- Several segmentation tools named were not examined, and their own licences differ.
- Space Ranger, needed for Visium HD, has its own requirements ([chapter 46](46-spacemake.html)).

## References

{{references}}
