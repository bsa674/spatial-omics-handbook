# Spatial omics software census

Planning input for the handbook's software atlas. All indicators accessed **2026-11-25**. Nothing was installed or run.

## Counts

| Item | Number |
|---|---|
| Table rows | 255 (about 249 distinct packages; 6 rows are modules of scvi-tools, spacexr or Giotto) |
| Primary paper with DOI matched in Europe PMC, Crossref or arXiv, peer reviewed | 206 |
| Preprint only | 12 |
| Paper field "unverified" (none searched, none found, or match rejected) | 37 |

## How to read the tables

- **[verified]** means the DOI record was retrieved (Europe PMC, which mirrors PubMed, or Crossref) and its title matched the intended paper. Full texts and publisher pages were not opened, and PubMed was not queried row by row. Rows shown as "unverified" may still have a paper.
- Some "primary papers" are the closest citable work, not a paper solely about that package (for example Big-FISH is cited through FISH-quant v2, steinbock and imcRtools through one protocol, Mesmer for DeepCell).
- **Usage**: `N*` = GitHub stars, read from the repository page. `cit E` = Europe PMC cited-by count (usually lower than Google Scholar). `cit C` = Crossref count. The two sources are not directly comparable. Package download counts were not collected. Modules share their parent repository's stars.
- **Licence**: what GitHub, the DESCRIPTION file or the LICENSE header states. "none found" is not the same as free to use. Check before redistributing. Model weights can carry different terms from code (UNI, CONCH, Virchow and others).
- **Maintenance**: "active" = last default-branch commit within 12 months, "slowing" = 12 to 24 months, "dormant" = over 24 months. GitHub release tags can lag registry releases; Bioc/CRAN versions are given where checked.
- Vendor and commercial URLs are from prior knowledge and were not fetched; their versions are not recorded.
- "Purpose" lines are short summaries written for this census, not quotes from the papers.

## Most widely used (35)

Selection: spatial-omics relevance plus a high indicator (roughly 800+ citations or 400+ stars), with a few judgement calls for core infrastructure (Giotto, SpatialData), common choices below the threshold (Baysor, STAGATE, LIANA+) and vendor software that has no public indicator. This is a judgement, not a ranking. Citations of general-purpose tools (Seurat, STAR, Fiji, SingleR, Harmony) mostly come from non-spatial work.

| # | Tool | Indicators (stars*; citations E=Europe PMC, C=Crossref) | Why listed | Install | Native on Windows 11? |
|---|---|---|---|---|---|
| 1 | Seurat | 2822*; 6514 cit E | R standard; spatial support built in | `install.packages("Seurat")` | Yes: CRAN. R must be installed first |
| 2 | Scanpy | 2622*; 8795 cit E | scverse base | `pip install scanpy` | Yes: pure-Python wheel (1.13.0 needs Python >=3.13) |
| 3 | Squidpy | 616*; 1140 cit E | main Python spatial analysis library | `pip install squidpy` (docs); conda-forge also | Yes: pure-Python wheel (Python >=3.12) |
| 4 | Giotto Suite | 396*; 49 cit E | major R spatial framework (see also 2021 paper) | `pak::pkg_install("giotto-suite/Giotto")` (README) | Likely; GitHub source install, Rtools expected (not tested) |
| 5 | SpatialData | 409*; 272 cit E | format and container for the scverse stack | `pip install spatialdata spatialdata-io` | Yes: pure-Python wheel |
| 6 | AnnData | 788*; 339 cit C | file format almost every Python tool reads | `pip install anndata` | Yes: pure-Python wheel |
| 7 | napari | 2813* | highest stars among viewers here | `pip install "napari[all]"` | Yes: pure-Python wheel; Qt backend |
| 8 | QuPath | 1480*; 8061 cit E | standard open whole-slide viewer | MSI or ZIP from GitHub releases | Yes: 64-bit Windows (docs) |
| 9 | Fiji | 1054*; 57024 cit E | general image analysis (citations not spatial-specific) | download from fiji.sc | Yes: Windows build offered |
| 10 | CellProfiler | 1144*; 1974 cit E | pipeline image analysis (not spatial-specific) | installer from cellprofiler.org/releases | Yes: Windows .exe (4.2.8 listed there) |
| 11 | ilastik | 419*; 2927 cit E | pixel classification (not spatial-specific) | installer from ilastik.org/download | Yes: win64 .exe (1.4.2, 1.5.0b1) |
| 12 | Cellpose | 2458*; 4367 cit E | most cited segmentation model here | `pip install "cellpose[gui]"` | Yes: pure-Python wheel; GPU needs CUDA PyTorch |
| 13 | StarDist | 1297*; 1790 cit C | standard nucleus segmentation | `pip install stardist tensorflow` | Yes: Windows wheels. TensorFlow native-Windows GPU support is limited (from memory, not re-checked) |
| 14 | Mesmer (DeepCell) | 481*; 879 cit E | standard whole-cell tissue segmentation | `pip install deepcell` | Doubtful: source-only, Python <3.11; plan on Docker or WSL2 (not tested) |
| 15 | Baysor | 220*; 456 cit E | common transcript-based segmentation | release ZIP `baysor-0.9.0-windows-x86_64.zip` | Yes: Windows binary (docs) |
| 16 | STAR / STARsolo | 2291*; 48859 cit E | read aligner under many pipelines (not spatial-specific) | bioconda or release binary on Linux | No: Linux or macOS only (README); use WSL2 |
| 17 | Space Ranger | none public | required for raw Visium; no public indicator | tarball from 10x (registration) | No: Linux (release notes, via web search) |
| 18 | Loupe Browser | none public | default Visium viewer; no public indicator | installer from 10x | Yes: Windows 10+ installer (web search) |
| 19 | Xenium Explorer | none public | default Xenium viewer; no public indicator | installer from 10x | Yes: Windows 10+ installer (web search) |
| 20 | sctransform | 273*; 4336 cit E | widely used normalisation (single-cell origin) | `install.packages("sctransform")` | Yes: CRAN |
| 21 | Harmony | 676*; 10587 cit E | most cited batch integration (single-cell origin) | R `install.packages("harmony")`; Python `harmonypy` | R: yes (CRAN). harmonypy 2.1.0 has no Windows wheel, so needs a compiler |
| 22 | scvi-tools | 1737*; 910 cit E | deep-model hub (DestVI, ResolVI, totalVI) | `pip install scvi-tools` | Yes: pure-Python wheel; GPU via CUDA PyTorch |
| 23 | BayesSpace | 192*; 956 cit E | most cited R domain method | `BiocManager::install("BayesSpace")` | Yes: Bioconductor Windows binary |
| 24 | SpaGCN | 265*; 1051 cit E | highly cited Python domain method | `pip install SpaGCN` | Probably; last PyPI release 2023, old pins possible |
| 25 | STAGATE | 90*; 617 cit E | highly cited domain method; code dormant | clone STAGATE_pyG, `python setup.py install` | Unverified; needs PyTorch Geometric |
| 26 | SingleR | 207*; 4687 cit E | highly cited annotation (single-cell origin) | `BiocManager::install("SingleR")` | Yes: Bioconductor Windows binary |
| 27 | CellTypist | 519*; 1254 cit E | common Python annotation | `pip install celltypist` | Yes: pure-Python wheel |
| 28 | RCTD / spacexr | 496*; 1539 cit E | most cited spatial decomposition method | `BiocManager::install("spacexr")` (Bioc API differs from GitHub dmcable/spacexr) | Yes: Bioconductor Windows binary |
| 29 | cell2location | 468*; 1352 cit E | most cited Python deconvolution | `pip install cell2location` | Probably; source distribution only, GPU strongly advised (not tested) |
| 30 | Tangram | 377*; 959 cit E | common single-cell to space mapping | `pip install tangram-sc` | Yes: pure-Python wheel (last release 2023) |
| 31 | SpatialDE | 193*; 671 cit E | historic SVG reference method; unmaintained | `pip install spatialde` | Installs (pure wheel, 2019); may break on current SciPy (not tested) |
| 32 | CellChat | 695*; 7585 cit E | most cited communication tool | `devtools::install_github("jinworks/CellChat")` | Likely; needs Rtools and several GitHub dependencies (not tested) |
| 33 | CellPhoneDB | 493*; 3182 cit E | standard ligand-receptor database | `pip install cellphonedb` | Probably: pure-Python wheel (2024 release) |
| 34 | NicheNet | 693*; 2142 cit E | standard ligand-to-target method | `devtools::install_github("saeyslab/nichenetr")` | Likely (not tested) |
| 35 | LIANA+ | 328*; 319 cit E | meta-framework, active; smaller indicators than the others | `pip install liana` | Yes: pure-Python wheel |

Windows summary for this machine (Windows 11, R not installed):

- Install R, then Rtools for anything installed from GitHub. CRAN and Bioconductor binaries need no compiler.
- For Python, use a Miniforge environment with Python 3.13 and `pip`. Bioconda does not build for Windows.
- Plan WSL2 or Docker for STAR, Space Ranger, probably Mesmer, and most Nextflow pipelines (MCMICRO, nf-core/spatialvi, Spotless).
- Other gaps seen: `pysam` has no Windows wheel; `zellkonverter` 1.22.0 shows no Windows binary on its Bioconductor 3.23 page.
- "Yes" means a Windows-compatible package is published. It does not mean the install was tested.

## Census tables

### Frameworks (14)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| Seurat | R | General single-cell and spatial analysis toolkit | https://github.com/satijalab/seurat | MIT | 2024, Nat Biotechnol, doi:10.1038/s41587-023-01767-y [verified]; v4 paper 10.1016/j.cell.2021.04.048 (15281 cit E) | 2822*; 6514 cit E | CRAN 6.0.0 (2026-11-07); commit 2026-11-24; active |
| Scanpy | Python | Scalable single-cell analysis base used for spatial data | https://github.com/scverse/scanpy | BSD-3-Clause | 2018, Genome Biol, doi:10.1186/s13059-017-1382-0 [verified] | 2622*; 8795 cit E | rel 1.13.0 (2026-11-13); commit 2026-11-24; active |
| Squidpy | Python | Spatial graph statistics and image handling on scverse | https://github.com/scverse/squidpy | BSD-3-Clause | 2022, Nat Methods, doi:10.1038/s41592-021-01358-2 [verified] | 616*; 1140 cit E | rel v1.8.4 (2026-10-29); commit 2026-11-12; active |
| Giotto Suite | R | Multiscale technology-agnostic spatial analysis and visualisation | https://github.com/giotto-suite/Giotto | MIT | 2025, Nat Methods, doi:10.1038/s41592-025-02817-w [verified]; earlier 10.1186/s13059-021-02286-2 (901 cit E) | 396*; 49 cit E | rel v4.2.3 (2026-06-02); commit 2026-08-26; active |
| Voyager | R | Geospatial exploratory statistics for spatial single-cell data | https://github.com/pachterlab/voyager | Artistic-2.0 | 2023, bioRxiv, doi:10.1101/2023.07.20.549945 [preprint] | 107*; 0 cit E | Bioc 1.14.0; commit 2026-05-08; active |
| SpatialExperiment | R | Bioconductor container for spatial data | https://github.com/drighelli/SpatialExperiment | GPL-3 (Bioc) | 2022, Bioinformatics, doi:10.1093/bioinformatics/btac299 [verified] | 74*; 133 cit E | Bioc 1.22.0; commit 2025-05-08; slowing |
| SpatialFeatureExperiment | R | SpatialExperiment extended with sf geometries | https://github.com/pachterlab/SpatialFeatureExperiment | Artistic-2.0 | unverified | 59* | Bioc 1.14.0; commit 2026-11-23; active |
| stLearn | Python | Joint use of space, morphology and expression | https://github.com/BiomedicalMachineLearning/stLearn | BSD | 2023, Nat Commun, doi:10.1038/s41467-023-43120-6 [verified] | 264*; 421 cit E | rel V1.5.1 (2026-11-09); commit 2026-11-12; active |
| semla | R | Visium analysis and visualisation built on Seurat | https://github.com/spatial-research/semla | MIT | 2023, Bioinformatics, doi:10.1093/bioinformatics/btad626 [verified] | 106*; 74 cit E | rel v1.4.2 (2026-04-16); commit 2026-04-16; active |
| SPATA2 | R | Spatial expression analysis with gradient screening | https://github.com/theMILOlab/SPATA2 | GPL-3 (DESCRIPTION) | 2020, bioRxiv, doi:10.1101/2020.10.20.346544 [preprint] | 172*; 7 cit E | rel v.3.1.4 (2025-02-08); commit 2025-05-06; slowing |
| SOPA | Python | Technology-invariant pipeline for image-based spatial omics | https://github.com/prism-oncology/sopa | BSD-3-Clause | 2024, Nat Commun, doi:10.1038/s41467-024-48981-z [verified] | 299*; 67 cit E | rel v2.3.1 (2026-11-20); commit 2026-11-20; active |
| scimap | Python | Spatial analysis of multiplexed imaging single-cell data | https://github.com/labsyspharm/scimap | MIT | 2024, J Open Source Softw, doi:10.21105/joss.06604 [verified] | 116*; 78 cit E | rel 2.2.11 (2025-01-27); commit 2026-10-26; active |
| nf-core/spatialvi | Nextflow | Visium processing and downstream pipeline | https://github.com/nf-core/spatialvi | MIT | unverified | 82* | rel 0.1.0 (2023-03-31); commit 2026-10-08; active |
| MoleculeExperiment | R | Container for molecule-level spatial data | https://github.com/SydneyBioX/MoleculeExperiment | MIT | 2023, Bioinformatics, doi:10.1093/bioinformatics/btad550 [verified] | 13*; 12 cit E | commit 2024-05-29; dormant |

