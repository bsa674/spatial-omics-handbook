# PIPEFISH: one pipeline for several FISH methods

<p class="lede">MERFISH, seqFISH and in situ sequencing differ in chemistry but share a computational shape: several rounds of images, a codebook, and spots to decode. PIPEFISH is a peer-reviewed attempt to handle all three with one set of steps.</p>

<p class="meta">Chapter 44. Reading time about 7 minutes. Helpful first: [MERFISH](14-merfish.html) and [registration and decoding](30-decoding.html).</p>

## What you will be able to do

- Say what the three methods share and where they differ for a decoder.
- Follow the stages of PIPEFISH and what can be switched off.
- Read a benchmark that uses indirect comparisons.
- Choose an example that fits your computer.
- Judge a pipeline that is no longer being changed.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. **Nothing in this chapter was installed or run.**

## The problem

Many laboratories write their own tools for these data, often poorly documented and hard to reuse. The authors extended the starfish library[@axelrod2021] and built a semi-automated pipeline on it, tested on one real dataset each of MERFISH, seqFISH and targeted in situ sequencing[@cisar2023pipe].

| | |
| --- | --- |
| Goes in | TIFF images with a consistent layout for every field of view, a codebook (CSV or starfish JSON) and a description of rounds and channels[@pipefishrepo] |
| Comes out | Decoded transcripts, cell masks, counts per cell and quality measures[@cisar2023pipe;@pipefishrepo] |
| Not included | Converting vendor image formats, which is done beforehand[@pipefishrepo] |

{{include:44-pipefish-flow}}

## Step by step

The pipeline is written in the Common Workflow Language (CWL) and runs each stage in a container[@pipefishrepo].

| Stage | What can be done there[@pipefishrepo] |
| --- | --- |
| Sort (optional) | Rearrange true rounds and channels into the "pseudo" rounds that a codebook expects |
| Convert | Write the images in starfish's SpaceTx format |
| Process | Clip extreme intensities, register on an extra view, subtract background, high- or low-pass filter, deconvolve, white top-hat, match histograms |
| Decode | Find spots and decode them, with a choice of decoders |
| Segment | Threshold and watershed, Cellpose, or masks made elsewhere; optionally Baysor, for 2D data only |
| Check | Rates of off-target codes and spot measures |

Whole stages can be skipped with `skip_formatting`, `skip_processing` and `skip_qc`[@pipefishrepo].

### Choosing a decoder

A decoder turns spot brightness into gene names. {{tag:general}} The choices include a simple lookup, the starfish methods that compare brightness patterns or take the brightest channel per round, PoSTcode[@gataric2021], and **CheckAll**[@pipefishrepo]. CheckAll considers more ways of joining spots across rounds, which the authors found gave more targets with fewer false positives than the starfish decoders they compared, at the cost of much longer run times and more memory[@cisar2023pipe].

## Reported results

| Check | Result[@cisar2023pipe] |
| --- | --- |
| MERFISH counts against bulk RNA sequencing | Pearson correlation 0.85 |
| seqFISH, compared with separate single-molecule FISH for 36 genes | Mean correlation 0.49, ranging from 0.12 to 0.85 |

The second comparison is indirect: the pipeline's counts were used to predict expression for genes outside the barcoded set, which was then compared with the single-molecule counts. The authors put the wide range down to differences in image quality and the sensitivity of single-molecule counting to its threshold[@cisar2023pipe].

Neither figure is an error rate for individual molecules. A correlation with bulk data can be high while many molecules are wrong. {{tag:general}}

## Run it yourself

Pipeline setup is on [Set up and download](00-setup.html). The project supports Linux; on Windows it needs WSL2 with extra Docker configuration, and more than 20 GB of disk[@pipefishrepo]. These commands come from its instructions and **have not been tried**.

```bash
git clone -b release https://github.com/hubmapconsortium/spatial-transcriptomics-pipeline.git
pip install cwltool
# download and unpack one example from https://zenodo.org/records/7909295
cd iss_mouse_brain
python prep_input.py            # writes pipeline.yml with your paths
cwltool ../spatial-transcriptomics-pipeline/pipeline.cwl pipeline.yml
```

