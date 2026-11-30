# Worked example 13, R step: RCTD (package spacexr, Cable et al. 2022) in full mode.
# Run after `13_deconvolution.py prepare`, from the project folder:
#   conda run -n spatial-r Rscript examples/13_deconvolution_rctd.R
suppressMessages({
  library(spacexr); library(Matrix); library(SpatialExperiment); library(SummarizedExperiment)
})
set.seed(0)
work <- file.path("data", "snrna", "work")
genes <- readLines(file.path(work, "genes.txt"))
barcodes <- NULL

read_counts <- function(name, columns) {
  m <- as(readMM(file.path(work, paste0(name, ".mtx"))), "CsparseMatrix")
  dimnames(m) <- list(genes, columns(ncol(m)))
  m
}

ref <- read_counts("ref", function(n) paste0("n", seq_len(n)))
labels <- read.csv(file.path(work, "ref_labels.csv"))$type
reference <- function(keep) {
  SummarizedExperiment(
    assays = list(counts = ref[, keep]),
    colData = DataFrame(cell_type = factor(labels[keep]), row.names = colnames(ref)[keep]))
}

# barcodes of the real section, saved by the Python step as a text file
real_names <- readLines(file.path(work, "barcodes.txt"))

run <- function(spots, ref_keep, out) {
  query <- SpatialExperiment(
    assays = list(counts = spots),
    spatialCoords = matrix(runif(2 * ncol(spots)), ncol = 2, dimnames = list(colnames(spots), c("x", "y"))))
  data <- createRctd(query, reference(ref_keep), cell_type_col = "cell_type")
  result <- runRctd(data, rctd_mode = "full", max_cores = 4)
  w <- as.matrix(assay(result, "weights"))
  if (!all(colnames(w) %in% colnames(spots))) w <- t(w)   # make it types x spots
  w[w < 0] <- 0
  w <- sweep(w, 2, pmax(colSums(w), 1e-12), "/")
  write.csv(t(w), file.path(work, paste0("rctd_", out, ".csv")))
  cat(out, ": ", ncol(w), " of ", ncol(spots), " spots\n", sep = "")
}

sim <- read_counts("sim", function(n) paste0("s", seq_len(n) - 1))
shifted <- read_counts("shifted", function(n) paste0("s", seq_len(n) - 1))
real <- read_counts("real", function(n) real_names)
everyone <- rep(TRUE, length(labels))
without <- labels != "Oligodendrocyte"

run(sim, everyone, "sim")
run(shifted, everyone, "shifted")
run(sim, without, "sim_dropped")
run(real, everyone, "real")
run(real, without, "real_dropped")
writeLines(as.character(packageVersion("spacexr")), file.path(work, "spacexr_version.txt"))