### I/O and formats (12)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| SpatialData | Python | Common data model and OME-Zarr based format for spatial omics | https://github.com/scverse/spatialdata | BSD-3-Clause | 2025, Nat Methods, doi:10.1038/s41592-024-02212-x [verified] | 409*; 272 cit E | rel v0.9.1a1 (2026-11-25); commit 2026-11-25; active |
| spatialdata-io | Python | Readers for vendor outputs into SpatialData | https://github.com/scverse/spatialdata-io | BSD-3-Clause | unverified | 108* | rel v0.7.2 (2026-11-13); commit 2026-11-20; active |
| AnnData | Python | Annotated matrix structure used across scverse | https://github.com/scverse/anndata | BSD-3-Clause | 2024, Journal of Open Source Software, doi:10.21105/joss.04371 [verified] | 788*; 339 cit C | rel 0.13.4 (2026-09-18); commit 2026-11-24; active |
| MuData / muon | Python | Multimodal container and analysis | https://github.com/scverse/muon | BSD-3-Clause | 2022, Genome Biol, doi:10.1186/s13059-021-02577-8 [verified] | 279*; 179 cit E | rel v0.2.1 (2026-10-27); commit 2026-11-23; active |
| ome-zarr-py | Python | Reference reader/writer for OME-Zarr | https://github.com/ome-zarr-py/ome-zarr-py | custom (see LICENSE) | 2023, Histochem Cell Biol, doi:10.1007/s00418-023-02209-1 [verified] | 263*; 115 cit E | rel v0.21.0 (2026-10-07); commit 2026-11-23; active |
| Bio-Formats | Java | Reads many microscopy formats into the OME model | https://github.com/ome/bioformats | GPL-2.0 | 2010, J Cell Biol, doi:10.1083/jcb.201004104 [verified] | 436*; 945 cit E | rel v9.0.0-rc5 (2026-11-20); commit 2026-11-20; active |
| bioformats2raw | Java | Converts microscopy formats to OME-Zarr layout | https://github.com/glencoesoftware/bioformats2raw | GPL-2.0 | unverified | 116* | rel v0.14.0 (2026-11-04); commit 2026-11-04; active |
| tifffile | Python | Read and write TIFF and OME-TIFF | https://github.com/cgohlke/tifffile | BSD-3-Clause | unverified | 678* | rel v2026.11.16 (2026-11-17); commit 2026-11-17; active |
| OpenSlide | C | Reads whole-slide image formats | https://github.com/openslide/openslide | LGPL-2.1 | 2013, J Pathol Inform, doi:10.4103/2153-3539.119005 [verified] | 524*; 353 cit E | rel v4.0.1 (2026-06-15); commit 2026-11-02; active |
| zellkonverter | R | Converts between AnnData and SingleCellExperiment | https://github.com/theislab/zellkonverter | MIT | unverified | 209* | Bioc 1.22.0; commit 2026-11-10; active |
| anndataR | R | Native R reader and writer for h5ad | https://github.com/scverse/anndataR | MIT | 2026, Bioinformatics, doi:10.1093/bioinformatics/btag288 [verified] | 201*; 0 cit E | rel v1.3.5 (2026-11-11); commit 2026-11-21; active |
| pyimzML | Python | Parser for imzML mass spectrometry imaging files | https://github.com/alexandrovteam/pyimzML | Apache-2.0 | unverified | 52* | rel 1.5.1 (2021-08-10); commit 2024-11-04; dormant |

### Visualisation (12)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| napari | Python | Multidimensional image viewer | https://github.com/napari/napari | BSD-3-Clause | unverified | 2813* | rel v0.10.1rc2 (2026-11-23); commit 2026-11-23; active |
| napari-spatialdata | Python | Interactive SpatialData viewing in napari | https://github.com/scverse/napari-spatialdata | BSD-3-Clause | unverified | 92* | rel v0.7.4 (2026-11-17); commit 2026-11-16; active |
| spatialdata-plot | Python | Static plotting for SpatialData | https://github.com/scverse/spatialdata-plot | BSD-3-Clause | unverified | 89* | rel v0.4.3 (2026-10-09); commit 2026-11-24; active |
| QuPath | Java | Whole-slide and tissue image analysis desktop application | https://github.com/qupath/qupath | GPL-3.0 | 2017, Sci Rep, doi:10.1038/s41598-017-17204-5 [verified] | 1480*; 8061 cit E | rel v0.7.0 (2026-03-02); commit 2026-11-24; active |
| Fiji | Java | Bioimage analysis distribution of ImageJ | https://github.com/fiji/fiji | GPL-3.0 | 2012, Nat Methods, doi:10.1038/nmeth.2019 [verified] | 1054*; 57024 cit E | rel fiji-2.18.0 (2026-06-28); commit 2026-11-18; active |
| TissUUmaps | Python/JavaScript | Web viewer for millions of points on gigapixel images | https://github.com/TissUUmaps/TissUUmaps | MIT | 2023, Heliyon, doi:10.1016/j.heliyon.2023.e15306 [verified] | 17*; 56 cit E | rel tissuumaps@4.0.0-beta.3 (2026-10-11); commit 2026-11-24; active |
| CELLxGENE | Python/JavaScript | Interactive single-cell and spatial data explorer | https://github.com/chanzuckerberg/cellxgene | MIT | 2021, bioRxiv, doi:10.1101/2021.04.05.438318 [preprint]; also CELLxGENE Discover 10.1093/nar/gkae1142 | 792*; 96 cit E | rel 1.3.0 (2024-09-12); commit 2026-03-09; active |
| Vitessce | JavaScript/Python/R | Web-based linked-view visualisation of spatial single-cell data | https://github.com/vitessce/vitessce | MIT | 2025, Nat Methods, doi:10.1038/s41592-024-02436-x [verified] | 276*; 91 cit E | rel v4.2.2 (2026-11-23); commit 2026-11-24; active |
| Viv | JavaScript | Browser rendering of OME-TIFF and OME-Zarr | https://github.com/hms-dbmi/viv | MIT | 2022, Nat Methods, doi:10.1038/s41592-022-01482-7 [verified] | 374*; 53 cit E | rel @hms-dbmi/viv@0.17.3 (2025-04-24); commit 2026-09-23; active |
| spatialLIBD | R | Shiny exploration of Visium data | https://github.com/LieberInstitute/spatialLIBD | Artistic-2.0 | 2022, BMC Genomics, doi:10.1186/s12864-022-08601-w [verified] | 118*; 178 cit E | rel biorRxiv (2021-04-30); commit 2026-11-24; active |
| ggspavis | R | Plots for SpatialExperiment objects | https://github.com/lmweber/ggspavis | MIT | unverified | 5* | Bioc 1.18.1; commit 2026-07-14; active |
| Minerva Story | JavaScript | Guided narrative viewer for multiplexed tissue images | https://github.com/labsyspharm/minerva-story | MIT | 2022, Nat Biomed Eng, doi:10.1038/s41551-021-00789-8 [verified] | 58*; 27 cit E | commit 2024-05-08; dormant |

### Preprocessing and decoding (14)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| STAR / STARsolo | C++ | Read alignment and spatial barcode counting | https://github.com/alexdobin/STAR | MIT | 2013, Bioinformatics, doi:10.1093/bioinformatics/bts635 [verified] | 2291*; 48859 cit E | rel 2.7.11b (2024-01-26); commit 2024-01-25; dormant |
| ST Pipeline | Python | Processing of barcoded array spatial reads | https://github.com/SpatialTranscriptomicsResearch/st_pipeline | custom (see LICENSE) | 2017, Bioinformatics, doi:10.1093/bioinformatics/btx211 [verified] | 87*; 109 cit E | rel 1.7.6 (2019-05-10); commit 2021-04-13; dormant |
| spacemake | Python | Modular pipeline for sequencing-based spatial data | https://github.com/rajewsky-lab/spacemake | GPL-2.0 | 2022, Gigascience, doi:10.1093/gigascience/giac064 [verified] | 49*; 36 cit E | rel v0.9.6 (2026-10-30); commit 2026-10-30; active |
| SAW | Python/C++ | Official Stereo-seq analysis workflow | https://github.com/STOmics/SAW | GPL-3.0 | unverified | 203* | rel v7.1 (2024-03-27); commit 2024-09-18; dormant |
| Stereopy | Python | Stereo-seq downstream analysis and GEF I/O | https://github.com/STOmics/Stereopy | MIT | 2025, Nat Commun, doi:10.1038/s41467-025-58079-9 [verified] | 297*; 58 cit E | rel v1.6.2 (2025-11-28); commit 2026-04-07; active |
| slideseq-tools | Java/Python | Slide-seq barcode matching and processing | https://github.com/MacoskoLab/slideseq-tools | none found | unverified | 33* | rel 0.2 (2023-10-30); commit 2023-02-10; dormant |
| bin2cell | Python | Reconstructs cells from Visium HD 2 um bins | https://github.com/Teichlab/bin2cell | MIT | 2024, Bioinformatics, doi:10.1093/bioinformatics/btae546 [verified] | 148*; 127 cit E | commit 2026-11-18; active |
| ENACT | Python | Cell segmentation and annotation for Visium HD | https://github.com/Sanofi-Public/enact-pipeline | custom (see LICENSE) | 2025, Bioinformatics, doi:10.1093/bioinformatics/btaf094 [verified] | 83*; 28 cit E | rel v0.2 (2025-01-28); commit 2025-06-13; slowing |
| FICTURE | Python/C++ | Segmentation-free factor analysis at submicron resolution | https://github.com/seqscope/ficture | custom (see LICENSE) | 2024, Nat Methods, doi:10.1038/s41592-024-02415-2 [verified] | 47*; 65 cit E | commit 2026-06-01; active |
| starfish | Python | Decoding pipeline library for image-based transcriptomics | https://github.com/spacetx/starfish | MIT | 2021, Journal of Open Source Software, doi:10.21105/joss.02440 [verified] | 252*; 48 cit C | rel 0.4.0 (2026-01-27); commit 2026-11-04; active |
| MERlin | Python | MERFISH decoding pipeline | https://github.com/emanuega/MERlin | MIT | unverified | 38* | commit 2020-04-20; dormant |
| PIPEFISH | WDL/Python | Pipeline for FISH-based spatial transcriptomics | https://github.com/hubmapconsortium/spatial-transcriptomics-pipeline | GPL-3.0 | 2023, Cell Genomics, doi:10.1016/j.xgen.2023.100384 [verified] | 31* | rel v3.4 (2024-04-25); commit 2024-04-25; dormant |
| ISTDECO | Python | In situ transcriptomics decoding by deconvolution | unverified |  | 2021, bioRxiv, doi:10.1101/2021.03.01.433040 [preprint] | 7 cit E |  |
| PoSTcode | Python | Probabilistic decoding of in situ sequencing barcodes | https://github.com/gerstung-lab/postcode | MIT | 2021, bioRxiv, doi:10.1101/2021.10.12.464086 [preprint] | 3*; 22 cit C | commit 2021-10-26; dormant |

