# Worked example 15, R part: BayesSpace (Zhao et al. 2021) on the same components as the Python step.
# Run after 15_domains.py, from the project folder:
#   conda run -n spatial-r Rscript examples/15_domains_bayesspace.R
# Optional arguments: input folder, output folder, number of iterations, starting method (mclust or kmeans).
suppressMessages({library(BayesSpace); library(SingleCellExperiment)})
args <- commandArgs(trailingOnly = TRUE)
input <- if (length(args) >= 1) args[1] else file.path("data", "dlpfc", "domains")
output <- if (length(args) >= 2) args[2] else file.path("examples", "output")
nrep <- if (length(args) >= 3) as.integer(args[3]) else 10000
init <- if (length(args) >= 4) args[4] else "mclust"   # package default; if a section ends up as one group, try kmeans
gamma <- 3          # strength of the preference for neighbouring spots to share a group

adjusted_rand <- function(a, b) {
  t <- table(a, b); two <- function(x) sum(x * (x - 1) / 2)
  expected <- two(rowSums(t)) * two(colSums(t)) / two(sum(t))
  (two(t) - expected) / ((two(rowSums(t)) + two(colSums(t))) / 2 - expected)
}

files <- list.files(input, pattern = "\\.csv$", full.names = TRUE)
rows <- character(0)
for (f in files) {
  d <- read.csv(f, check.names = FALSE)
  pcs <- as.matrix(d[, grep("^PC", names(d))])
  rownames(pcs) <- d$barcode
  # BayesSpace needs an expression assay to exist; the grouping itself uses only the components
  sce <- SingleCellExperiment(
    assays = list(logcounts = t(pcs)),
    colData = DataFrame(row = d$row, col = d$col, array_row = d$row, array_col = d$col, row.names = d$barcode))
  reducedDim(sce, "PCA") <- pcs
  set.seed(1)
  fit <- spatialCluster(sce, q = d$q[1], d = ncol(pcs), platform = "Visium",
                        init.method = init, model = "t", gamma = gamma, nrep = nrep, burn.in = max(100, nrep %/% 10))
  name <- sub("\\.csv$", "", basename(f))
  rows <- c(rows, sprintf("| %s | %d | %d | %.2f |", name, d$q[1], length(unique(fit$spatial.cluster)),
                          adjusted_rand(d$layer, fit$spatial.cluster)))
  write.csv(data.frame(barcode = d$barcode, group = fit$spatial.cluster),
            file.path(input, paste0("bayesspace_", name, ".out")), row.names = FALSE)
  cat(rows[length(rows)], "\n")
}

writeLines(c(
  sprintf("**BayesSpace in R** (version %s, %s iterations, gamma %s, %s start), given the same principal components and number of groups:",
          as.character(packageVersion("BayesSpace")), format(nrep, big.mark = ","), gamma, init),
  "",
  "| Section | Groups asked | Groups used | Agreement with hand-drawn layers |",
  "|---|---|---|---|",
  rows,
  "",
  "One run with one seed. Package defaults for preprocessing were not used, so this is not the published workflow."),
  file.path(output, "domains-r.md"))
