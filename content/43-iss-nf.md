# iss-nf: in situ sequencing from images to transcripts

<p class="lede">In situ sequencing produces large stacks of images, one per colour and round. iss-nf chains the steps that turn them into a table of named, placed molecules. This chapter follows it step by step, as a first case study of what a pipeline is.</p>

<p class="meta">Chapter 43. Reading time about 9 minutes. Helpful first: [in situ sequencing](15-in-situ-sequencing.html) and [registration and decoding](30-decoding.html).</p>

## What you will be able to do

- Name the steps of an image decoding pipeline and what each hands to the next.
- Say how empty barcodes are used to set a threshold and to estimate errors.
- Prepare the inputs that iss-nf expects.
- Find, in a pipeline's own files, the settings that matter before you run it.
- Weigh a preprint and the interests behind it.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:preprint}} marks work that has not been peer reviewed. {{tag:general}} marks standard background or advice not checked against a source here. **Nothing in this chapter was installed or run.**

## The problem

The authors wrote iss-nf after decoding their own lung cancer samples with the starfish library and a shift-only alignment: they retrieved few transcripts, fewer still where the tissue had deformed between rounds. They report this without showing the data[@vakili2025]. {{tag:preprint}}

A [[workflow manager]] runs a chain of programs, passes files between them and can run many pieces at once. iss-nf uses Nextflow[@ditommaso2017], with each program in its own [[container]][@issnfrepo].

| | |
| --- | --- |
| Goes in | Stitched TIFF images per round and channel, an anchor nuclear image and an anchor spot image, a [[codebook]] and a file describing the experiment[@vakili2025;@issnfrepo] |
| Comes out | A table of transcripts with positions and genes, a quality report, and a SpatialData object[@vakili2025] |
| Not included | Stitching; assigning transcripts to cells; naming cell types[@vakili2025] |

{{include:43-iss-nf-flow}}

## Step by step

All steps as described by the authors[@vakili2025] {{tag:preprint}} and in the code[@issnfrepo].

| Step | What happens |
| --- | --- |
| Register | Each round's nuclear image is aligned to the anchor nuclear image with ITK-Elastix, moving through shift, rotation, affine and bendable (B-spline) corrections |
| Normalise | Images are rescaled to between 0 and 1 using percentiles |
| Tile | The large images are cut into pieces so they can be processed in parallel |
| Set the threshold | Spots are detected on the brightest tiles at ten thresholds; the values that best balance decoded spots against errors are averaged |
| Find spots | Local spots are sharpened (Laplacian of Gaussian, with an optional top-hat filter) and picked out |
| Decode | PoSTcode, a probabilistic decoder[@gataric2021], or the simpler brightest-channel rule in starfish, which the authors do not recommend |
| Report | An HTML file with registration checks, tiling, decoding statistics and the estimated false discovery rate |

### The empty barcode trick

An [[empty barcode]] is a code listed in the codebook for which no probe was put in the tube. Any spot decoded as one must be an error. iss-nf asks for 10 to 20 per cent of the panel to be empty barcodes, each differing from every real code in at least two positions, and uses them twice: to choose the detection threshold and to report a [[false discovery rate]][@vakili2025].

This is the idea of the blank codes in [chapter 14](14-merfish.html). It measures errors of decoding. It cannot show whether a probe bound the wrong molecule. {{tag:general}}

## Test data and reported numbers

The public test set is half a mouse brain section, about 11 GB: 22 images of 510 MB each and two small text files, under CC BY 4.0[@issnfdata].

| Dataset | Size | Time on a computer cluster | Authors' result |
| --- | --- | --- | --- |
| Mouse brain | 11 GB | 12 minutes | 384,737 spots, 81.9% decoded, FDR 0.16%; 1.3% more decoded spots than the published analysis |
| Human breast cancer | 88 GB | about 2 hours | FDR 0.68%; comparable or more counts for most real probes, fewer for negative controls |
| Lung cancer, in house | about 70 GB typical | about 5 hours | Millions of spots per sample; FDR below 5% |

Numbers from the preprint[@vakili2025]. {{tag:preprint}} For one lung sample they report about three times as many spots as the standard starfish workflow. The preprint does not say how many processors or how much memory the timings used[@vakili2025].

**Interests.** The study was funded by GSK, and most authors are or were employed there, several holding shares[@vakili2025].

## Run it yourself

Pipeline setup (Linux or WSL, Java, Nextflow, containers) is on [Set up and download](00-setup.html). These commands come from the project's instructions[@issnfrepo] and **have not been tried**.

```bash
git clone https://github.com/BioImageTools/iss-nf.git
cd iss-nf
# download the test set from https://zenodo.org/records/14884160 into a folder, about 11 GB
# edit nextflow.config: set INPUTDIR (end the path with a slash)
nextflow run nf_workflow.nf -profile apptainer
```