### Registration and image processing (11)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| VALIS | Python | Rigid and non-rigid registration of whole-slide image series | https://github.com/MathOnco/valis | MIT | 2023, Nat Commun, doi:10.1038/s41467-023-40218-9 [verified] | 249*; 76 cit E | rel v1.2.0 (2025-06-25); commit 2025-06-24; slowing |
| ASHLAR | Python | Stitching and registration of cyclic multiplexed images | https://github.com/labsyspharm/ashlar | MIT | 2022, Bioinformatics, doi:10.1093/bioinformatics/btac544 [verified] | 185*; 140 cit E | rel v1.21.0b2 (2026-05-14); commit 2026-04-22; active |
| BigStitcher | Java | Registration and stitching of large multi-view microscopy | https://github.com/JaneliaSciComp/BigStitcher | GPL-2.0 | 2019, Nat Methods, doi:10.1038/s41592-019-0501-0 [verified] | 85*; 337 cit E | rel BigStitcher-3.1.2 (2026-11-16); commit 2026-11-16; active |
| elastix | C++ | Intensity-based image registration toolbox | https://github.com/SuperElastix/elastix | Apache-2.0 | 2010, IEEE Trans Med Imaging, doi:10.1109/tmi.2009.2035616 [verified] | 593*; 2837 cit E | rel 5.3.1 (2026-03-20); commit 2026-11-22; active |
| ANTs | C++ | Advanced normalisation and image registration | https://github.com/ANTsX/ANTs | Apache-2.0 | 2011, Neuroimage, doi:10.1016/j.neuroimage.2010.09.025 [verified] | 1514*; 4217 cit E | rel v2.6.5 (2026-01-14); commit 2026-11-19; active |
| wsireg | Python | Multimodal whole-slide registration | https://github.com/NHPatterson/wsireg | MIT | unverified | 106* | rel v0.3.10 (2024-07-04); commit 2024-07-04; dormant |
| palom | Python | Piecewise alignment for multiplexed whole slides | https://github.com/labsyspharm/palom | MIT | unverified | 68* | rel v2026.4.1 (2026-04-22); commit 2026-06-10; active |
| BaSiCPy | Python | Shading and background correction | https://github.com/peng-lab/BaSiCPy | MIT | 2017, Nat Commun, doi:10.1038/ncomms14836 [verified] | 107*; 328 cit E | rel v2.0.0 (2026-03-09); commit 2026-03-12; active |
| MCMICRO | Nextflow | End-to-end multiplexed tissue imaging pipeline | https://github.com/labsyspharm/mcmicro | MIT | 2022, Nat Methods, doi:10.1038/s41592-021-01308-y [verified] | 155*; 258 cit E | commit 2026-10-17; active |
| CellProfiler | Python | Modular image analysis pipelines | https://github.com/CellProfiler/CellProfiler | BSD-3-Clause | 2021, BMC Bioinformatics, doi:10.1186/s12859-021-04344-9 [verified] | 1144*; 1974 cit E | rel v4.2.9 (2026-11-23); commit 2026-11-17; active |
| ilastik | Python | Interactive machine-learning pixel classification | https://github.com/ilastik/ilastik | GPL-2.0 | 2019, Nat Methods, doi:10.1038/s41592-019-0582-9 [verified] | 419*; 2927 cit E | rel 1.5.0b1 (2026-11-03); commit 2026-11-23; active |

### Spot detection (7)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| Big-FISH | Python | smFISH spot detection and quantification | https://github.com/fish-quant/big-fish | BSD-3-Clause | 2022, RNA, doi:10.1261/rna.079073.121 [verified] | 91*; 178 cit E | rel 0.6.2 (2022-04-25); commit 2022-04-25; dormant |
| RS-FISH | Java | Radial-symmetry spot detection in large images | https://github.com/JaneliaSciComp/RS-FISH | GPL-2.0 | 2022, Nat Methods, doi:10.1038/s41592-022-01669-y [verified] | 55*; 93 cit E | rel Radial_SymmetryLocalizat (2025-02-04); commit 2025-02-04; slowing |
| Spotiflow | Python | Deep-learning subpixel spot detection | https://github.com/weigertlab/spotiflow | BSD-3-Clause | 2025, Nat Methods, doi:10.1038/s41592-025-02662-x [verified] | 149*; 24 cit E | rel 0.6.5 (2026-06-08); commit 2026-06-08; active |
| deepBlink | Python | Deep-learning detection of diffraction-limited spots | https://github.com/BBQuercus/deepBlink | custom (see LICENSE) | 2021, Nucleic Acids Res, doi:10.1093/nar/gkab546 [verified] | 39*; 45 cit E | rel v0.1.5 (2026-11-21); commit 2026-11-21; active |
| Polaris (deepcell-spots) | Python | Spot detection and barcode decoding | https://github.com/vanvalenlab/deepcell-spots | Apache-2.0 | 2024, Cell Syst, doi:10.1016/j.cels.2024.04.006 [verified] | 24*; 30 cit E | rel 0.4.2 (2024-03-15); commit 2026-06-04; active |
| trackpy | Python | Particle detection and tracking | https://github.com/soft-matter/trackpy | custom (see LICENSE) | unverified | 517* | rel v0.7 (2025-07-18); commit 2026-11-13; active |
| U-FISH | Python | Generalisable deep-learning FISH spot detection | https://github.com/u-science-lab/U-FISH | MIT | 2025, Genome Biology, doi:10.1186/s13059-025-03736-x [verified] | 35*; 19 cit C | rel 0.1.2 (2025-08-05); commit 2026-01-07; active |

### Cell segmentation (18)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| Cellpose | Python | Generalist cell and nucleus segmentation | https://github.com/MouseLand/cellpose | BSD-3-Clause | 2021, Nat Methods, doi:10.1038/s41592-020-01018-x [verified]; also Cellpose3 10.1038/s41592-025-02595-5; Cellpose-SAM preprint 10.1101/2025.04.28.651001 | 2458*; 4367 cit E | rel v4.2.1.1 (2026-06-14); commit 2026-06-14; active |
| StarDist | Python | Star-convex nucleus segmentation | https://github.com/stardist/stardist | BSD-3-Clause | 2018, Lecture Notes in Computer Science, doi:10.1007/978-3-030-00934-2_30 [verified] | 1297*; 1790 cit C | rel 0.9.2 (2025-12-15); commit 2026-02-14; active |
| Mesmer (DeepCell) | Python | Whole-cell and nuclear segmentation of tissue images | https://github.com/vanvalenlab/deepcell-tf | Apache-2.0 | 2022, Nat Biotechnol, doi:10.1038/s41587-021-01094-0 [verified] | 481*; 879 cit E | rel 0.12.10 (2024-08-08); commit 2026-06-04; active |
| Baysor | Julia | Transcript-based probabilistic segmentation | https://github.com/kharchenkolab/Baysor | MIT | 2022, Nat Biotechnol, doi:10.1038/s41587-021-01044-w [verified] | 220*; 456 cit E | rel cpp-0.9.0 (2026-10-02); commit 2026-10-02; active |
| Proseg | Rust | Transcript-based segmentation by cell simulation | https://github.com/dcjones/proseg | GPL-3.0 | 2025, Nat Methods, doi:10.1038/s41592-025-02697-0 [verified] | 198*; 59 cit E | rel v3.2.0 (2026-07-30); commit 2026-07-30; active |
| Segger | Python | Graph neural network transcript-to-cell assignment | https://github.com/EliHei2/segger_dev | MIT | 2025, bioRxiv, doi:10.1101/2025.03.14.643160 [preprint] | 91*; 0 cit E | rel v0.1.0 (2024-09-26); commit 2026-03-11; active |
| BIDCell | Python | Self-supervised subcellular segmentation | https://github.com/SydneyBioX/BIDCell | custom (see LICENSE) | 2024, Nat Commun, doi:10.1038/s41467-023-44560-w [verified] | 51*; 86 cit E | rel v1.0.3 (2023-11-04); commit 2024-07-16; dormant |
| SCS | Python | Transformer segmentation for high-resolution sequencing data | https://github.com/chenhcs/SCS | MIT | 2023, Nat Methods, doi:10.1038/s41592-023-01939-3 [verified] | 71*; 105 cit E | commit 2023-10-01; dormant |
| JSTA | Python | Joint segmentation and cell type annotation | https://github.com/wollmanlab/JSTA | none found | 2021, Molecular Systems Biology, doi:10.15252/msb.202010108 [verified] | 15*; 106 cit C | commit 2022-02-28; dormant |
| pciSeq | Python | Probabilistic cell typing of in situ sequencing data | https://github.com/acycliq/pciSeq | MIT | 2020, Nat Methods, doi:10.1038/s41592-019-0631-4 [verified] | 26*; 219 cit E | rel v0.1.2 (2026-11-08); commit 2025-01-13; slowing |
| ComSeg | Python | Transcript graph segmentation | https://github.com/fish-quant/ComSeg | MIT | 2024, Communications Biology, doi:10.1038/s42003-024-06480-3 [verified] | 25* | commit 2025-02-06; slowing |
| UCS | Python | Unified segmentation for subcellular spatial data | https://github.com/YangLabHKUST/UCS | MIT | 2025, Small Methods, doi:10.1002/smtd.202400975 [verified] | 10*; 10 cit E | commit 2025-05-22; slowing |
| CellSAM | Python | Foundation-model cell segmentation | https://github.com/vanvalenlab/cellSAM | Apache-2.0 | 2025, Nat Methods, doi:10.1038/s41592-025-02879-w [verified] | 222*; 64 cit E | commit 2026-06-04; active |
| micro-sam | Python | Segment Anything for microscopy | https://github.com/computational-cell-analytics/micro-sam | MIT | 2025, Nat Methods, doi:10.1038/s41592-024-02580-4 [verified] | 782*; 189 cit E | rel v2.0.1 (2026-11-19); commit 2026-11-23; active |
| InstanSeg | Python/Java | Embedding-based cell and nucleus segmentation | https://github.com/instanseg/instanseg | Apache-2.0 | 2024, arXiv, doi:10.48550/arXiv.2408.15954 [preprint] | 254* | rel v0.1.2 (2026-09-29); commit 2026-09-29; active |
| HoVer-Net | Python | Nucleus segmentation and classification in H&E | https://github.com/vqdang/hover_net | MIT | 2019, Med Image Anal, doi:10.1016/j.media.2019.101563 [verified] | 759*; 728 cit E | commit 2023-10-27; dormant |
| CellViT | Python | Vision-transformer nucleus segmentation in H&E | https://github.com/TIO-IKIM/CellViT | mixed, per component | 2024, Med Image Anal, doi:10.1016/j.media.2024.103143 [verified] | 400*; 166 cit E | commit 2025-07-23; slowing |
| Nimbus | Python | Marker positivity calling in multiplexed images | https://github.com/angelolab/Nimbus-Inference | MIT | 2025, Nat Methods, doi:10.1038/s41592-025-02826-9 [verified] | 45*; 26 cit E | rel v0.0.5 (2026-01-06); commit 2026-06-03; active |

