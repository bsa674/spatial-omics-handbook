# Pipelines compared

<p class="lede">The nine case studies cover different data, so there is no winner to find. This chapter puts them side by side on what decides whether you can use one: where it starts, what it needs and whether it is still looked after.</p>

<p class="meta">Chapter 52. Reading time about 6 minutes. Helpful first: chapters [43](43-iss-nf.html) to [51](51-magpie.html).</p>

## What you will be able to do

- Find the pipeline that starts where your data are.
- Check hardware, operating system and licence before installing.
- Read maintenance status without over-reading it.
- Say why reported numbers cannot be compared across pipelines.
- Plan a fair comparison of your own.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. **None of these pipelines was installed or run for this book.** Facts in the tables are those given, with sources, in each chapter; dates are as seen on 26 November 2026.

## Start from your data

{{include:52-pipelines-compared-stages}}

## Side by side

| Pipeline | Data | Starts from | Ends with | Engine |
| --- | --- | --- | --- | --- |
| [iss-nf](43-iss-nf.html)[@vakili2025] {{tag:preprint}} | In situ sequencing | Stitched images | Transcript table | Nextflow |
| [PIPEFISH](44-pipefish.html)[@cisar2023pipe] | MERFISH, seqFISH, ISS | Images | Counts per cell | CWL |
| [Sopa](45-sopa.html)[@blampey2024] | Imaging platforms, Visium HD, protein imaging | Platform output | SpatialData and report | Python or Nextflow |
| [spacemake](46-spacemake.html)[@sztanka2022] | Sequencing-based | Reads | Matrix and report | Snakemake |
| [MCMICRO](47-mcmicro.html)[@schapiro2022mcmicro] | Multiplexed imaging | Raw tiles | Cell table | Nextflow |
| [openDVP](48-opendvp.html)[@nimo2026] | Laser capture proteomics | Images; later protein tables | Joined data | Python notebooks |
| [msiFlow](49-msiflow-metaspace.html)[@spangenberg2025] | MALDI imaging | Raw mass data | Regions and signatures | Snakemake |
| [ATAC protocol code](50-spatial-atac-code.html)[@farzad2024pipe] | Spatial ATAC, CUT&Tag | Reads | Fragments and scripts | Snakemake |
| [MAGPIE](51-magpie.html)[@williams2026] | Visium with mass imaging | Processed data | Shared coordinates | Snakemake |

## Can you run it?

"WSL" means Linux inside Windows. Memory figures come from documentation or configuration files, not from measurement.

| Pipeline | On Windows | Hardware stated | Smallest trial |
| --- | --- | --- | --- |
| iss-nf[@issnfrepo] | Not stated; expect WSL | Cluster settings ask up to 128 GB | About 11 GB of data |
| PIPEFISH[@pipefishrepo] | WSL2 | 2.8 to 38.5 GB by example | 93 MB example |
| Sopa[@sopalib;@sopanf] | Package installs; Nextflow needs WSL | Toy test capped at 15 GB | Generated toy data |
| spacemake[@spacemakedoc] | Not stated; Linux instructions | Large; figure not confirmed | Unit tests |
| MCMICRO[@mcmicrotut] | WSL or Galaxy | Not stated | 240 MB exemplar |
| openDVP[@opendvprepo] | Yes | Not stated | 133 MB demo |
| msiFlow[@msiflowrepo] | Docker with WSL2 | 8 GB for most examples, 120 GB for two | Demo, about 5 minutes |
| ATAC code[@atacrepo;@farzad2024pipe] | Linux tools | Settings assume 20 processors, 64 GB | None supplied |
| MAGPIE[@magpierepo] | Yes, tested on Windows 11 | Not stated | Tutorial, 5 to 10 minutes |

If you have a Windows laptop and want to try something first, MAGPIE and openDVP are the two documented to work there directly; Sopa's package also installs there. This is about installation, not quality. {{tag:general}}

## Is it looked after?

