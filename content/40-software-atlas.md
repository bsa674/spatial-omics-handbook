# Software atlas

<p class="lede">There are hundreds of spatial omics packages. This chapter is a table to search, a short list of widely used tools with how to install them, and pointers to the studies that compared them.</p>

<p class="meta">Chapter 40. A reference chapter: about 5 minutes of text, plus tables to search. Helpful first: [computing and file formats](29-computing.html).</p>

## What you will be able to do

- Search tools by task, language, licence and upkeep.
- Choose a tool by what your data and question need.
- Start the common tools from a few lines of code.
- Find comparison studies for a task.
- Say what these indicators do and do not show.

**Evidence labels.** Papers are linked inside the tables. {{tag:general}} marks standard background not checked against a source here. {{tag:preprint}} marks a preprint.

## How to read the atlas

The data come from a census made on **25 November 2026**: 255 rows, about 249 distinct packages. For 206 rows a peer-reviewed paper's DOI record was retrieved and its title matched; 12 have only a preprint; 37 are unconfirmed. By upkeep, 139 rows were active, 46 slowing, 53 dormant and 17 not checked. Full texts were not read for the census.

| Column | Meaning |
| --- | --- |
| Licence | What the repository or package file states. "Not found" does not mean free to use. Model weights can have other terms than code. |
| Upkeep | Active: a change within 12 months. Slowing: 12 to 24 months. Dormant: over 24 months. |
| Paper | The closest citable work, not always a paper only about that package. |
| Native on Windows | Filled for the widely used list only. "Yes" means a Windows package is published, not that installing was tested. |

Upkeep is not quality: a finished, stable tool may change rarely, and a busy one may break often. Vendor software entries were thinly checked. {{tag:general}}

{{include:40-software-atlas-table}}

## Choosing

Work from the question to the tool. {{tag:general}}

{{include:40-software-atlas-choose}}

Then ask: Does it read your format? Does it run on your machine and at your size? Is its licence compatible with your use? Has anyone other than its authors compared it? Can you get its results into the next step? Prefer the simplest tool that answers the question, and keep a plain baseline beside it ([chapter 39](39-integration-histology.html)).

## 35 widely used tools

Chosen for relevance to spatial omics together with high citation or star counts, with a few judgement calls for core infrastructure. **This is not a ranking.** Many citations of general tools come from work that is not spatial. Install commands and Windows notes are copied from the census and may have changed; check each project's own instructions.