### QC, normalisation, batch correction, denoising (11)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| SpotSweeper | R | Spatially aware quality control | https://github.com/MicTott/SpotSweeper | MIT | 2025, Nat Methods, doi:10.1038/s41592-025-02713-3 [verified] | 18*; 44 cit E | Bioc 1.8.0; commit 2026-10-16; active |
| SpotClean | R | Corrects spot swapping contamination | https://github.com/zijianni/SpotClean | GPL-3 (DESCRIPTION) | 2022, Nat Commun, doi:10.1038/s41467-022-30587-y [verified] | 40*; 91 cit E | rel NComm (2022-04-22); commit 2024-06-08; dormant |
| sctransform | R | Regularised negative binomial normalisation | https://github.com/satijalab/sctransform | GPL-3.0 | 2019, Genome Biol, doi:10.1186/s13059-019-1874-1 [verified] | 273*; 4336 cit E | CRAN 0.4.3 (2026-01-10); commit 2026-01-10; active |
| SpaNorm | R | Spatially aware normalisation | https://github.com/BhuvaLab/SpaNorm | GPL-3.0 | 2025, Genome Biol, doi:10.1186/s13059-025-03565-y [verified] | 22*; 23 cit E | commit 2026-11-05; active |
| Harmony | R/C++ | Embedding-space batch integration | https://github.com/immunogenomics/harmony | GPL-3 (CRAN) | 2019, Nat Methods, doi:10.1038/s41592-019-0619-0 [verified] | 676*; 10587 cit E | CRAN 2.0.5 (2026-06-12); commit 2026-10-15; active |
| scvi-tools | Python | Deep probabilistic models for integration, annotation and spatial tasks | https://github.com/scverse/scvi-tools | BSD-3-Clause | 2022, Nat Biotechnol, doi:10.1038/s41587-021-01206-w [verified] | 1737*; 910 cit E | rel 1.5.2 (2026-10-28); commit 2026-11-23; active |
| ResolVI | Python | Noise and bias correction for imaging spatial data (in scvi-tools) | https://github.com/scverse/scvi-tools | BSD-3-Clause | 2026, Nat Methods, doi:10.1038/s41592-026-03212-9 [verified] | 1737*; 5 cit E | rel 1.5.2 (2026-10-28); commit 2026-11-23; active |
| PRECAST | R | Joint embedding, clustering and alignment across slices | https://github.com/feiyoung/PRECAST | GPL-3.0 | 2023, Nat Commun, doi:10.1038/s41467-023-35947-w [verified] | 18*; 113 cit E | rel v1.3.0 (2022-12-09); commit 2025-12-15; active |
| SPLIT | R | Purifies mixed signal in imaging transcriptomics | https://github.com/bdsc-tds/SPLIT | GPL-3.0 | 2026, Nat Methods, doi:10.1038/s41592-026-03089-8 [verified] | 73*; 33 cit E | rel v0.3.0 (2026-06-29); commit 2026-06-29; active |
| ovrlpy | Python | Detects vertical signal overlap in imaging data | https://github.com/HiDiHlabs/ovrl.py | custom (see LICENSE) | 2026, Nature Biotechnology, doi:10.1038/s41587-026-03004-8 [verified] | 40*; 8 cit C | rel 1.2.1 (2026-09-26); commit 2026-10-06; active |
| SpaGE | Python | Imputes unmeasured genes from scRNA-seq | https://github.com/tabdelaal/SpaGE | MIT | 2020, Nucleic Acids Res, doi:10.1093/nar/gkaa740 [verified] | 44*; 189 cit E | commit 2022-09-22; dormant |

### Clustering and spatial domains (16)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| BayesSpace | R | Bayesian domain clustering and resolution enhancement | https://github.com/edward130603/BayesSpace | MIT | 2021, Nat Biotechnol, doi:10.1038/s41587-021-00935-2 [verified] | 192*; 956 cit E | Bioc 1.22.0; commit 2026-01-08; active |
| SpaGCN | Python | Graph convolutional domains and SVGs | https://github.com/jianhuupenn/SpaGCN | MIT | 2021, Nat Methods, doi:10.1038/s41592-021-01255-8 [verified] | 265*; 1051 cit E | commit 2026-02-09; active |
| STAGATE | Python | Graph attention autoencoder for domains | https://github.com/zhanglabtools/STAGATE | MIT | 2022, Nat Commun, doi:10.1038/s41467-022-29439-6 [verified] | 90*; 617 cit E | commit 2022-03-05; dormant |
| GraphST | Python | Contrastive clustering, integration and deconvolution | https://github.com/JinmiaoChenLab/GraphST | AGPL-3.0 | 2023, Nat Commun, doi:10.1038/s41467-023-36796-3 [verified] | 165*; 537 cit E | rel V1.0.0 (2022-07-28); commit 2024-03-19; dormant |
| BANKSY | R/Python | Neighbourhood-augmented cell typing and domain segmentation | https://github.com/prabhakarlab/Banksy | academic MIT; commercial use restricted | 2024, Nat Genet, doi:10.1038/s41588-024-01664-3 [verified] | 172*; 328 cit E | Bioc 1.8.1; commit 2026-10-28; active |
| SEDR | Python | Deep autoencoder spatial embedding | https://github.com/JinmiaoChenLab/SEDR | MIT | 2024, Genome Med, doi:10.1186/s13073-024-01283-x [verified] | 73*; 325 cit E | commit 2024-11-06; dormant |
| DeepST | Python | Deep-learning domain identification | https://github.com/JiangBioLab/DeepST | MIT | 2022, Nucleic Acids Res, doi:10.1093/nar/gkac901 [verified] | 92*; 278 cit E | commit 2025-05-29; slowing |
| CellCharter | Python | Niche and domain discovery across samples | https://github.com/CSOgroup/cellcharter | BSD-3-Clause | 2024, Nat Genet, doi:10.1038/s41588-023-01588-4 [verified] | 206*; 245 cit E | rel v0.3.9 (2026-11-05); commit 2026-11-06; active |
| Novae | Python | Graph foundation model for spatial domains | https://github.com/prism-oncology/novae | BSD-3-Clause | 2025, Nat Methods, doi:10.1038/s41592-025-02899-6 [verified] | 167*; 49 cit E | rel v1.1.3 (2026-11-06); commit 2026-11-06; active |
| SpatialPCA | R | Spatially aware dimension reduction | https://github.com/shangll123/SpatialPCA | GPL (>= 3) (DESCRIPTION) | 2022, Nat Commun, doi:10.1038/s41467-022-34879-1 [verified] | 71*; 242 cit E | rel v1.3.0 (2022-10-09); commit 2025-03-18; slowing |
| DR.SC | R | Joint dimension reduction and spatial clustering | https://github.com/feiyoung/DR.SC | GPL-3 (DESCRIPTION) | 2022, Nucleic Acids Res, doi:10.1093/nar/gkac219 [verified] | 6*; 79 cit E | commit 2025-12-14; active |
| conST | Python | Contrastive multimodal clustering | https://github.com/ys-zong/conST | MIT | 2022, bioRxiv, doi:10.1101/2022.01.14.476408 [preprint] | 30*; 37 cit E | commit 2024-02-16; dormant |
| BASS | R | Multi-sample cell type and domain analysis | https://github.com/zhengli09/BASS | GPL-3.0 | 2022, Genome Biol, doi:10.1186/s13059-022-02734-7 [verified] | 34*; 154 cit E | commit 2025-05-04; slowing |
| IRIS | R | Reference-informed domain detection | https://github.com/YMa-lab/IRIS | GPL-3.0 | 2024, Nat Methods, doi:10.1038/s41592-024-02284-9 [verified] | 50*; 83 cit E | commit 2026-02-19; active |
| GASTON | Python | Topographic maps of tissue expression | https://github.com/raphael-group/GASTON | BSD-3-Clause | 2025, Nat Methods, doi:10.1038/s41592-024-02503-3 [verified] | 77*; 61 cit E | rel bugfix2 (2025-06-16); commit 2025-12-01; active |
| SPACEL | Python | Deconvolution, domains and 3D stacking suite | https://github.com/QuKunLab/SPACEL | none found | 2023, Nat Commun, doi:10.1038/s41467-023-43220-3 [verified] | 66*; 116 cit E | rel v1.1.2 (2023-10-09); commit 2024-07-23; dormant |

### Cell typing and mapping (11)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| RCTD / spacexr | R | Cell type decomposition and annotation | https://github.com/dmcable/spacexr | GPL-3.0 | 2022, Nat Biotechnol, doi:10.1038/s41587-021-00830-w [verified] | 496*; 1539 cit E | Bioc 1.4.0; commit 2026-11-05; active |
| Tangram | Python | Maps single cells onto spatial data | https://github.com/broadinstitute/Tangram | BSD-3-Clause | 2021, Nat Methods, doi:10.1038/s41592-021-01264-7 [verified] | 377*; 959 cit E | rel 1.0.4 (2023-02-09); commit 2025-07-01; slowing |
| SingleR | R | Reference-based cell type annotation | https://github.com/SingleR-inc/SingleR | GPL-3.0 | 2019, Nat Immunol, doi:10.1038/s41590-018-0276-y [verified] | 207*; 4687 cit E | Bioc 2.14.2; commit 2026-09-10; active |
| CellTypist | Python | Logistic-regression automated annotation | https://github.com/Teichlab/celltypist | MIT | 2022, Science, doi:10.1126/science.abl5197 [verified] | 519*; 1254 cit E | rel 1.7.1 (2025-06-25); commit 2025-06-25; slowing |
| InSituType | R | Likelihood cell typing for imaging spatial data | https://github.com/Nanostring-Biostats/InSituType | NanoString non-commercial | 2022, bioRxiv, doi:10.1101/2022.10.19.512902 [preprint] | 57*; 36 cit E | rel v2.0 (2024-08-19); commit 2025-05-19; slowing |
| CytoSPACE | Python/R | Optimal assignment of single cells to spots | https://github.com/digitalcytometry/cytospace | Stanford non-commercial | 2023, Nat Biotechnol, doi:10.1038/s41587-023-01697-9 [verified] | 154*; 202 cit E | rel v1.1.0 (2024-04-11); commit 2025-02-20; slowing |
| TACCO | Python | Optimal-transport annotation transfer | https://github.com/simonwm/tacco | BSD-3-Clause | 2023, Nat Biotechnol, doi:10.1038/s41587-023-01657-3 [verified] | 70*; 110 cit E | rel v0.5.0 (2026-04-21); commit 2026-04-21; active |
| Astir | Python | Marker-based typing for multiplexed imaging | https://github.com/camlab-bioml/astir | GPL-2.0 | 2021, Cell Syst, doi:10.1016/j.cels.2021.08.012 [verified] | 62*; 88 cit E | commit 2026-09-02; active |
| CELESTA | R | Unsupervised typing for multiplexed imaging | https://github.com/plevritis-lab/CELESTA | Apache-2.0 | 2022, Nat Methods, doi:10.1038/s41592-022-01498-z [verified] | 41*; 134 cit E | commit 2023-01-21; dormant |
| STELLAR | Python | Geometric deep learning annotation | https://github.com/snap-stanford/stellar | MIT | 2022, Nat Methods, doi:10.1038/s41592-022-01651-8 [verified] | 73*; 144 cit E | commit 2023-01-18; dormant |
| moscot | Python | Optimal transport mapping across space and time | https://github.com/theislab/moscot | BSD-3-Clause | 2025, Nature, doi:10.1038/s41586-024-08453-2 [verified] | 221*; 208 cit E | rel v0.5.2 (2026-08-25); commit 2026-10-14; active |

