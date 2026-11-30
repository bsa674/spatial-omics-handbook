# MCMICRO: multiplexed tissue images to a cell table

<p class="lede">Cyclic immunofluorescence and related methods produce very large images with many channels. MCMICRO turns raw tiles into a table with one row per cell and one column per protein, using interchangeable modules.</p>

<p class="meta">Chapter 47. Reading time about 6 minutes. Helpful first: [cyclic immunofluorescence](22-cyclic-if.html) and [segmentation](31-segmentation.html).</p>

## What you will be able to do

- Follow the steps from raw tiles to single-cell measurements.
- Say what "multiple choice" means for a pipeline.
- Run the small exemplar and find its outputs.
- Change modules and starting points.
- Choose between the original and the nf-core port.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. **Nothing in this chapter was installed or run.**

## The problem

Analysing large multichannel images reproducibly is a considerable computational challenge. MCMICRO was introduced as a modular, open-source pipeline covering the steps from whole-slide images to single-cell data[@schapiro2022mcmicro]. The authors applied it to images from several methods, including CODEX, multiplex immunofluorescence, cyclic immunofluorescence and multiplexed immunohistochemistry, and processed public imaging mass cytometry and ion beam data[@schapiro2022mcmicro].

| | |
| --- | --- |
| Goes in | A project folder with a marker list, raw image cycles and, optionally, lighting profiles[@mcmicrotut] |
| Comes out | A stitched image, cell and nucleus masks, a table of measurements per cell and records of what was run[@mcmicrotut] |
| Not included | Deciding what each cell type is, beyond optional clustering modules {{tag:general}} |

{{include:47-mcmicro-flow}}

## Step by step

| Step | Module[@schapiro2022mcmicro] | Does |
| --- | --- | --- |
| Correct lighting | BaSiC | Removes uneven illumination across each field |
| Stitch and register | ASHLAR | Joins tiles and aligns cycles into one image |
| Split a tissue microarray | Coreograph | Cuts out the individual cores, only for [[tissue microarray|tissue microarrays]] |
| Segment | UnMICST, Ilastik and others, then S3segmenter | Estimates where nuclei and edges are, then draws masks |
| Measure | MCQuant | Mean marker brightness and shape per cell |
| Cluster (optional) | SCIMAP, FastPG | Groups cells |

By default the run starts at registration, uses UnMICST and stops after measurement[@mcmicroparams].

**Multiple choice** means several tools can fill one slot and be compared on the same data, which the authors point out is helpful for tasks such as segmentation[@schapiro2022mcmicro].

## Run it yourself

MCMICRO needs Nextflow and Docker; Windows users need WSL or the Galaxy version[@mcmicrotut]. Setup is on [Set up and download](00-setup.html). Commands are from its tutorial and README[@mcmicrotut;@mcmicrorepo] and **have not been tried**.

```bash
nextflow run hello
docker run hello-world

export NXF_SYNTAX_PARSER=v1     # needed on Nextflow 25.10 and later
nextflow run labsyspharm/mcmicro/exemplar.nf --name exemplar-001 --path .
nextflow run labsyspharm/mcmicro --in ./exemplar-001
```

The first exemplar is about 240 MB to download; the tutorial gives 5 to 10 minutes on an average workstation. The second, a small tissue microarray of about 2.5 GB, takes 30 to 40 minutes[@mcmicrotut;@mcmicrodata].

Look in `registration/` for the stitched image, `segmentation/` for masks, `quantification/` for the cell table and `qc/` for the parameters and commands that ran[@mcmicrotut].

Settings can go in a `params.yml` file in the project folder[@mcmicroparams]:

```yaml
workflow:
  start-at: segmentation
  stop-at: quantification
  segmentation-channel: 1
  segmentation: [unmicst, cellpose]
```

| Setting[@mcmicroparams] | Default | Effect |
| --- | --- | --- |
| `start-at`, `stop-at` | registration, quantification | Run part of the pipeline; starting later needs the earlier outputs in place |
| `segmentation` | `unmicst` | Any of `unmicst`, `ilastik`, `mesmer`, `cypository`, `cellpose` |
| `segmentation-channel` | `1` | Which channels the segmenter sees, counted from 1 |
| `tma` | `false` | Treat the input as a tissue microarray |
| `background` | `false` | Subtract background before later steps |
| `viz` | `false` | Make a shareable viewer |

Try two segmenters on the same exemplar and compare the number of cells and the masks over the nuclear stain. {{tag:general}}

## Original or nf-core port

| | labsyspharm/mcmicro | nf-core/mcmicro |
| --- | --- | --- |
| Input | A project folder | A sample sheet of image cycles and a marker sheet[@nfmcmicro] |
| Steps listed | As above | Registration (ASHLAR), segmentation (Cellpose, Mesmer), measurement (MCQuant)[@nfmcmicro] |
| Built-in test | Exemplars | `-profile test`, capped at 4 processors and 15 GB[@nfmcmicrotest] |
| Seen on 26 November 2026 | Changed 17 October 2026, no releases | Release 2.0.0, July 2026 |

```bash
nextflow run nf-core/mcmicro -r 2.0.0 -profile test,docker --outdir results
```

The original still needs the legacy parser on new Nextflow versions[@mcmicrorepo], a sign of an older design. The port is where new work appears to be going, but it did not list every module of the original when checked. {{tag:general}}

For imaging mass cytometry specifically, steinbock is a separate toolkit described in a published protocol[@windhager2023].

## Maintenance and limits

MIT licence[@mcmicrorepo]. The paper gives no accuracy or run-time table for the pipeline as a whole in the parts searched[@schapiro2022mcmicro]. Quality depends on the module chosen, and on images that no pipeline can repair: lifted tissue, out-of-focus fields and bright autofluorescence. {{tag:general}}

<details class="deeper"><summary>Go deeper: stitching errors travel downstream</summary>

If cycles are misaligned by a few pixels, a cell's mask takes its marker values partly from its neighbour. The cell table then shows impossible combinations, such as markers of two unrelated cell types in one cell. Check the registration image before blaming the biology. {{tag:general}}

</details>

## Common confusions

- **A cell table is not a list of cell types.**
- **Mean brightness in a mask is not an absolute protein amount.**
- **More channels do not fix poor segmentation.**
- **The exemplar's run time does not scale simply to a whole slide.**
- **Two segmentation modules agreeing is not proof that both are right.**

## Check yourself

<details class="answer"><summary>You change only the segmenter. Which steps must be rerun?</summary>

Segmentation and everything after it. Start at segmentation, with the registered image in place.

</details>

<details class="answer"><summary>Why give a marker list?</summary>

So each channel of each cycle gets a protein name in the output table.

</details>

<details class="answer"><summary>What is in the `qc` folder that helps a later reader?</summary>

The parameters and the commands that were run, which is what is needed to repeat the analysis.

</details>

<details class="answer"><summary>A cell is positive for a T cell and an epithelial marker. First thought?</summary>

Spillover from a touching neighbour or misaligned cycles, before a new cell type.

</details>

## What is not covered or not verified here

- Nothing was installed or run, including the exemplars.
- The documentation site's pages were read through its tutorial and parameter pages only; module-level options were not reviewed.
- Whether the nf-core port reproduces the original's results was not checked.
- The paper was searched for particular points, not read from start to finish.

## References

{{references}}