Settings you can change, in the files of the repository[@issnfrepo]:

| Setting | Where | Value as shipped | Meaning |
| --- | --- | --- | --- |
| `INPUTDIR` | `nextflow.config` | placeholder | Folder holding your images and the two text files |
| `PoSTcode` | `nextflow.config` | `true` | `false` uses the starfish decoder |
| `filt_radius` | `nextflow.config` | `5` | Radius of the optional top-hat filter, in pixels |
| `rescale_factor` | `nextflow.config` | `5` | Used when learning the registration |
| `elastix_parameter_*` files | `parameter_files/` | as supplied | How hard and how flexibly rounds are aligned |
| `min_thr`, `max_thr`, `n_vals` | `nf_workflow.nf` | `0.002`, `0.009`, `10` | Thresholds that are tried |
| cluster resources | `conf/slurm.config` | up to 128 GB | Processors, memory and time per step |

### Before you run it on one computer

These points come from reading the files, not from running them[@issnfrepo]:

- **It is set up for a cluster.** `nextflow.config` always loads `conf/slurm.config`, which sends every step to the Slurm scheduler and asks for 16 to 128 GB of memory per step. On a single computer you would remove that last line or write your own resource file, and steps may still not fit.
- **Paths are joined as text**, so `INPUTDIR` needs its closing slash.
- **Names matter.** Images are `r<round>_<channel>.tiff`, with the anchor images named `anchor_nuclei` and `anchor_dots`.
- **Documents and code differ slightly.** The preprint describes thresholds from 0.001 and three tiles; the workflow file starts at 0.002 and asks for five tiles. The instructions name the metadata file in two ways; the configuration expects `experiment_metadata.json`.
- Recent Nextflow versions read scripts more strictly than older ones. If it stops with a syntax error, selecting the older parser (`NXF_SYNTAX_PARSER=v1`) is worth trying. {{tag:general}}

## A contrast: notebooks instead of a workflow

The ISS pipeline from the Nilsson laboratory covers a similar ground as Jupyter notebooks and installable packages, run step by step[@lee2024pipe]. Its published version includes probe design and segmentation and offers a small test dataset[@lee2024pipe]. The original code is now frozen, and an updated repository, ISS2025, uses a newer deconvolution tool and adds a mode for crowded samples; it says its manual is not yet fully updated, and probe design has been removed for rewriting[@iss2025].

| | iss-nf | ISS2025 notebooks |
| --- | --- | --- |
| How you run it | One command | Notebook by notebook |
| Probe design | No | Only in the frozen original |
| Stitching | Done beforehand | Included |
| Looking between steps | Reports at the end and after registration | At every step |
| Peer review of the description | None yet | Method paper in Development |

No comparison of the two on the same data was found, so neither is called better here. {{tag:general}}

## Maintenance and licence

MIT licence. No releases; the last change seen was 21 October 2025, and no journal version of the preprint was found on 26 November 2026[@issnfrepo;@vakili2025]. A pipeline with no release can only be cited by commit, so record which one you used. {{tag:general}}

<details class="deeper"><summary>Go deeper: what a Nextflow script says</summary>

A Nextflow pipeline is made of processes, each a command with declared inputs and outputs, joined by channels that carry files. If one tile fails, the others carry on, and a rerun can resume from finished work. The price is a layer between you and the programs: to understand a result you read the module that called the tool, as well as the tool. {{tag:general}}

</details>

## Common confusions

- **A pipeline is not a method.** It chains methods, each with its own assumptions.
- **A low false discovery rate from empty barcodes does not check probe specificity.**
- **Public test data show that it runs**, not that it suits your tissue.
- **A fast run on a cluster says little about a laptop.**
- **More decoded spots are not automatically more correct spots.**

## Check yourself

<details class="answer"><summary>Why must empty barcodes differ from real ones in at least two positions?</summary>

So that a single misread round does not turn a real molecule into an empty code and distort the error estimate.

</details>

<details class="answer"><summary>Why register with a bendable transform and not only a shift?</summary>

Tissue can stretch or fold between rounds. A shift cannot undo that, and barcodes read across misaligned images are wrong.

</details>

<details class="answer"><summary>The threshold is chosen to keep the empty-code rate low. What is the risk in then quoting that rate as accuracy?</summary>

The same quantity was used to tune the setting, so it is not an independent test.

</details>

<details class="answer"><summary>What would you record to repeat a run?</summary>

The commit, the container versions, the configuration and parameter files, the codebook and the input data.

</details>

## What is not covered or not verified here

- Nothing was installed or run. Whether the commands work as written, on Windows through WSL or anywhere else, is untested.
- The preprint's numbers are the authors' own and have not been peer reviewed or reproduced here.
- The container images the workflow pulls were not examined; several are tagged `latest`, so their contents can change.
- ISS2025 was read only through its README and installation page.

## References

{{references}}