### Deconvolution (11)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| cell2location | Python | Bayesian cell type abundance mapping | https://github.com/BayraktarLab/cell2location | Apache-2.0 | 2022, Nat Biotechnol, doi:10.1038/s41587-021-01139-4 [verified] | 468*; 1352 cit E | rel v0.1.5 (2025-09-24); commit 2026-02-22; active |
| CARD | R | Spatially informed deconvolution | https://github.com/YMa-lab/CARD | GPL-3.0 | 2022, Nat Biotechnol, doi:10.1038/s41587-022-01273-7 [verified] | 138*; 462 cit E | commit 2024-02-11; dormant |
| DestVI | Python | Multi-resolution deconvolution (in scvi-tools) | https://github.com/scverse/scvi-tools | BSD-3-Clause | 2022, Nat Biotechnol, doi:10.1038/s41587-022-01272-8 [verified] | 1737*; 232 cit E | rel 1.5.2 (2026-10-28); commit 2026-11-23; active |
| SPOTlight | R | Seeded NMF deconvolution | https://github.com/MarcElosua/SPOTlight | GPL-3.0 | 2021, Nucleic Acids Res, doi:10.1093/nar/gkab043 [verified] | 217*; 692 cit E | Bioc 1.16.0; commit 2025-10-20; slowing |
| stereoscope | Python | Probabilistic single-cell-based deconvolution | https://github.com/almaan/stereoscope | MIT | 2020, Commun Biol, doi:10.1038/s42003-020-01247-y [verified] | 104*; 419 cit E | rel v_03 (2020-07-27); commit 2026-04-25; active |
| SpatialDWLS | R | Weighted least squares deconvolution (in Giotto) | https://github.com/giotto-suite/Giotto | MIT | 2021, Genome Biol, doi:10.1186/s13059-021-02362-7 [verified] | 396*; 291 cit E | rel v4.2.3 (2026-06-02); commit 2026-08-26; active |
| STdeconvolve | R | Reference-free topic-model deconvolution | https://github.com/JEFworks-Lab/STdeconvolve | GPL-3 (DESCRIPTION) | 2022, Nat Commun, doi:10.1038/s41467-022-30033-z [verified] | 162*; 227 cit E | commit 2025-08-03; slowing |
| DSTG | Python/R | Graph neural network deconvolution | https://github.com/Su-informatics-lab/DSTG | MIT | 2021, Brief Bioinform, doi:10.1093/bib/bbaa414 [verified] | 40*; 196 cit E | commit 2022-08-11; dormant |
| SpatialDecon | R | Log-normal deconvolution for GeoMx and spatial data | https://github.com/Nanostring-Biostats/SpatialDecon | MIT | 2022, Nat Commun, doi:10.1038/s41467-022-28020-5 [verified] | 45*; 281 cit E | Bioc 1.22.0; commit 2026-02-05; active |
| Redeconve | R | Single-cell resolution deconvolution | https://github.com/ZxZhou4150/Redeconve | MIT | 2023, Nat Commun, doi:10.1038/s41467-023-43600-9 [verified] | 23*; 75 cit E | rel v1.1.2 (2024-06-07); commit 2026-03-25; active |
| SpatialScope | Python | Deep generative integration to single-cell resolution | https://github.com/YangLabHKUST/SpatialScope | GPL-3.0 | 2023, Nat Commun, doi:10.1038/s41467-023-43629-w [verified] | 84*; 135 cit E | rel v1.0.0 (2023-10-13); commit 2024-05-24; dormant |

### Spatially variable genes (10)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| SpatialDE | Python | Gaussian process test for spatial genes | https://github.com/Teichlab/SpatialDE | MIT | 2018, Nat Methods, doi:10.1038/nmeth.4636 [verified] | 193*; 671 cit E | rel 1.1.0 (2018-09-09); commit 2022-10-19; dormant |
| SPARK / SPARK-X | R | Parametric and non-parametric SVG tests | https://github.com/xzhoulab/SPARK | GPL-3.0 | 2021, Genome Biol, doi:10.1186/s13059-021-02404-0 [verified] | 68*; 237 cit E | commit 2022-11-17; dormant |
| nnSVG | R | Nearest-neighbour Gaussian process SVGs | https://github.com/lmweber/nnSVG | MIT | 2023, Nat Commun, doi:10.1038/s41467-023-39748-z [verified] | 25*; 148 cit E | Bioc 1.16.1; commit 2026-07-14; active |
| trendsceek | R | Marked point process SVG detection | https://github.com/edsgard/trendsceek | GPL-3 (DESCRIPTION) | 2018, Nat Methods, doi:10.1038/nmeth.4634 [verified] | 52*; 302 cit E | commit 2018-03-20; dormant |
| Hotspot | Python | Autocorrelated genes and gene modules | https://github.com/YosefLab/Hotspot | MIT | 2021, Cell Syst, doi:10.1016/j.cels.2021.04.005 [verified] | 171*; 249 cit E | rel v1.1.3 (2025-04-19); commit 2026-11-12; active |
| SOMDE | Python | Self-organising map SVG detection | https://github.com/WhirlFirst/somde | MIT | 2021, Bioinformatics, doi:10.1093/bioinformatics/btab471 [verified] | 6*; 79 cit E | commit 2021-10-15; dormant |
| MERINGUE | R | Density-agnostic spatial autocorrelation | https://github.com/JEFworks-Lab/MERINGUE | GPL-3.0 | 2021, Genome Res, doi:10.1101/gr.271288.120 [verified] | 102*; 197 cit E | commit 2026-04-30; active |
| C-SIDE (in spacexr) | R | Cell-type-specific differential expression | https://github.com/dmcable/spacexr | GPL-3.0 | 2022, Nat Methods, doi:10.1038/s41592-022-01575-3 [verified] | 496*; 185 cit E | Bioc 1.4.0; commit 2026-11-05; active |
| SpaceMarkers | R | Genes associated with cell-pattern interactions | https://github.com/DeshpandeLab/SpaceMarkers | MIT | 2023, Cell Syst, doi:10.1016/j.cels.2023.07.006 [verified] | 9*; 7 cit E | rel v0.81 (2023-02-08); commit 2026-11-20; active |
| sepal | Python | Diffusion-based SVG ranking | https://github.com/almaan/sepal | MIT | 2021, Bioinformatics, doi:10.1093/bioinformatics/btab164 [verified] | 9*; 60 cit E | rel v1.0.0 (2021-03-02); commit 2021-05-03; dormant |

### Spatial statistics, niches, neighbourhoods (14)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| spatstat | R | Spatial point pattern analysis | https://github.com/spatstat/spatstat | GPL (>=2) (CRAN) | unverified | 210* | CRAN 3.6-3 (2026-09-28); commit 2026-09-28; active |
| PySAL esda | Python | Spatial autocorrelation statistics | https://github.com/pysal/esda | BSD-3-Clause | 2007, Review of Regional Studies, doi:10.52324/001c.8285 [verified] | 263*; 148 cit C | rel v2.10.0 (2026-06-19); commit 2026-11-24; active |
| lisaClust | R | Clustering of local indicators of spatial association | https://github.com/SydneyBioX/lisaClust | GPL (>=2) (DESCRIPTION) | 2023, Cytometry A, doi:10.1002/cyto.a.24729 [verified] | 4*; 38 cit E | commit 2026-10-27; active |
| spicyR | R | Differential cell-cell localisation testing | https://github.com/SydneyBioX/spicyR | GPL (>=2) (DESCRIPTION) | 2022, Bioinformatics, doi:10.1093/bioinformatics/btac268 [verified] | 12*; 62 cit E | commit 2026-11-24; active |
| imcRtools | R | IMC data handling and spatial interaction analysis | https://github.com/BodenmillerGroup/imcRtools | GPL-3 (DESCRIPTION) | 2023, Nat Protoc, doi:10.1038/s41596-023-00881-0 [verified] | 33*; 308 cit E | Bioc 1.18.1; commit 2026-10-06; active |
| mistyR | R | Multiview modelling of intra and intercellular relations | https://github.com/saezlab/mistyR | GPL-3.0 | 2022, Genome Biol, doi:10.1186/s13059-022-02663-5 [verified] | 76*; 280 cit E | rel v1.16.0 (2025-06-06); commit 2026-01-15; active |
| Monkeybread | Python | Cellular niche analysis | https://github.com/immunitastx/monkeybread | MIT | unverified | 39* | rel v1.0.3 (2023-08-23); commit 2024-11-18; dormant |
| NicheCompass | Python | Graph model of signalling-based niches | https://github.com/Lotfollahi-lab/nichecompass | BSD-3-Clause | 2025, Nat Genet, doi:10.1038/s41588-025-02120-6 [verified] | 136*; 88 cit E | rel 1.0.0 (2026-11-04); commit 2026-05-15; active |
| UTAG | Python | Unsupervised discovery of tissue architecture | https://github.com/ElementoLab/utag | GPL-3.0 | 2022, Nat Methods, doi:10.1038/s41592-022-01657-2 [verified] | 44*; 115 cit E | rel 0.1.0 (2022-03-23); commit 2026-01-28; active |
| histoCAT | MATLAB | Interactive multiplexed image cytometry analysis | https://github.com/BodenmillerGroup/histoCAT | AGPL-3.0 | 2017, Nat Methods, doi:10.1038/nmeth.4391 [verified] | 5*; 645 cit E | commit 2025-10-28; slowing |
| SPIAT | R | Spatial image analysis of tissues | https://github.com/TrigosTeam/SPIAT | Artistic-2.0 | 2023, Nat Commun, doi:10.1038/s41467-023-37822-0 [verified] | 30*; 128 cit E | rel v1.0.6 (2023-04-23); commit 2026-01-31; active |
| Bento | Python | Subcellular spatial analysis | https://github.com/ckmah/bento-tools | none found | 2024, Genome Biol, doi:10.1186/s13059-024-03217-7 [verified] | 60 cit E | commit 2026-10-19; active |
| SpatialCorr | Python | Spatially varying gene correlation | https://github.com/mbernste/SpatialCorr | MIT | 2022, Cell Rep Methods, doi:10.1016/j.crmeth.2022.100369 [verified] | 19*; 23 cit E | rel v1.1.1 (2024-01-02); commit 2024-01-02; dormant |
| Starfysh | Python | Histology-aware deconvolution and hub discovery | https://github.com/azizilab/starfysh | BSD-3-Clause | 2025, Nat Biotechnol, doi:10.1038/s41587-024-02173-8 [verified] | 136*; 78 cit E | rel v1.2.0 (2024-01-05); commit 2025-05-29; slowing |