The project says a successful run ends with `Final process status is success`, after many warnings that are expected[@pipefishrepo].

| Example | Download[@pipefishdata] | Memory needed[@pipefishrepo] |
| --- | --- | --- |
| In situ sequencing, mouse brain | 93 MB | 2.8 GB |
| MERFISH, human U2-OS cells | 366 MB | 6.9 GB |
| seqFISH, mouse embryo | 7.3 GB | 38.5 GB |

Start with the first, as the project recommends. The README links an older data record (7647746) with smaller files; the later record above has the same title and file names[@pipefishdata]. Which one the current release expects was not tested.

Settings to play with, placed in `pipeline.yml` or the metadata file[@pipefishrepo]:

| Setting | Default | Effect |
| --- | --- | --- |
| `clip_min`, `clip_max` | 0, 99.9 | Percentiles at which intensities are cut off |
| `register_aux_view` | none | Which extra view is used to align rounds; without it, no registration |
| `tophat_radius` | not run | Removes background larger than a spot |
| `min_sigma`, `max_sigma`, `threshold` | 0.5, 8, 0.1 | What counts as a spot |
| `decode_method` | none given | Which decoder |
| `search_radius` (CheckAll) | 3 | How far apart spots of one molecule may be |
| `error_rounds` (CheckAll) | 0 | How many rounds may be wrong and still be decoded |
| `selected_fovs` | all | Run only some fields of view, to save time and disk |
| `n_processes` | all processors | Parallel work; more can need more memory |

Try raising `threshold` and watch the number of decoded molecules and the share of off-target codes together. {{tag:general}}

## Limits and maintenance

The authors note that it uses a lot of disk and memory and does not process fields of view in parallel[@cisar2023pipe]. The latest release, 3.4, is dated 25 April 2024, the same day as the last change seen on 26 November 2026[@pipefishrepo]. The licence is GPL-3.0[@pipefishrepo].

**Dormant is not the same as broken**, but containers and file formats age, and questions may go unanswered. The starfish library underneath still has releases, 0.4.0 in January 2026[@starfishrepo]. {{tag:general}}

<details class="deeper"><summary>Go deeper: pixel-based and spot-based decoding</summary>

A spot-based decoder first finds spots in each image and then matches them across rounds. A pixel-based decoder treats each pixel's brightness across rounds as a pattern, matches it to the codebook and then groups neighbouring pixels. The first loses spots it cannot detect; the second is sensitive to alignment and to how channels are scaled. Chapter 30 shows both. {{tag:general}}

</details>

## Common confusions

- **One pipeline does not mean one set of settings.** Each method needs its own.
- **CWL and CheckAll are different things**: one describes the workflow, the other decodes.
- **Correlation with bulk data is not molecule accuracy.**
- **More decoded molecules may include more false ones.**
- **A peer-reviewed pipeline is not necessarily a maintained one.**

## Check yourself

<details class="answer"><summary>Your computer has 16 GB of memory. Which examples are within reach?</summary>

By the project's figures, the in situ sequencing (2.8 GB) and MERFISH (6.9 GB) examples, but not seqFISH (38.5 GB).

</details>

<details class="answer"><summary>What does allowing an error round change?</summary>

More molecules can be rescued, and the risk of assigning a wrong gene rises unless the codebook was designed with enough distance between codes.

</details>

<details class="answer"><summary>Why run only a few fields of view first?</summary>

To find wrong paths, channel orders and settings quickly and cheaply before processing everything.

</details>

<details class="answer"><summary>What would make the seqFISH comparison stronger?</summary>

A direct comparison for the same genes and cells, with the threshold for the reference fixed in advance.

</details>

## What is not covered or not verified here

- Nothing was installed or run. The commands, memory figures and defaults are as documented.
- The paper was searched for its comparisons and costs, not read from start to finish. Its decoder benchmark tables are not reproduced.
- Which data record the release expects, and whether its container images still download, were not tested.
- No comparison with other decoding pipelines on the same data was found.

## References

{{references}}
