# Data for the 2D map viewer of chapter 26 (spatial ATAC-seq).
#
# Uses data/atac/counts.rds and the pixel positions made by 07_spatial_atac.R; run that first if they
# are missing. The grouping repeats that script's steps and seed (5 kb tiles, six groups).
# It writes only examples/output/atac-map-data.js. The data carry no explicit licence that was found:
# keep that file on your own computer.
#
# Needs: Matrix, irlba.   Run from the project folder:
#   conda run -n spatial-r Rscript examples/20_viewer_export_atac.R

suppressPackageStartupMessages({library(Matrix); library(irlba)})
set.seed(1)

pos <- read.csv("data/atac/P21_brain_spatial/tissue_positions_list.csv", header = FALSE,
                col.names = c("barcode", "in_tissue", "row", "col", "y", "x"))
pos <- pos[pos$in_tissue == 1, ]
n <- nrow(pos)
list2env(readRDS("data/atac/counts.rds"), environment())
stopifnot(length(total) == n)

d <- unique(do.call(rbind, parts[[1]]))
tiles <- unique(d$tile)
m <- sparseMatrix(i = match(d$tile, tiles), j = d$cell, x = 1, dims = c(length(tiles), n))

# same steps as cluster() in 07_spatial_atac.R
m <- m[order(rowSums(m), decreasing = TRUE)[seq_len(min(25000, nrow(m)))], ]
tf <- m %*% Diagonal(x = 1 / pmax(colSums(m), 1))
idf <- ncol(m) / pmax(rowSums(m), 1)
w <- Diagonal(x = idf) %*% tf
w@x <- log1p(w@x * 1e4)
s <- irlba(w, nv = 30)
emb <- s$v %*% diag(s$d)
r <- abs(cor(emb, log10(total + 1)))[, 1]
emb <- emb[, r <= 0.75, drop = FALSE]
emb <- emb / sqrt(rowSums(emb^2))
found <- kmeans(emb, 6, nstart = 50, iter.max = 100)$cluster
group <- match(found, order(table(found), decreasing = TRUE))

list_of <- function(x) paste0("[", paste(x, collapse = ","), "]")
scaled <- function(v) {
  lim <- unname(quantile(v, c(0.02, 0.98)))
  list_of(round(255 * (pmin(pmax(v, lim[1]), lim[2]) - lim[1]) / diff(lim)))
}
colours <- c("#47d7ff", "#ffd84a", "#ff6bd0", "#6ee7a0", "#ff9f5a", "#b39bff")
categories <- paste(sprintf('{"name":"group %d","colour":"%s"}', 1:6, colours), collapse = ",")
layer <- function(name, kind, values) sprintf('{"name":"%s","kind":"%s","values":%s}', name, kind, values)
layers <- paste(c(
  layer("pixel group (not named)", "cat", list_of(group - 1)),
  layer("unique fragments", "num", scaled(total)),
  layer("share of fragments under 147 bp", "num", scaled(short / pmax(total, 1)))), collapse = ",")
text <- sprintf(paste0('window.MAP_ATAC={"categories":[%s],"dot":"square",',
  '"scale":"numbers are scaled between their 2nd and 98th percentiles",',
  '"panels":[{"name":"P21 mouse brain, %d pixels of 20 um","x":%s,"y":%s,"layers":[%s]}]};'),
  categories, n, list_of(pos$col), list_of(pos$row), layers)
writeLines(text, "examples/output/atac-map-data.js", useBytes = TRUE)
cat("pixels:", n, " group sizes:", as.vector(table(group)), "\n")