| Pipeline | Latest release | Last change seen | Licence |
| --- | --- | --- | --- |
| iss-nf[@issnfrepo] | None | Oct 2025 | MIT |
| PIPEFISH[@pipefishrepo] | 3.4, Apr 2024 | Apr 2024 | GPL-3.0 |
| Sopa package; nf-core/sopa[@sopalib;@sopanf] | 2.3.1; 1.0.2, Nov 2026 | Nov 2026 | BSD-3-Clause; MIT |
| spacemake[@spacemakerepo] | 0.9.6, Oct 2026 | Oct 2026 | GPL-2.0 |
| MCMICRO; nf-core/mcmicro[@mcmicrorepo;@nfmcmicro] | None; 2.0.0, Jul 2026 | Oct 2026 | MIT |
| openDVP[@opendvprepo] | 0.8.0, Sep 2026 | Oct 2026 | MIT |
| msiFlow[@msiflowrepo] | 2.0.0, Nov 2026 | Nov 2026 | Apache-2.0 |
| ATAC protocol code[@atacrepo] | 1.0.0, May 2022 | Mar 2023 | None found |
| MAGPIE[@magpierepo] | 1.0.0, Mar 2026 | Jan 2026 | None found |

A recent change may be trivial, and a quiet repository may be finished. Read the issue list and try the test before deciding. {{tag:general}}

## Others you may meet

Listed so that you know they exist; they were looked at only briefly or not at all, and none is endorsed. {{tag:general}}

| Area | Names |
| --- | --- |
| Imaging transcriptomics | starfish (a library)[@axelrod2021], the ISS2025 notebooks[@iss2025], MERlin, Polaris, EASI-FISH pipeline, nf-core/molkart |
| Commercial platforms | nf-core/spatialaxe, vendor software such as Xenium Ranger |
| Sequencing-based | nf-core/spatialvi[@spatialvi], Space Ranger, SAW for Stereo-seq, Open-ST |
| Protein imaging | steinbock[@windhager2023], SIMPLI, TRACERx-PHLEX, SPACEc |
| Mass spectrometry | Cardinal, Galaxy tools |

More are in the [software atlas](40-software-atlas.html). Check each licence: some are non-commercial or custom. {{tag:general}}

## Why there is no ranking

Each paper measured different things on different data: decoding error from empty codes[@vakili2025], correlation with bulk sequencing[@cisar2023pipe], memory and speed[@blampey2024], proteins detected[@nimo2026]. No study found for this book ran several of these whole pipelines on the same raw data. Authors' comparisons also tend to be made where their tool was developed. {{tag:general}}

## A fair comparison of your own

1. Fix the question and the measure **before** running anything.
2. Take one representative piece of your data, with some independent check: a stain, a second method, a known pattern.
3. Run each candidate with its documented defaults, then tune each with equal effort.
4. Record versions, settings, time, memory and failures.
5. Compare outputs with the independent check, not only with each other.
6. Repeat on a second sample before believing the order.

{{tag:general}}

<details class="deeper"><summary>Go deeper: what makes a pipeline reproducible</summary>

A pinned version of the pipeline, containers with fixed tags or digests, saved parameter files, recorded reference genome and databases, and the input checksums. Containers tagged only "latest" can change silently. Manual steps, such as landmarks or tissue selection, need their results saved, since they cannot be recomputed. {{tag:general}}

</details>

## Common confusions

- **A pipeline's name says little about where it starts.**
- **The same engine does not mean interchangeable pipelines.**
- **Agreement between two pipelines can reflect a shared component.**
- **A peer-reviewed paper describes the version of its date.**
- **Cheapest to install is not best for your question.**

## Check yourself

<details class="answer"><summary>You have Xenium output on a Windows laptop. Where do you start?</summary>

With Sopa: it starts from platform output and its package installs on Windows. Test on a small region first.

</details>

<details class="answer"><summary>Why can iss-nf's false discovery rate not be compared with PIPEFISH's correlation?</summary>

They measure different things, on different data.

</details>

<details class="answer"><summary>Which pipelines here need a person to act in the middle?</summary>

openDVP (choosing and cutting), the ATAC code (tissue pixels) and MAGPIE (landmarks).

</details>

<details class="answer"><summary>A repository has not changed for two years. Should you reject it?</summary>

Not automatically. Check that its test still runs, its dependencies are obtainable and its licence allows your use.

</details>

## What is not covered or not verified here

- No pipeline was installed or run, so every "can you run it" entry is from documentation or files.
- The search for pipelines was not systematic; others exist.
- The names under "Others" were not verified in this chapter beyond those with a citation.
- Dates and versions will be out of date soon.

## References

{{references}}
