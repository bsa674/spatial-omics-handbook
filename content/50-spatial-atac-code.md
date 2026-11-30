# The spatial ATAC and CUT&Tag protocol code

<p class="lede">Not every method has a polished pipeline. For spatial ATAC and spatial CUT&Tag, the code to start from is the one released with the protocol: a few scripts and a Snakemake file. Reading it well is a useful skill.</p>

<p class="meta">Chapter 50. Reading time about 6 minutes. Helpful first: [spatial epigenomics](26-epigenomics.html).</p>

## What you will be able to do

- Follow reads from the sequencer to a fragments file with pixel barcodes.
- Say why the reads must be rearranged first.
- Edit the settings at the top of the Snakemake file.
- Judge library quality from the protocol's measures.
- Recognise the risks of unmaintained code without a licence.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. **Nothing in this chapter was installed or run.**

## The problem

Spatial ATAC maps open chromatin and spatial CUT&Tag maps histone marks, both by tagging DNA in a tissue section and adding two position barcodes through microfluidic channels[@deng2022atac;@deng2022cuttag]. The published protocol gives the whole procedure, from tissue to analysis, and points to custom pipelines in two repositories. It states that bioinformatics skills and access to high-performance computing are required[@farzad2024pipe].

| | |
| --- | --- |
| Goes in | Paired raw reads: one read carries barcodes A and B, the other genomic sequence[@atacrepo] |
| Comes out | A fragments file, then pixel-level analyses and maps[@atacrepo] |
| Not included | Any automatic step for finding which pixels lie on tissue; testing between samples {{tag:general}} |

{{include:50-spatial-atac-code-flow}}

## Step by step

| Step | What happens |
| --- | --- |
| Filter linkers | Keep reads containing the two constant linker sequences, with BBDuk[@atacrepo;@farzad2024pipe] |
| Reformat | `BC_process.py` rearranges the reads into the layout Cell Ranger ATAC expects: genome in two reads, the barcodes in a third[@atacrepo] |
| Align | Cell Ranger ATAC aligns to mouse (mm10) or human (GRCh38) and writes the fragments[@atacrepo;@farzad2024pipe] |
| Select tissue pixels | By hand, from the microscope image[@farzad2024pipe] |
| Analyse | ArchR and Seurat scripts: dimension reduction, clustering, markers, peaks, comparison with single-cell references[@atacrepo] |

**Why rearrange?** The alignment program was written for a droplet method that expects the cell barcode in a particular read. By presenting each pixel's two barcodes in that place, a pixel is treated like a cell. {{tag:general}} A list of allowed barcodes must then be supplied that matches the spatial design. The repository includes a barcode list file and a folder of spatial barcodes[@atacrepo].

CUT&Tag uses the same shape, with analysis scripts that also combine several histone marks[@cuttagrepo].

## Judging quality

| Measure | Protocol guidance[@farzad2024pipe] |
| --- | --- |
| Sequencing depth, spatial ATAC | 100 to 200 million read pairs per sample, 150 bp reads |
| [[TSS enrichment]] | How strongly fragments pile up at gene starts; its values depend on the software used, so thresholds do not transfer between pipelines |
| Fragment sizes | Good libraries often show a repeating nucleosome pattern, but its absence alone does not prove a poor one |

The protocol shows that no single number is enough: over-tagmented libraries can score high on one measure and still be poor, and under-tagmented ones are not necessarily bad[@farzad2024pipe].

## Run it yourself

This needs Linux, large memory and a Cell Ranger ATAC download from the vendor under its own terms. Setup is on [Set up and download](00-setup.html). The steps follow the repository[@atacrepo] and **have not been tried**.

```bash
git clone https://github.com/dyxmvp/Spatial_ATAC-seq.git
cd Spatial_ATAC-seq/Data_preprocessing
# install BBMap, Cell Ranger ATAC 1.2.0 and a reference (see the README)
mkdir -p raw_data/sample1           # put sample1_1.fq.gz and sample1_2.fq.gz here
# edit the variables at the top of Snakefile, and cluster.json
snakemake -n                        # dry run: list the steps
sbatch Snakemake.sh                 # on a Slurm cluster
```

The settings at the top of the `Snakefile`[@atacrepo]:

| Setting | Value shipped | Change it to |
| --- | --- | --- |
| `rawData_dir`, `processedData_dir` | `./raw_data`, `./Processed_data` | Your folders |
| `fastq_ext` | `.fq.gz` | Your file ending |
| `core` | `20` | Processors available |
| `mem` | `64` | Memory in GB for Cell Ranger |
| `bbduk_dir`, `cellranger_dir` | relative paths | Where you installed them |
| `ref_dir` | mouse mm10 reference | The human reference for human tissue |

File names must end in `1` and `2` before the ending, because the script finds them that way[@atacrepo]. The linker sequences and the allowed mismatches (`hdist=3`) are written into the rules[@atacrepo]; change them only if your chemistry differs.

For something that runs on an ordinary computer, the handbook's own example in [chapter 26](26-epigenomics.html) starts from a public fragments file and does a first analysis in R.

## Maintenance and licence

| Repository | Release | Last change seen on 26 November 2026 | Licence file |
| --- | --- | --- | --- |
| Spatial_ATAC-seq[@atacrepo] | 1.0.0, May 2022 | 29 March 2023 | None found |
| spatial-CUT-Tag[@cuttagrepo] | 1.0.0, December 2021 | 12 October 2021 | None found |

**No licence file** means no permission to reuse or redistribute is stated; ask the authors before building on the code in something you share. This is not legal advice. {{tag:general}} The pinned Cell Ranger ATAC version, 1.2, is old, and newer versions may behave differently[@atacrepo]. {{tag:general}}

No maintained community pipeline for these two assays was found in the searches for this book. That is not proof that none exists. {{tag:general}}

<details class="deeper"><summary>Go deeper: reading a script you did not write</summary>

Start with the inputs and outputs of each rule, then draw the chain. Look for numbers and paths written directly into commands, for assumptions about file names, and for steps done outside the script. Run the dry run first, then one small sample, and check that each output is not empty before going on. {{tag:general}}

</details>

## Common confusions

- **A pixel is not a cell**, even when the software calls each barcode a cell.
- **A fragments file is not a result**; the interpretation comes after.
- **Protocol code is a record of what the authors did**, not a supported product.
- **TSS scores from different software are not comparable.**
- **Public code is not automatically free to reuse.**

## Check yourself

<details class="answer"><summary>Why does a pixel need two barcodes?</summary>

One is added by channels in one direction and one by channels at right angles, so the pair identifies a crossing point.

</details>

<details class="answer"><summary>Hardly any reads pass the linker filter. What do you suspect?</summary>

The reads are swapped or trimmed, or the linker sequences differ from those written in the script.

</details>

<details class="answer"><summary>Why is the tissue selection step a concern for repeatability?</summary>

It is done by hand, so two people may keep different pixels. Save the list that was used.

</details>

<details class="answer"><summary>What do you do before reusing code with no licence?</summary>

Ask the authors for permission or terms.

</details>

## What is not covered or not verified here

- Nothing was installed or run, and Cell Ranger ATAC's terms were not read.
- Only part of the Snakefile was read; later rules and the R scripts were not reviewed.
- The protocol was searched for its quality guidance, not read from start to finish. Its experimental steps are not described.
- Public accession numbers for raw test reads were not verified.

## References

{{references}}
