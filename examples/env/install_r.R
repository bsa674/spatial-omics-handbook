# R packages used by the book's R examples. Written for R 4.5 on Windows (binary packages).
# Run from the project folder:  conda run -n spatial-r Rscript examples/env/install_r.R
options(timeout = 1800)
repos <- c(BioC = "https://bioconductor.org/packages/3.22/bioc",
           BioCann = "https://bioconductor.org/packages/3.22/data/annotation",
           CRAN = "https://cloud.r-project.org")
# bluster, needed by BayesSpace, had no Windows build in Bioconductor 3.22; take it from r-universe
install.packages("bluster", repos = c("https://bioc-release.r-universe.dev", repos[["CRAN"]]), type = "win.binary")
install.packages(c("Matrix", "irlba", "png", "hdf5r", "Seurat", "spdep", "spacexr", "BayesSpace",
                   "SpatialExperiment", "SingleCellExperiment"), repos = repos, type = "win.binary")
for (p in c("spacexr", "BayesSpace", "spdep", "irlba", "png"))
  cat(p, if (requireNamespace(p, quietly = TRUE)) "loads" else "DOES NOT LOAD", "\n")