| Tool | Install command or route, as recorded | Native on Windows 11, as recorded | On this computer |
| --- | --- | --- | --- |
| Seurat | `install.packages("Seurat")` | Yes: CRAN. R must be installed first | 6.0.0 installed and loads; needed CRAN binaries in place of conda's |
| Scanpy | `pip install scanpy` | Yes: pure-Python wheel (1.13.0 needs Python >=3.13) | 1.12.6, used in many examples |
| Squidpy | `pip install squidpy` (docs); conda-forge also | Yes: pure-Python wheel (Python >=3.12) | not tried |
| Giotto Suite | `pak::pkg_install("giotto-suite/Giotto")` (README) | Likely; GitHub source install, Rtools expected (not tested) | not tried |
| SpatialData | `pip install spatialdata spatialdata-io` | Yes: pure-Python wheel | not tried |
| AnnData | `pip install anndata` | Yes: pure-Python wheel | 0.13.4; needs NumPy 2.1 or newer |
| napari | `pip install "napari[all]"` | Yes: pure-Python wheel; Qt backend | not tried |
| QuPath | MSI or ZIP from GitHub releases | Yes: 64-bit Windows (docs) | not tried |
| Fiji | download from fiji.sc | Yes: Windows build offered | not tried |
| CellProfiler | installer from cellprofiler.org/releases | Yes: Windows .exe (4.2.8 listed there) | not tried |
| ilastik | installer from ilastik.org/download | Yes: win64 .exe (1.4.2, 1.5.0b1) | not tried |
| Cellpose | `pip install "cellpose[gui]"` | Yes: pure-Python wheel; GPU needs CUDA PyTorch | 3.1.1.3 in an environment of its own (chapter 31) |
| StarDist | `pip install stardist tensorflow` | Yes: Windows wheels. TensorFlow native-Windows GPU support is limited (from memory, not re-checked) | not tried |
| Mesmer (DeepCell) | `pip install deepcell` | Doubtful: source-only, Python <3.11; plan on Docker or WSL2 (not tested) | not tried |
| Baysor | release ZIP `baysor-0.9.0-windows-x86_64.zip` | Yes: Windows binary (docs) | not tried |
| STAR / STARsolo | bioconda or release binary on Linux | No: Linux or macOS only (README); use WSL2 | not tried |
| Space Ranger | tarball from 10x (registration) | No: Linux (release notes, via web search) | not tried |
| Loupe Browser | installer from 10x | Yes: Windows 10+ installer (web search) | not tried |
| Xenium Explorer | installer from 10x | Yes: Windows 10+ installer (web search) | not tried |
| sctransform | `install.packages("sctransform")` | Yes: CRAN | not tried |
| Harmony | R `install.packages("harmony")`; Python `harmonypy` | R: yes (CRAN). harmonypy 2.1.0 has no Windows wheel, so needs a compiler | harmonypy 0.0.10; 2.x failed to build without a compiler |
| scvi-tools | `pip install scvi-tools` | Yes: pure-Python wheel; GPU via CUDA PyTorch | not tried |
| BayesSpace | `BiocManager::install("BayesSpace")` | Yes: Bioconductor Windows binary | 1.20.2; one dependency came from r-universe (chapter 36) |
| SpaGCN | `pip install SpaGCN` | Probably; last PyPI release 2023, old pins possible | not tried |
| STAGATE | clone STAGATE_pyG, `python setup.py install` | Unverified; needs PyTorch Geometric | not tried |
| SingleR | `BiocManager::install("SingleR")` | Yes: Bioconductor Windows binary | not tried |
| CellTypist | `pip install celltypist` | Yes: pure-Python wheel | not tried |
| RCTD / spacexr | `BiocManager::install("spacexr")` (Bioc API differs from GitHub dmcable/spacexr) | Yes: Bioconductor Windows binary | 1.2.0 from Bioconductor 3.22 (chapter 34) |
| cell2location | `pip install cell2location` | Probably; source distribution only, GPU strongly advised (not tested) | not tried |
| Tangram | `pip install tangram-sc` | Yes: pure-Python wheel (last release 2023) | not tried |
| SpatialDE | `pip install spatialde` | Installs (pure wheel, 2019); may break on current SciPy (not tested) | not tried |
| CellChat | `devtools::install_github("jinworks/CellChat")` | Likely; needs Rtools and several GitHub dependencies (not tested) | not tried |
| CellPhoneDB | `pip install cellphonedb` | Probably: pure-Python wheel (2024 release) | not tried |
| NicheNet | `devtools::install_github("saeyslab/nichenetr")` | Likely (not tested) | not tried |
| LIANA+ | `pip install liana` | Yes: pure-Python wheel | not installed; only its interaction table is used (chapter 37) |

## First steps in code

Only code that has been run here is given. The three below were run on small made-up data to check that they execute; they show the order of steps, not good settings. For other tools, follow the project's documentation.

**Scanpy and AnnData** (Python), from a count table to groups and a saved file:

```python
import anndata as ad
import scanpy as sc

adata = ad.read_h5ad("your_data.h5ad")      # raw counts
sc.pp.filter_genes(adata, min_cells=3)
sc.pp.normalize_total(adata, target_sum=1e4)
sc.pp.log1p(adata)
sc.pp.highly_variable_genes(adata, n_top_genes=2000)
sc.pp.pca(adata, n_comps=30)
sc.pp.neighbors(adata)
sc.tl.leiden(adata, flavor="igraph", n_iterations=2, directed=False)
adata.write_h5ad("result.h5ad")
```

**Harmony** (Python, harmonypy 0.0.10), correcting components between samples:

```python
import harmonypy, numpy as np

result = harmonypy.run_harmony(adata.obsm["X_pca"], adata.obs, "sample")
corrected = np.asarray(result.Z_corr).T
```

**Seurat** (R), from a count matrix to groups:

```r
library(Seurat)
obj <- CreateSeuratObject(counts = counts)   # genes in rows, spots or cells in columns
obj <- NormalizeData(obj)
obj <- FindVariableFeatures(obj)
obj <- ScaleData(obj)
obj <- RunPCA(obj, npcs = 20)
obj <- FindNeighbors(obj, dims = 1:20)
obj <- FindClusters(obj, resolution = 0.5)
```

Longer working scripts are in the `examples` folder of this book:

| Task | Script | Chapter |
| --- | --- | --- |
| Segmentation with Cellpose | `10_segment_and_assign.py` | [31](31-segmentation.html) |
| Deconvolution with RCTD | `13_deconvolution_rctd.R` | [34](34-deconvolution.html) |
| Moran's I with spdep | `14_spatial_statistics_check.R` | [35](35-spatial-statistics.html) |
| Domains with BayesSpace | `15_domains_bayesspace.R` | [36](36-domains-niches.html) |
| Quality control and clustering with Scanpy | `04_visium_qc_clustering.py` | [18](18-spot-arrays.html) |

Some of these have not yet been run on their real data; each chapter says so.

## Windows

