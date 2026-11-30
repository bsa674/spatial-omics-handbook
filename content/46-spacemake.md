# spacemake: from reads to a spatial count matrix

<p class="lede">Sequencing-based methods produce reads, each carrying a barcode that stands for a place. A pipeline must read the barcode, map the rest to a genome and count. spacemake does this for several technologies with one configuration system.</p>

<p class="meta">Chapter 46. Reading time about 6 minutes. Helpful first: [sequencing and barcodes](06-sequencing.html), [spot and bead arrays](18-spot-arrays.html) and [high-resolution arrays](19-high-resolution.html).</p>

## What you will be able to do

- Follow a read from FASTQ file to a place in a count matrix.
- Say what a barcode flavour, a run mode and a puck mean in spacemake.
- Set up a project, a species and a sample.
- Know the hardware limits before you start.
- Compare it with the Nextflow route for Visium.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. **Nothing in this chapter was installed or run.**

## The problem

Processing software was often tied to one technology. spacemake, built with Snakemake and Python, aims to handle Visium, Slide-seq, Seq-scope and other sequencing methods, and to run several samples at once even when they come from different methods[@sztanka2022].

| | |
| --- | --- |
| Goes in | Paired [[FASTQ]] files, a genome and gene annotation, the barcode positions, optionally an image[@sztanka2022;@spacemakedoc] |
| Comes out | A count matrix per spatial unit, clustering and a web report[@sztanka2022] |
| Not included | Segmentation of cells from your images in the basic route, and study-level comparisons {{tag:general}} |

{{include:46-spacemake-flow}}

## Step by step

| Step | What happens[@sztanka2022] |
| --- | --- |
| Extract | The spatial barcode and the [[UMI]] are cut from one read, according to the declared layout, and attached to the other read |
| Trim and map | Dropseq-tools removes adapters and tails; STAR maps to the genome |
| Assign genes | Each mapped read is labelled with the gene it falls in; a read matching several genes is discarded |
| Count | Unique molecules per gene per barcode |
| Pool (optional) | Neighbouring barcodes can be summed into a mesh of hexagons or circles |
| Analyse | Filtering and clustering with Scanpy; reports made with R Markdown |

Extra modules cover joining histology images, merging replicates, long reads for troubleshooting, mapping a single-cell reference with novoSpaRc, and **saturation analysis**[@sztanka2022]. In the last, the reads are subsampled in steps to see whether more sequencing would still add molecules[@sztanka2022].

## Run it yourself

This pipeline needs Linux and a large machine. A figure of at least 128 GB of memory appeared in search-result text for a related tutorial, but it was **not confirmed** on the page itself; treat memory as the first thing to check. Setup is on [Set up and download](00-setup.html). The commands follow the documentation[@spacemakedoc] and **have not been tried**.

The documented route that needs the least installing uses a ready-made Apptainer image:

```bash
wget https://bimsbstatic.mdc-berlin.de/rajewsky/containers/spacemake/smmain.sif
alias spacemake="apptainer run -B /tmp --writable-tmpfs $PWD/smmain.sif"

mkdir my_project && cd my_project
spacemake init                       # with conda installs, add --dropseq-tools <folder>

spacemake config add_species --name mouse \
    --sequence genome.fa --annotation genes.gtf

spacemake projects add-sample \
    --project-id demo --sample-id s1 \
    --R1 s1_R1.fastq.gz --R2 s1_R2.fastq.gz \
    --species mouse --puck <puck name> \
    --run-mode <mode> --barcode-flavor <flavour>

spacemake run --cores 8 --keep-going
```

The words to understand:

| Word | Meaning |
| --- | --- |
| barcode flavour | Where in the reads the barcode and UMI sit |
| run mode | A named set of processing choices |
| puck | The surface layout: the size of its spots or beads and area |

List what ships with the software before inventing your own[@spacemakedoc]:

```bash
spacemake config list-barcode-flavors
spacemake config list-run-modes
spacemake run --cores 8 --dryrun       # show the commands without running them
```

Settings to play with: the mesh type and size, the filtering thresholds in a run mode, whether intronic and multi-mapping reads are counted, and `spacemake run downsample` for saturation[@sztanka2022;@spacemakedoc].

No small public example run was identified that fits an ordinary computer. The repository contains tiny data for its unit tests, run with `python spacemake/unittests.py`[@spacemakerepo]. For your own trial, start with a few million reads subsampled from a public dataset. {{tag:general}}

## A lighter route for Visium: nf-core/spatialvi

nf-core/spatialvi is a Nextflow pipeline for Visium data, starting either from reads, by running Space Ranger, or from Space Ranger's output[@spatialvi]. Its built-in test uses a small human reference and is capped at 4 processors, 12 GB and one hour[@spatialvitest].

```bash
nextflow run nf-core/spatialvi -r dev -profile test,docker --outdir results_test
```

Cautions[@spatialvi]:

- On 26 November 2026 the current pipeline had **no release**. The only release tag, 0.1.0 from 2023, is an earlier pipeline by other authors under the same name. The command above uses the development branch, which can change at any time.
- Space Ranger needs about 64 GB and 8 threads when run on real reads.
- To start from processed data, the samplesheet has two columns, `sample` and `spaceranger_dir`.

| | spacemake | nf-core/spatialvi |
| --- | --- | --- |
| Technologies | Several, configurable | Visium, including HD |
| Aligner | STAR with Dropseq-tools | Space Ranger |
| Engine | Snakemake | Nextflow |
| Release | 0.9.6, October 2026 | None yet |
| Licence | GPL-2.0 | MIT (Space Ranger has its own) |

No head-to-head comparison was found. {{tag:general}}

## Maintenance and limits

spacemake 0.9.6 is dated 30 October 2026[@spacemakerepo]. The documentation of its quick start describes version 0.9.1b, so options may have changed[@spacemakedoc]. It depends on Dropseq-tools, which is included in the container but must be downloaded separately for other installs[@spacemakedoc].

<details class="deeper"><summary>Go deeper: why the barcode list matters</summary>

A read's barcode is matched against the list of barcodes known to be on the surface, with their positions. Sequencing errors mean some barcodes match nothing or two things. How tolerant the matching is trades lost reads against reads placed in the wrong location. A wrong list, or a list for another array, gives an almost empty matrix, which is a useful first symptom. {{tag:general}}

</details>

## Common confusions

- **A read maps to a gene and a barcode maps to a place**; the two are looked up separately.
- **A mesh unit is not a cell.**
- **Saturation says whether more reads would help**, not whether the tissue was good.
- **A test profile that passes does not size your real run.**
- **Two Visium pipelines may give different counts** from the same reads.

## Check yourself

<details class="answer"><summary>The matrix is nearly empty but mapping looks fine. What do you check?</summary>

The barcode layout and the list of barcode positions: reads are probably not being assigned to places.

</details>

<details class="answer"><summary>Why discard reads that match several genes?</summary>

Their gene cannot be decided. The cost is that genes with close relatives are under-counted.

</details>

<details class="answer"><summary>The saturation curve is still rising steeply. Meaning?</summary>

The library holds more molecules than were read, so more sequencing would add counts.

</details>

<details class="answer"><summary>What does `--dryrun` give you?</summary>

The list of steps and commands that would run, a cheap check of the configuration.

</details>

## What is not covered or not verified here

- Nothing was installed or run. The container address was read from the documentation and not fetched.
- The 128 GB figure is unconfirmed. Memory use for human or mouse genomes was not measured.
- Space Ranger's documentation was not read; the maker's site refuses automated fetches.
- Other pipelines for Stereo-seq, Slide-seq and Open-ST exist and are listed in [chapter 52](52-pipelines-compared.html).

## References

{{references}}
