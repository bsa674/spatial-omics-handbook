# Set up and download

<p class="lede">The book reads without installing anything. To run the worked examples yourself you need three software environments and some data. This page gives both, once, for all chapters.</p>

<p class="meta">Reference page. Written for Windows with Miniforge (conda).</p>

## How the examples are meant to be used

You run them. Each chapter with an example has a "Run it yourself" section with its commands and the settings you can change. Where a chapter says "Run it yourself to see the results", they appear after you run the script and rebuild the book. The book draws no conclusions from results it has not seen.

## Environments

**If environments with these names already exist, skip this section.** Creating an environment whose name is already taken replaces it, so answer no if conda asks to remove one. List yours first with `conda env list`.

Run these in PowerShell from the project folder. They were written from the versions installed on the computer used for this book, and **have not been tested on a clean machine**.

### Python, for most examples and for building the book

```powershell
conda create -n spatial-py -c conda-forge --override-channels python=3.12 nodejs=22 pip
conda run -n spatial-py python -m pip install -r examples/env/spatial-py.txt
conda run -n spatial-py npm install
```

### Segmentation (chapter 31 only)

Kept separate because installing Cellpose into the main environment changes the NumPy version and breaks other tools.

```powershell
conda create -n spatial-seg -c conda-forge --override-channels python=3.11 pip
conda run -n spatial-seg python -m pip install -r examples/env/spatial-seg.txt
```

### R

```powershell
conda create -n spatial-r -c conda-forge --override-channels r-base=4.5
conda run -n spatial-r Rscript examples/env/install_r.R
```

If an R package from conda crashes on loading, install the CRAN binary of it instead; that was needed here.

### Check

```powershell
conda run -n spatial-py python -c "import scanpy, anndata, harmonypy, pyimzml; print('ok')"
conda run -n spatial-py node build.mjs
```

## Data

All data go in the `data` folder inside the project. Most scripts download what they need the first time. A few need files fetched by hand first. Check each source's terms ([chapter 41](41-atlases-datasets.html)).

| Chapter | Script | Data | Downloaded by |
| --- | --- | --- | --- |
| 14 | `01_barcode_decoding.py` | none (simulated) | nothing to do |
| 14 | `02_atlas_export_and_neighbourhoods.py` | mouse brain atlas, about 1.1 GB | **you** |
| 18 | `04_visium_qc_clustering.py` | one cortex section | **you** |
| 22 | `05_codex_phenotyping.py` | CODEX table, 223 MB | **you** |
| 24 | `06_msi_ion_images.py` | mass spectrometry image, about 60 MB | **you** |
| 26 | `07_spatial_atac.R` | spatial ATAC sample | the script |
| 29 | `08_formats_and_sizes.py` | the same files as chapter 18 | **you** (see chapter 18) |
| 30 | `09_register_detect_decode.py` | in situ sequencing crop, about 1 MB | the script |
| 31 | `10_segment_and_assign.py` | annotated nuclei, about 76 MB; also needs chapter 30's output | the script |
| 32 | `11_qc_normalisation_batch.py` | three cortex sections | the script |
| 33 and 36 | `12_...` and `16_merfish_niches.py` | imaged mouse brain cells, about 52 MB | the script |
| 34 | `13_deconvolution.py` | single-nucleus reference, about 413 MB | the script |
| 35 to 38 | `14_...` to `18_...` | cortex sections; an interaction table for chapter 37 | the script |

### Files to fetch by hand

```powershell
# Chapter 14, example 2
New-Item -ItemType Directory -Force data/zhuang | Out-Null
$a = "https://allen-brain-cell-atlas.s3.us-west-2.amazonaws.com/metadata"
curl.exe -L -o data/zhuang/cells.csv "$a/Zhuang-ABCA-1/20241115/views/cell_metadata_with_cluster_annotation.csv"
curl.exe -L -o data/zhuang/ccf.csv "$a/Zhuang-ABCA-1-CCF/20230830/ccf_coordinates.csv"

# Chapters 18 and 29
New-Item -ItemType Directory -Force data/dlpfc | Out-Null
$h = "https://raw.githubusercontent.com/LieberInstitute/HumanPilot/master/10X"
curl.exe -L -o data/dlpfc/151673_filtered_feature_bc_matrix.h5 "https://spatial-dlpfc.s3.us-east-2.amazonaws.com/h5/151673_filtered_feature_bc_matrix.h5"
curl.exe -L -o data/dlpfc/tissue_positions_list.txt "$h/151673/tissue_positions_list.txt"
curl.exe -L -o data/dlpfc/barcode_level_layer_map.tsv "$h/barcode_level_layer_map.tsv"

# Chapter 24
New-Item -ItemType Directory -Force data/msi | Out-Null
curl.exe -L -o data/msi/mouse_kidney_cut.imzML "https://zenodo.org/records/1560646/files/mouse_kidney_cut.imzML?download=1"
curl.exe -L -o data/msi/mouse_kidney_cut.ibd "https://zenodo.org/records/1560646/files/mouse_kidney_cut.ibd?download=1"
```

For chapter 22, open [the data page](https://data.mendeley.com/datasets/mpjzbtfgfr/1) in a browser, download `CRC_clusters_neighborhoods_markers.csv`, and put it in `data/codex`.

Chapter 55's script, `19_comparing_conditions.py`, downloads nothing: two of its parts simulate data, and the third reuses the cortex files of chapter 32.

The 2D map viewers in chapters 22, 24 and 26 are built from data already in `data/`. To rebuild them, run `20_viewer_export.py` in `spatial-py` and `20_viewer_export_atac.R` in `spatial-r`, then build the book.

## Pipelines (chapters 43 to 51)

These are separate from the book's own examples and have their own needs. **None has been tried for this book.** Install only what the pipeline you want asks for.

| Needed by | What |
| --- | --- |
| 43, 45, 47 | Nextflow, which needs Bash and Java 17 or later, plus Docker or Apptainer |
| 44 | Docker or Singularity, and `cwltool` |
| 46, 50 | A Linux machine with much memory |
| 48, 51 | Python with conda or pip, on Windows too |
| 49 | Docker |

Most need Linux. On Windows that means WSL2, with Docker Desktop set to use it. In an administrator PowerShell, then restart:

```powershell
wsl --install
```

Then, inside the Linux terminal, with Java installed, Nextflow's documented installer is:

```bash
curl -s https://get.nextflow.io | bash
chmod +x nextflow
```

See the [Nextflow installation page](https://www.nextflow.io/docs/latest/install.html) for Java and for where to put the program. Each chapter gives its own commands, test data and sizes: [43](43-iss-nf.html), [44](44-pipefish.html), [45](45-sopa.html), [46](46-spacemake.html), [47](47-mcmicro.html), [48](48-opendvp.html), [49](49-msiflow-metaspace.html), [50](50-spatial-atac-code.html), [51](51-magpie.html). Check free disk space first: some test sets are many gigabytes.

## Order

Within a chapter, run the commands in the order shown. Across chapters, only two depend on others: chapter 31 reads a file written by chapter 30, and chapter 29 reads the files of chapter 18. Finish with `conda run -n spatial-py node build.mjs` so the book shows your results.

## If something fails

- Read the last lines of the error; they usually name the missing file or package.
- A missing file: check the table above and the folder name.
- A missing package: check that you used the environment named in the command.
- Several scripts have been tested only on made-up data, or only up to loading their files. Chapters say which. An error there may be a fault in the script.

## References

The data sources and their papers are cited in the chapters that use them.