- CRAN and Bioconductor binaries need no compiler. Packages installed from GitHub may need Rtools. {{tag:general}}
- Some Python packages have no Windows build for every version; harmonypy 2.x failed here for that reason.
- Installing two large libraries into one environment can break either. Here, installing Cellpose lowered the NumPy version, which later broke AnnData until it was restored. A separate environment per heavy tool avoids this.
- Several aligners and most workflow pipelines expect Linux; use a Linux machine, WSL2 or containers. {{tag:general}}

## Comparison studies by task

These records were found by title searches of Europe PMC or PubMed. **Their findings were not read for this table**; where a chapter reports a result, it cites the study there. The list is not exhaustive.

| Task | Study | Year and venue | Link |
| --- | --- | --- | --- |
| Platforms | Systematic comparison of sequencing-based spatial transcriptomic methods | 2024, Nat Methods | [DOI](https://doi.org/10.1038/s41592-024-02325-3) |
| Platforms | Subcellular platforms across human tumors | 2025, Nat Commun | [DOI](https://doi.org/10.1038/s41467-025-64292-3) |
| Platforms | Imaging platforms in FFPE tissues | 2025, Nat Commun | [DOI](https://doi.org/10.1038/s41467-025-64990-y) |
| Platforms | Imaging single-cell platforms, FFPE tumors | 2025, Nat Commun | [DOI](https://doi.org/10.1038/s41467-025-63414-1) |
| Platforms | Technologies using tumor cryosections | 2025, Genome Biol | [DOI](https://doi.org/10.1186/s13059-025-03624-4) |
| Platforms | SpatialBenchVisium | 2025, Genome Biol | [DOI](https://doi.org/10.1186/s13059-025-03543-4) |
| Platforms | Technical comparison across six cancer types | 2026, Genome Biol | [DOI](https://doi.org/10.1186/s13059-026-03937-y) |
| Xenium best practice | Quality assessment and best-practice workflows | 2025, Nat Methods | [DOI](https://doi.org/10.1038/s41592-025-02617-2) |
| Segmentation (ST) | Benchmarking segmentation methods for spatial transcriptomics | 2026, Nat Methods | [DOI](https://doi.org/10.1038/s41592-026-03272-x) |
| Segmentation (general) | Multimodality cell segmentation challenge | 2024, Nat Methods | [DOI](https://doi.org/10.1038/s41592-024-02233-6) |
| Segmentation (general) | Systematic evaluation of computational methods for cell segmentation | 2026, Brief Bioinform | [DOI](https://doi.org/10.1093/bib/bbag066) |
| Spot detection | Quantitative comparison of spot detection in fluorescence microscopy (old) | 2010, IEEE Trans Med Imaging | [DOI](https://doi.org/10.1109/tmi.2009.2025127) |
| Registration | ANHIR histological registration challenge | 2020, IEEE Trans Med Imaging | [DOI](https://doi.org/10.1109/tmi.2020.2986331) |
| Registration | RegWSI, winner of ACROBAT 2023 (method paper, challenge context) | 2024, Comput Methods Programs Biomed | [DOI](https://doi.org/10.1016/j.cmpb.2024.108187) |
| Spatial clustering / domains | Benchmarking spatial clustering methods | 2024, Nat Methods | [DOI](https://doi.org/10.1038/s41592-024-02215-8) |
| Clustering, alignment, integration | Hu et al. | 2024, Genome Biol | [DOI](https://doi.org/10.1186/s13059-024-03361-0) |
| Domains and domain-specific SVGs | Kang et al. | 2025, Nucleic Acids Res | [DOI](https://doi.org/10.1093/nar/gkaf303) |
| Domains | Explanatory benchmark of domain detection (preprint) | 2026, bioRxiv | [DOI](https://doi.org/10.64898/2026.03.12.710462) |
| Niches | Niche identification via domain segmentation (preprint) | 2026, bioRxiv | [DOI](https://doi.org/10.64898/2026.02.27.708202) |
| SVG | Systematic benchmarking of SVG methods | 2025, Genome Biol | [DOI](https://doi.org/10.1186/s13059-025-03731-2) |
| SVG | Algorithms for SVG identification | 2025, Bioinformatics | [DOI](https://doi.org/10.1093/bioinformatics/btaf131) |
| SVG | Evaluating SVG detection methods | 2024, Genome Biol | [DOI](https://doi.org/10.1186/s13059-023-03145-y) |
| SVG | Disparities in SVG calling | 2023, Genome Biol | [DOI](https://doi.org/10.1186/s13059-023-03045-1) |
| SVG (cell-type specific) | Yao et al. | 2026, Brief Bioinform | [DOI](https://doi.org/10.1093/bib/bbag190) |
| Deconvolution | Comprehensive benchmarking with guidelines | 2023, Nat Commun | [DOI](https://doi.org/10.1038/s41467-023-37168-7) |
| Deconvolution, mapping, imputation | Li et al., integration methods | 2022, Nat Methods | [DOI](https://doi.org/10.1038/s41592-022-01480-9) |
| Deconvolution | Spotless | 2024, eLife | [DOI](https://doi.org/10.7554/elife.88431) |
| Deconvolution | Robustness under cell-type mismatch | 2026, Brief Bioinform | [DOI](https://doi.org/10.1093/bib/bbag594) |
| Cell typing (Xenium) | Cheng et al. | 2025, BMC Bioinformatics | [DOI](https://doi.org/10.1186/s12859-025-06044-0) |
| Cell typing | Hierarchies and cell states (preprint) | 2026, bioRxiv | [DOI](https://doi.org/10.64898/2026.06.16.732716) |
| Alignment | Benchmarking alignment methods | 2026, Nat Comput Sci | [DOI](https://doi.org/10.1038/s43588-026-00977-z) |
| Alignment / 3D | 3D alignment and registration (preprint) | 2026, bioRxiv | [DOI](https://doi.org/10.64898/2026.11.23.768628) |
| Multi-slice integration | Dong et al. | 2025, Genome Biol | [DOI](https://doi.org/10.1186/s13059-025-03796-z) |
| Batch correction | Batch integration on a cancer atlas (preprint) | 2026, bioRxiv | [DOI](https://doi.org/10.64898/2026.01.12.699017) |
| Cell-cell communication (spatial) | Tools for cellular crosstalk in spatial data | 2026, Genome Biol | [DOI](https://doi.org/10.1186/s13059-026-04063-5) |
| Cell-cell communication | Evaluation using spatial information | 2022, Genome Biol | [DOI](https://doi.org/10.1186/s13059-022-02783-y) |
| Cell-cell communication (scRNA-seq) | Dimitrov et al., methods and resources | 2022, Nat Commun | [DOI](https://doi.org/10.1038/s41467-022-30755-0) |
| Cell-cell communication | SpatialCCCbench (preprint) | 2026, bioRxiv | [DOI](https://doi.org/10.64898/2026.05.19.724475) |
| Histology to expression | Translational potential of expression prediction | 2025, Nat Commun | [DOI](https://doi.org/10.1038/s41467-025-56618-y) |
| Simulators | Multi-task benchmarking of simulation models | 2025, Genome Biol | [DOI](https://doi.org/10.1186/s13059-025-03505-w) |
| Simulators | BEASTsim | 2026, Brief Bioinform | [DOI](https://doi.org/10.1093/bib/bbag144) |
| MSI (batch correction) | Batch correction for large-scale MSI | 2026, Anal Chem | [DOI](https://doi.org/10.1021/acs.analchem.5c04371) |
| MSI (software) | Data analysis platforms for MALDI-TOF imaging | 2020, J Am Soc Mass Spectrom | [DOI](https://doi.org/10.1021/jasms.0c00039) |
| MSI (clustering) | Spatial clustering for spatial metabolomics | 2026, Metabolites | [DOI](https://doi.org/10.3390/metabo16050348) |

No comparison was located for spatial multi-omics integration, spatial epigenomics, spatial quality control or normalisation as such, spatial statistics, or imaging proteomics. That is the limit of a title search, not proof there is none.

## Common confusions

- **Popular is not the same as best.**
- **A licence is not implied by public code.**
- **A tool that installs is not a tool that has been validated on your data.**
- **Version numbers matter**: the same function can change its defaults.

## Check yourself

<details class="answer"><summary>A repository has no licence file. May you reuse its code?</summary>

Not safely by default. Public does not mean licensed; ask the authors.

</details>

<details class="answer"><summary>A tool is marked dormant. Should you avoid it?</summary>

Not automatically. Check that it installs, gives correct results on a test, and that someone could fix it if it does not.

</details>

<details class="answer"><summary>Why record versions of every package in an analysis?</summary>

Defaults and behaviour change between versions, so the same script can give different results later.

</details>

<details class="answer"><summary>Where would you look before trusting a benchmark's winner?</summary>

At which tissues, platforms, metrics and versions it used, and whether any resembles your data.

</details>

## What is not covered or not verified here

- The census was not rechecked for this chapter; indicators are as of 25 November 2026 and download counts were not collected.
- Only the tools listed under "On this computer" were installed. All other install commands are untested.
- Copy-number and trajectory tools, and some newer packages, are missing from the census.
- The comparison table gives records, not findings.
- The advice on choosing is standard knowledge, not checked against a source.

## Sources

This chapter rests on the census of 25 November 2026, the linked records in its tables, and what happened when tools were installed on the computer used for this book.