### Cell-cell communication (11)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| CellChat | R | Ligand-receptor communication including spatial mode | https://github.com/jinworks/CellChat | GPL-3.0 | 2021, Nat Commun, doi:10.1038/s41467-021-21246-9 [verified]; also protocol 10.1038/s41596-024-01045-4 (1583 cit E) | 695*; 7585 cit E | rel v2.1.2 (2025-04-16); commit 2026-03-04; active |
| CellPhoneDB | Python | Curated ligand-receptor database and tests | https://github.com/ventolab/CellphoneDB | MIT | 2020, Nat Protoc, doi:10.1038/s41596-020-0292-x [verified] | 493*; 3182 cit E | rel v5.0.1 (2024-06-24); commit 2025-06-06; slowing |
| NicheNet | R | Links ligands to target-gene responses | https://github.com/saeyslab/nichenetr | GPL-3 (DESCRIPTION) | 2020, Nat Methods, doi:10.1038/s41592-019-0667-5 [verified] | 693*; 2142 cit E | rel v2.2.0 (2024-09-05); commit 2026-06-01; active |
| LIANA+ | Python | Meta-framework for communication inference | https://github.com/scverse/liana | BSD-3-Clause | 2024, Nat Cell Biol, doi:10.1038/s41556-024-01469-w [verified] | 328*; 319 cit E | rel v2.1.2 (2026-11-24); commit 2026-11-24; active |
| COMMOT | Python | Optimal-transport spatial communication | https://github.com/zcang/COMMOT | MIT | 2023, Nat Methods, doi:10.1038/s41592-022-01728-4 [verified] | 153*; 424 cit E | commit 2026-06-25; active |
| SpatialDM | Python | Spatial co-expression test for ligand-receptor pairs | https://github.com/StatBiomed/SpatialDM | Apache-2.0 | 2023, Nat Commun, doi:10.1038/s41467-023-39608-w [verified] | 35*; 111 cit E | rel v1.0.0 (2022-08-09); commit 2025-07-16; slowing |
| NCEM | Python | Node-centric expression modelling | https://github.com/theislab/ncem | BSD-3-Clause | 2023, Nat Biotechnol, doi:10.1038/s41587-022-01467-z [verified] | 121*; 208 cit E | rel 0.1.5 (2023-06-27); commit 2023-06-27; dormant |
| SpaTalk | R | Knowledge-graph spatial communication | https://github.com/ZJUFanLab/SpaTalk | GPL-3.0 | 2022, Nat Commun, doi:10.1038/s41467-022-32111-8 [verified] | 80*; 168 cit E | rel version1.0 (2022-07-08); commit 2025-01-17; slowing |
| CellNEST | Python | Attention-based relay network detection | https://github.com/schwartzlab-methods/CellNEST | GPL-3.0 | 2025, Nat Methods, doi:10.1038/s41592-025-02721-3 [verified] | 72*; 35 cit E | rel v1.0.0 (2024-06-14); commit 2026-06-23; active |
| DeepTalk | Python | Graph attention communication inference | https://github.com/JiangBioLab/DeepTalk | MIT | 2024, Nat Commun, doi:10.1038/s41467-024-51329-2 [verified] | 32*; 86 cit E | rel DeepTalk (2024-07-08); commit 2024-09-06; dormant |
| CytoSignal | R | Cellular-resolution signalling locations and dynamics | https://github.com/welch-lab/cytosignal | GPL (>= 3) (DESCRIPTION) | 2026, Nat Genet, doi:10.1038/s41588-026-02624-9 [verified] | 39*; 21 cit E | rel v0.5.0 (2026-04-22); commit 2026-06-15; active |

### Alignment and 3D (11)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| PASTE | Python | Optimal-transport slice alignment and stacking | https://github.com/raphael-group/paste | BSD-3-Clause | 2022, Nat Methods, doi:10.1038/s41592-022-01459-6 [verified] | 106*; 282 cit E | rel v1.4.0 (2023-05-26); commit 2025-02-26; slowing |
| PASTE2 | Python | Partial alignment of slices | https://github.com/raphael-group/paste2 | BSD-3-Clause | 2023, Genome Res, doi:10.1101/gr.277670.123 [verified] | 44*; 92 cit E | commit 2025-03-02; slowing |
| STalign | Python | Diffeomorphic alignment of spatial data | https://github.com/JEFworks-Lab/STalign | GPL-3.0 | 2023, Nat Commun, doi:10.1038/s41467-023-43915-7 [verified] | 116*; 155 cit E | rel v1.0.1 (2023-11-20); commit 2026-10-16; active |
| GPSA | Python | Gaussian process common coordinate alignment | https://github.com/andrewcharlesjones/spatial-alignment | MIT | 2023, Nat Methods, doi:10.1038/s41592-023-01972-2 [verified] | 32*; 88 cit E | rel v0.8 (2022-12-14); commit 2022-12-14; dormant |
| STAligner | Python | Graph attention integration of multiple slices | https://github.com/zhoux85/STAligner | MIT | 2023, Nat Comput Sci, doi:10.1038/s43588-023-00528-w [verified] | 52*; 119 cit E | commit 2024-04-08; dormant |
| SLAT | Python | Graph alignment of heterogeneous slices | https://github.com/gao-lab/SLAT | MIT | 2023, Nat Commun, doi:10.1038/s41467-023-43105-5 [verified] | 95*; 100 cit E | rel v0.3.0 (2024-12-20); commit 2024-12-20; slowing |
| Spateo | Python | 3D spatiotemporal modelling | https://github.com/aristoteleo/spateo-release | BSD-2-Clause | 2025, Cell, doi:10.1016/j.cell.2025.02.026 [verified] | 346*; 8 cit E | rel v1.1.0 (2024-09-18); commit 2026-02-25; active |
| CAST | Python | Search and match across spatial samples | https://github.com/wanglab-broad/CAST | MIT | 2024, Nat Methods, doi:10.1038/s41592-024-02410-7 [verified] | 44*; 45 cit E | commit 2024-10-26; dormant |
| Open-ST | Python | Open sequencing-based method and 3D reconstruction software | https://github.com/rajewsky-lab/openst | custom (see LICENSE) | 2024, Cell, doi:10.1016/j.cell.2024.05.055 [verified] | 116*; 221 cit E | rel v0.2.3 (2024-11-21); commit 2025-07-04; slowing |
| SANTO | Python | Coarse-to-fine alignment and stitching | https://github.com/leihouyeung/SANTO | MIT | 2024, Nat Commun, doi:10.1038/s41467-024-50308-x [verified] | 16*; 35 cit E | rel v1.0 (2024-06-27); commit 2024-04-03; dormant |
| STitch3D | Python | 3D reconstruction with joint domains and deconvolution | https://github.com/YangLabHKUST/STitch3D | MIT | 2023, Nature Machine Intelligence, doi:10.1038/s42256-023-00734-1 [verified] | 75*; 95 cit C | rel v1.0.3 (2023-09-02); commit 2023-11-20; dormant |

### Multi-omics integration (10)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| SpatialGlue | Python | Graph attention integration of spatial multi-omics | https://github.com/JinmiaoChenLab/SpatialGlue | AGPL-3.0 | 2024, Nat Methods, doi:10.1038/s41592-024-02316-4 [verified] | 94*; 180 cit E | rel v1.0.0 (2023-04-24); commit 2024-06-24; dormant |
| MOFA2 / MEFISTO | R/Python | Factor analysis with spatial or temporal covariates | https://github.com/bioFAM/MOFA2 | LGPL-3.0 (repo) | 2022, Nat Methods, doi:10.1038/s41592-021-01343-9 [verified] | 432*; 177 cit E | Bioc 1.22.1; commit 2026-11-19; active |
| totalVI | Python | Joint RNA and protein model (in scvi-tools) | https://github.com/scverse/scvi-tools | BSD-3-Clause | 2021, Nat Methods, doi:10.1038/s41592-020-01050-x [verified] | 1737*; 568 cit E | rel 1.5.2 (2026-10-28); commit 2026-11-23; active |
| MultiVI | Python | Joint RNA and chromatin model (in scvi-tools) | https://github.com/scverse/scvi-tools | BSD-3-Clause | 2023, Nat Methods, doi:10.1038/s41592-023-01909-9 [verified] | 1737*; 312 cit E | rel 1.5.2 (2026-10-28); commit 2026-11-23; active |
| GLUE | Python | Graph-linked unpaired multi-omics integration | https://github.com/gao-lab/GLUE | MIT | 2022, Nat Biotechnol, doi:10.1038/s41587-022-01284-4 [verified] | 489*; 461 cit E | rel v0.5.2 (2026-11-03); commit 2026-11-03; active |
| MaxFuse | Python | Matching across weakly linked modalities | https://github.com/shuxiaoc/maxfuse | custom (see LICENSE) | 2024, Nat Biotechnol, doi:10.1038/s41587-023-01935-0 [verified] | 63*; 137 cit E | commit 2026-01-09; active |
| MISO | Python | Multimodal spatial omics integration | https://github.com/kpcoleman/miso | custom (see LICENSE) | 2025, Nat Methods, doi:10.1038/s41592-024-02574-2 [verified] | 39*; 98 cit E | commit 2025-01-17; slowing |
| SMOPCA | Python | Spatially aware multi-omics dimension reduction | https://github.com/cmhimself/SMOPCA | none found | 2025, Genome Biol, doi:10.1186/s13059-025-03576-9 [verified] | 3*; 4 cit E | commit 2025-04-10; slowing |
| MAGPIE | Python/R | Co-registration of MSI and spatial transcriptomics | https://github.com/Core-Bioinformatics/magpie | none found | 2026, Nature Communications, doi:10.1038/s41467-025-68003-w [verified] | 16*; 17 cit C | rel v1.0.0 (2026-03-24); commit 2026-01-08; active |
| SpaMTP | R | Integrated spatial metabolomics and transcriptomics | https://github.com/GenomicsMachineLearning/SpaMTP | MIT | 2026, Nature Methods, doi:10.1038/s41592-026-03140-8 [verified] | 45*; 7 cit E | commit 2026-09-19; active |

### Histology and foundation models (18)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| TIAToolbox | Python | Computational pathology toolbox | https://github.com/TissueImageAnalytics/tiatoolbox | BSD-3-Clause | 2022, Commun Med (Lond), doi:10.1038/s43856-022-00186-5 [verified] | 568*; 98 cit E | rel v2.1.3 (2026-07-21); commit 2026-11-13; active |
| CLAM | Python | Weakly supervised whole-slide analysis and tiling | https://github.com/mahmoodlab/CLAM | GPL-3.0 | 2021, Nat Biomed Eng, doi:10.1038/s41551-020-00682-w [verified] | 1778*; 1319 cit E | commit 2025-04-14; slowing |
| LazySlide | Python | scverse-compatible whole-slide analysis | https://github.com/rendeirolab/LazySlide | MIT | 2026, Nat Methods, doi:10.1038/s41592-026-03044-7 [verified] | 333*; 6 cit E | rel v0.13.0 (2026-10-02); commit 2026-10-06; active |
| UNI | Python | Pathology image foundation model | https://github.com/mahmoodlab/UNI | CC-BY-NC-ND-4.0 | 2024, Nat Med, doi:10.1038/s41591-024-02857-3 [verified] | 800*; 1176 cit E | commit 2025-03-26; slowing |
| CONCH | Python | Vision-language pathology foundation model | https://github.com/mahmoodlab/CONCH | CC-BY-NC-ND-4.0 | 2024, Nat Med, doi:10.1038/s41591-024-02856-4 [verified] | 542*; 710 cit E | commit 2025-03-26; slowing |
| Prov-GigaPath | Python | Whole-slide foundation model | https://github.com/prov-gigapath/prov-gigapath | Apache-2.0 | 2024, Nature, doi:10.1038/s41586-024-07441-w [verified] | 646*; 713 cit E | commit 2026-08-07; active |
| Virchow / Virchow2 | Python | Pathology foundation model (gated weights) | https://huggingface.co/paige-ai/Virchow2 |  | 2024, Nat Med, doi:10.1038/s41591-024-03141-0 [verified] | 376 cit E |  |
| H-optimus | Python | Pathology foundation model | https://github.com/bioptimus/releases | none found | unverified | 112* | commit 2024-08-08; dormant |
| Phikon | Python | Self-supervised histology encoder | https://github.com/owkin/HistoSSLscaling | custom, non-profit use | 2023, medRxiv, doi:10.1101/2023.07.21.23292757 [preprint] | 168*; 32 cit E | commit 2024-01-29; dormant |
| CTransPath | Python | Transformer histology encoder | https://github.com/Xiyue-Wang/TransPath | GPL-3.0 | 2022, Med Image Anal, doi:10.1016/j.media.2022.102559 [verified] | 364*; 401 cit E | commit 2025-03-29; slowing |
| HEST | Python | Paired histology and spatial data resource and benchmark library | https://github.com/mahmoodlab/HEST | CC-BY-NC-SA-4.0 | 2024, Advances in Neural Information Processing Systems 37, doi:10.52202/079017-1704 [verified] | 451*; 72 cit C | rel v1.2.0 (2024-11-16); commit 2026-04-16; active |
| TRIDENT | Python | Whole-slide feature extraction across encoders | https://github.com/mahmoodlab/TRIDENT | CC-BY-NC-ND-4.0 | 2025, arXiv, doi:10.48550/arXiv.2502.06750 [preprint] | 666* | rel v0.3.2 (2026-08-13); commit 2026-11-24; active |
| iStar | Python | Super-resolution expression from histology | https://github.com/daviddaiweizhang/istar | GPL-3.0 | 2024, Nat Biotechnol, doi:10.1038/s41587-023-02019-9 [verified] | 176*; 242 cit E | commit 2024-12-20; slowing |
| ST-Net | Python | Expression prediction from H&E patches | https://github.com/bryanhe/ST-Net | none found | 2020, Nat Biomed Eng, doi:10.1038/s41551-020-0578-x [verified] | 152*; 375 cit E | commit 2021-09-08; dormant |
| Hist2ST | Python | Transformer and GNN expression prediction | https://github.com/biomed-AI/Hist2ST | none found | 2022, Brief Bioinform, doi:10.1093/bib/bbac297 [verified] | 66*; 148 cit E | commit 2022-04-26; dormant |
| Loki (OmiCLIP) | Python | Image-transcriptome foundation model | https://github.com/GuangyuWangLab2021/Loki | none found | 2025, Nat Methods, doi:10.1038/s41592-025-02707-1 [verified] | 155*; 109 cit E | commit 2025-06-03; slowing |
| Nicheformer | Python | Foundation model for single-cell and spatial data | https://github.com/theislab/nicheformer | BSD-3-Clause | 2025, Nat Methods, doi:10.1038/s41592-025-02814-z [verified] | 181*; 143 cit E | commit 2025-11-23; slowing |
| scGPT-spatial | Python | Spatial continual pretraining of scGPT | https://github.com/bowang-lab/scGPT-spatial | MIT | 2025, bioRxiv, doi:10.1101/2025.02.05.636714 [preprint] | 145*; 22 cit E | commit 2025-02-13; slowing |

### Imaging proteomics (8)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| steinbock | Python | Containerised IMC and multiplexed image processing | https://github.com/BodenmillerGroup/steinbock | MIT | 2023, Nat Protoc, doi:10.1038/s41596-023-00881-0 [verified] | 71*; 308 cit E | rel v0.16.5 (2026-03-27); commit 2026-03-27; active |
| cytomapper | R | Visualisation of multiplexed imaging cytometry | https://github.com/BodenmillerGroup/cytomapper | GPL (>= 2) (DESCRIPTION) | 2021, Bioinformatics, doi:10.1093/bioinformatics/btaa1061 [verified] | 37*; 84 cit E | rel v1.2.0 (2020-11-19); commit 2026-08-25; active |
| ark-analysis (Pixie) | Python | Multiplexed image segmentation and pixel clustering | https://github.com/angelolab/ark-analysis | MIT | 2023, Nat Commun, doi:10.1038/s41467-023-40068-5 [verified] | 110*; 104 cit E | rel v0.7.2 (2024-10-10); commit 2025-12-18; active |
| toffy | Python | MIBI run processing and QC | https://github.com/angelolab/toffy | MIT | unverified | 17* | rel v0.4.0 (2026-08-11); commit 2026-08-10; active |
| Cytokit | Python | Fluorescent cytometry image processing | https://github.com/hammerlab/cytokit | Apache-2.0 | 2019, BMC Bioinformatics, doi:10.1186/s12859-019-3055-3 [verified] | 118*; 58 cit E | rel 0.1.1 (2019-04-10); commit 2020-02-05; dormant |
| SPACEc | Python | Multiplexed imaging end-to-end workflow | https://github.com/yuqiyuqitan/SPACEc | custom (see LICENSE) | 2025, Nat Commun, doi:10.1038/s41467-025-65658-3 [verified] | 71*; 41 cit E | rel 0.1.2 (2025-06-07); commit 2025-12-09; active |
| IMC-Denoise | Python | Denoising for imaging mass cytometry | https://github.com/PENGLU-WashU/IMC_Denoise | custom (see LICENSE) | 2023, Nat Commun, doi:10.1038/s41467-023-37123-6 [verified] | 55*; 67 cit E | rel v1.0.0 (2023-01-23); commit 2024-08-14; dormant |
| CyLinter | Python | Interactive artefact removal for multiplex images | https://github.com/labsyspharm/cylinter | MIT | 2024, Nat Methods, doi:10.1038/s41592-024-02328-0 [verified] | 36*; 33 cit E | rel v0.0.57 (2026-08-28); commit 2026-08-28; active |

### Mass spectrometry imaging (8)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| Cardinal | R | Statistical analysis of MSI data | https://github.com/Cardinalverse/Cardinal | Artistic-2.0 | 2023, Nat Methods, doi:10.1038/s41592-023-02070-z [verified] | 83*; 78 cit E | Bioc 3.14.0; commit 2026-11-18; active |
| METASPACE | Python/TypeScript | Cloud metabolite annotation for imaging MS | https://github.com/metaspace2020/metaspace | Apache-2.0 | 2017, Nat Methods, doi:10.1038/nmeth.4072 [verified] | 61*; 462 cit E | rel 2.5.0 (2026-11-24); commit 2026-11-23; active |
| MSiReader | MATLAB | MSI viewer and processing | https://msireader.com (URL not fetched) |  | 2017, Journal of the American Society for Mass Spectrometry, doi:10.1007/s13361-017-1809-6 [verified] | 261 cit C |  |
| SCiLS Lab | Commercial | MSI statistics and visualisation (Bruker) | https://www.bruker.com/en/products-and-solutions/mass-spectrometry/ms-software/scils-lab.html (URL not fetched) | proprietary | unverified |  |  |
| Lipostar MSI | Commercial | Vendor-neutral MSI lipid and metabolite analysis | https://www.moldiscovery.com/software/lipostarmsi/ (URL not fetched) | proprietary | 2020, J Am Soc Mass Spectrom, doi:10.1021/jasms.9b00034 [verified] | 81 cit E |  |
| M2aia | C++ | Interactive 2D and 3D multimodal MSI analysis | https://github.com/m2aia/m2aia | BSD-3-Clause | 2021, Gigascience, doi:10.1093/gigascience/giab049 [verified] | 21*; 26 cit E | rel v2026.05.01 (2026-05-19); commit 2026-08-05; active |
| msiPL | Python | Neural network peak learning for MSI | https://github.com/wabdelmoula/msiPL | none found | 2021, Nat Commun, doi:10.1038/s41467-021-25744-8 [verified] | 26*; 73 cit E | rel V.1.0.0 (2021-07-11); commit 2021-07-11; dormant |
| rMSIproc | R | MSI storage and processing | https://github.com/prafols/rMSIproc | GPL-3.0 | 2020, Bioinformatics, doi:10.1093/bioinformatics/btaa142 [verified] | 11*; 29 cit E | rel 0.3.1 (2020-09-28); commit 2021-12-03; dormant |

### Spatial epigenomics (5)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| Signac | R | Chromatin analysis, applied to spatial ATAC and CUT&Tag | https://github.com/stuart-lab/signac | MIT | 2021, Nat Methods, doi:10.1038/s41592-021-01282-5 [verified] | 433*; 1998 cit E | CRAN 1.17.1 (2026-04-06); commit 2026-04-06; active |
| ArchR | R | Chromatin accessibility analysis, applied to spatial ATAC | https://github.com/GreenleafLab/ArchR | MIT | 2021, Nat Genet, doi:10.1038/s41588-021-00790-6 [verified] | 468*; 1561 cit E | rel v1.0.3 (2025-02-07); commit 2025-02-18; slowing |
| SnapATAC2 | Python/Rust | Fast single-cell chromatin analysis | https://github.com/scverse/SnapATAC2 | MIT | 2024, Nat Methods, doi:10.1038/s41592-023-02139-9 [verified] | 331*; 250 cit E | rel v2.10.0 (2026-07-28); commit 2026-08-14; active |
| chromap | C++ | Fast chromatin read alignment | https://github.com/haowenz/chromap | MIT | 2021, Nat Commun, doi:10.1038/s41467-021-26865-w [verified] | 230*; 187 cit E | rel v0.3.2 (2025-08-30); commit 2026-01-17; active |
| epiScanpy | Python | Epigenomic single-cell analysis | https://github.com/colomemaria/epiScanpy | BSD-3-Clause | 2021, Nat Commun, doi:10.1038/s41467-021-25131-3 [verified] | 153*; 115 cit E | rel 0.4.0 (2022-11-17); commit 2024-12-05; slowing |

### Simulators and benchmarking (8)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| SRTsim | R | Pattern-preserving spatial simulation | https://github.com/xzhoulab/SRTsim | GPL-3.0 | 2023, Genome Biol, doi:10.1186/s13059-023-02879-z [verified] | 19*; 68 cit E | commit 2025-03-18; slowing |
| scDesign3 | R | Single-cell and spatial multi-omics simulator | https://github.com/SONGDONGYUAN1994/scDesign3 | MIT | 2024, Nat Biotechnol, doi:10.1038/s41587-023-01772-1 [verified] | 129*; 179 cit E | Bioc 1.10.0; commit 2025-09-29; slowing |
| scCube | Python | Spatial variability simulation | https://github.com/ZJUFanLab/scCube | GPL-3.0 | 2024, Nat Commun, doi:10.1038/s41467-024-49445-0 [verified] | 29*; 21 cit E | rel v2.0.1 (2024-02-21); commit 2025-03-11; slowing |
| spaSim | R | Tissue point pattern simulation | https://github.com/TrigosTeam/spaSim | Artistic-2.0 (DESCRIPTION) | 2023, Nat Commun, doi:10.1038/s41467-023-37822-0 [verified] | 2*; 128 cit E | rel v0.99.1 (2022-06-14); commit 2023-05-22; dormant |
| Spotless | R/Nextflow | Deconvolution benchmarking pipeline | https://github.com/saeyslab/spotless-benchmark | MIT | 2024, Elife, doi:10.7554/elife.88431 [verified] | 39*; 49 cit E | rel 1.0.0 (2024-05-16); commit 2025-05-13; slowing |
| Open Problems | Python/R | Community benchmarking platform | https://github.com/openproblems-bio/openproblems | MIT | 2025, Nat Biotechnol, doi:10.1038/s41587-025-02694-w [verified] | 444*; 57 cit E | rel v2.1.0 (2026-06-03); commit 2026-10-02; active |
| SpatialBench | R | Multi-sample Visium benchmarking resource | https://github.com/mritchielab/SpatialBenchVisium | MIT | 2025, Genome Biol, doi:10.1186/s13059-025-03543-4 [verified] | 9*; 29 cit E | commit 2025-07-29; slowing |
| SpatialSimBench | R | Evaluation framework for spatial simulators | https://github.com/SydneyBioX/SpatialSimBench | MIT | 2025, Genome Biol, doi:10.1186/s13059-025-03505-w [verified] | 0*; 5 cit E | commit 2025-06-01; slowing |

### Vendor software (15)

| Tool | Language | Purpose | Repo / docs | Licence | Primary paper | Usage | Maintenance |
|---|---|---|---|---|---|---|---|
| Space Ranger | Vendor | Visium and Visium HD primary processing (10x) | https://www.10xgenomics.com/support/software/space-ranger/latest (URL not fetched) | proprietary | unverified |  |  |
| Loupe Browser | Vendor | Desktop viewer for Visium and single-cell data (10x) | https://www.10xgenomics.com/support/software/loupe-browser/latest (URL not fetched) | proprietary | unverified |  |  |
| Xenium Ranger | Vendor | Reprocessing and resegmentation of Xenium outputs (10x) | https://www.10xgenomics.com/support/software/xenium-ranger/latest (URL not fetched) | proprietary | unverified |  |  |
| Xenium Explorer | Vendor | Desktop Xenium data viewer (10x) | https://www.10xgenomics.com/support/software/xenium-explorer/latest (URL not fetched) | proprietary | unverified |  |  |
| Cell Ranger ATAC | Vendor | ATAC primary processing (10x) | https://www.10xgenomics.com/support/software/cell-ranger-atac/latest (URL not fetched) | proprietary | unverified |  |  |
| AtoMx SIP | Vendor | Cloud informatics for CosMx and GeoMx | https://nanostring.com/products/atomx-spatial-informatics-platform/ (URL not fetched) | proprietary | unverified |  |  |
| GeomxTools | R | GeoMx DSP data processing | https://github.com/Nanostring-Biostats/GeomxTools | MIT | unverified | 49* | Bioc 3.16.0; commit 2025-09-29; slowing |
| MERSCOPE Vizualizer | Vendor | MERFISH data viewer (Vizgen) | https://vizgen.com (URL not fetched) | proprietary | unverified |  |  |
| vizgen-postprocessing | Python | Resegmentation of MERSCOPE outputs | https://github.com/Vizgen/vizgen-postprocessing | Apache-2.0 | unverified | 41* | rel v1.3.3 (2026-04-30); commit 2026-04-30; active |
| StereoMap | Vendor | Stereo-seq visualisation | https://en.stomics.tech (URL not fetched) | proprietary | unverified |  |  |
| HALO | Commercial | Quantitative tissue image analysis (Indica Labs) | https://indicalab.com/halo/ (URL not fetched) | proprietary | unverified |  |  |
| Visiopharm | Commercial | Tissue image analysis suite | https://visiopharm.com (URL not fetched) | proprietary | unverified |  |  |
| phenoptr / inForm | Commercial/R | Multispectral unmixing and analysis (Akoya) | https://github.com/akoyabio/phenoptr | Zlib | unverified | 25* | rel v0.3.2 (2022-01-03); commit 2022-01-03; dormant |
| MCD Viewer | Vendor | Imaging mass cytometry viewer (Standard BioTools) | https://www.standardbio.com (URL not fetched) | proprietary | unverified |  |  |
| Partek Flow | Commercial | Point-and-click omics analysis including spatial | https://www.partek.com/partek-flow/ (URL not fetched) | proprietary | unverified |  |  |

## Benchmark and comparison papers by task

DOIs come from Europe PMC or PubMed records. Findings were not read or summarised. **P** = preprint.

| Task | Paper (short title) | Year, venue | DOI |
|---|---|---|---|
| Platforms | Systematic comparison of sequencing-based spatial transcriptomic methods | 2024, Nat Methods | 10.1038/s41592-024-02325-3 |
| Platforms | Subcellular platforms across human tumors | 2025, Nat Commun | 10.1038/s41467-025-64292-3 |
| Platforms | Imaging platforms in FFPE tissues | 2025, Nat Commun | 10.1038/s41467-025-64990-y |
| Platforms | Imaging single-cell platforms, FFPE tumors | 2025, Nat Commun | 10.1038/s41467-025-63414-1 |
| Platforms | Technologies using tumor cryosections | 2025, Genome Biol | 10.1186/s13059-025-03624-4 |
| Platforms | SpatialBenchVisium | 2025, Genome Biol | 10.1186/s13059-025-03543-4 |
| Platforms | Technical comparison across six cancer types | 2026, Genome Biol | 10.1186/s13059-026-03937-y |
| Xenium best practice | Quality assessment and best-practice workflows | 2025, Nat Methods | 10.1038/s41592-025-02617-2 |
| Segmentation (ST) | Benchmarking segmentation methods for spatial transcriptomics | 2026, Nat Methods | 10.1038/s41592-026-03272-x |
| Segmentation (general) | Multimodality cell segmentation challenge | 2024, Nat Methods | 10.1038/s41592-024-02233-6 |
| Segmentation (general) | Systematic evaluation of computational methods for cell segmentation | 2026, Brief Bioinform | 10.1093/bib/bbag066 |
| Spot detection | Quantitative comparison of spot detection in fluorescence microscopy (old) | 2010, IEEE Trans Med Imaging | 10.1109/tmi.2009.2025127 |
| Registration | ANHIR histological registration challenge | 2020, IEEE Trans Med Imaging | 10.1109/tmi.2020.2986331 |
| Registration | RegWSI, winner of ACROBAT 2023 (method paper, challenge context) | 2024, Comput Methods Programs Biomed | 10.1016/j.cmpb.2024.108187 |
| Spatial clustering / domains | Benchmarking spatial clustering methods | 2024, Nat Methods | 10.1038/s41592-024-02215-8 |
| Clustering, alignment, integration | Hu et al. | 2024, Genome Biol | 10.1186/s13059-024-03361-0 |
| Domains and domain-specific SVGs | Kang et al. | 2025, Nucleic Acids Res | 10.1093/nar/gkaf303 |
| Domains | Explanatory benchmark of domain detection (**P**) | 2026, bioRxiv | 10.64898/2026.03.12.710462 |
| Niches | Niche identification via domain segmentation (**P**) | 2026, bioRxiv | 10.64898/2026.02.27.708202 |
| SVG | Systematic benchmarking of SVG methods | 2025, Genome Biol | 10.1186/s13059-025-03731-2 |
| SVG | Algorithms for SVG identification | 2025, Bioinformatics | 10.1093/bioinformatics/btaf131 |
| SVG | Evaluating SVG detection methods | 2024, Genome Biol | 10.1186/s13059-023-03145-y |
| SVG | Disparities in SVG calling | 2023, Genome Biol | 10.1186/s13059-023-03045-1 |
| SVG (cell-type specific) | Yao et al. | 2026, Brief Bioinform | 10.1093/bib/bbag190 |
| Deconvolution | Comprehensive benchmarking with guidelines | 2023, Nat Commun | 10.1038/s41467-023-37168-7 |
| Deconvolution, mapping, imputation | Li et al., integration methods | 2022, Nat Methods | 10.1038/s41592-022-01480-9 |
| Deconvolution | Spotless | 2024, eLife | 10.7554/elife.88431 |
| Deconvolution | Robustness under cell-type mismatch | 2026, Brief Bioinform | 10.1093/bib/bbag594 |
| Cell typing (Xenium) | Cheng et al. | 2025, BMC Bioinformatics | 10.1186/s12859-025-06044-0 |
| Cell typing | Hierarchies and cell states (**P**) | 2026, bioRxiv | 10.64898/2026.06.16.732716 |
| Alignment | Benchmarking alignment methods | 2026, Nat Comput Sci | 10.1038/s43588-026-00977-z |
| Alignment / 3D | 3D alignment and registration (**P**) | 2026, bioRxiv | 10.64898/2026.11.23.768628 |
| Multi-slice integration | Dong et al. | 2025, Genome Biol | 10.1186/s13059-025-03796-z |
| Batch correction | Batch integration on a cancer atlas (**P**) | 2026, bioRxiv | 10.64898/2026.01.12.699017 |
| Cell-cell communication (spatial) | Tools for cellular crosstalk in spatial data | 2026, Genome Biol | 10.1186/s13059-026-04063-5 |
| Cell-cell communication | Evaluation using spatial information | 2022, Genome Biol | 10.1186/s13059-022-02783-y |
| Cell-cell communication (scRNA-seq) | Dimitrov et al., methods and resources | 2022, Nat Commun | 10.1038/s41467-022-30755-0 |
| Cell-cell communication | SpatialCCCbench (**P**) | 2026, bioRxiv | 10.64898/2026.05.19.724475 |
| Histology to expression | Translational potential of expression prediction | 2025, Nat Commun | 10.1038/s41467-025-56618-y |
| Simulators | Multi-task benchmarking of simulation models | 2025, Genome Biol | 10.1186/s13059-025-03505-w |
| Simulators | BEASTsim | 2026, Brief Bioinform | 10.1093/bib/bbag144 |
| MSI (batch correction) | Batch correction for large-scale MSI | 2026, Anal Chem | 10.1021/acs.analchem.5c04371 |
| MSI (software) | Data analysis platforms for MALDI-TOF imaging | 2020, J Am Soc Mass Spectrom | 10.1021/jasms.0c00039 |
| MSI (clustering) | Spatial clustering for spatial metabolomics | 2026, Metabolites | 10.3390/metabo16050348 |

No benchmark located (searches were title-based and not exhaustive) for: spatial multi-omics integration, spatial epigenomics, spatial QC or normalisation as such, spatial statistics, and imaging-proteomics phenotyping.

## Gaps and follow-ups

1. **Tools not covered**: copy-number inference on spatial data (inferCNV, CopyKAT and spatial variants), trajectory and velocity, subcellular RNA localisation beyond Bento, STOmics CellBin, RNA2seg, GHIST, Azimuth, SpaCET, standR, spatial genomics (DNA), MS-based spatial proteomics, atlases and databases.
2. **Weak areas**: spatial epigenomics has few dedicated tools (rows are chromatin tools reused on spatial data); MSI and vendor software are thinly verified.
3. **Indicators**: no PyPI, Bioconductor or conda download counts. Add them before ranking.
4. **Windows**: verdicts come from registries, READMEs and docs. Test-install the 35 before the handbook states them as fact.
5. **Vendor software**: versions, licences and system requirements need checking on vendor pages (10x pages returned HTTP 429 during this search).
6. **Repository not located**: ISTDECO.
7. **Renamed or moved repositories** appear under their current GitHub path (for example SOPA and Novae under `prism-oncology`, LIANA under `scverse`).

## Method and sources

- Candidate list drawn from domain knowledge, then checked by script against Europe PMC, Crossref, arXiv, GitHub repository pages and Atom feeds, PyPI, CRAN and Bioconductor. A tool missing from the starting list is only caught if a search surfaced it.
- PubMed, Consensus and web search were used for benchmark discovery and spot checks.
- Consensus returned this message with its results, reproduced verbatim:

> Upgrade to Consensus Pro to include more data like study design and key takeaways for every result.: https://consensus.app/pricing/?utm_source=claude_desktop
