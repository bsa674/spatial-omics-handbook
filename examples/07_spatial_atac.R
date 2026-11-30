# Worked example 7: spatial ATAC-seq, from a fragment file to a map of pixel groups.
#
# Data: Deng et al. 2022, Nature, doi:10.1038/s41586-022-05094-1; GEO sample GSM6043256
# (P21 mouse brain, 20 um pixels), mm10. No explicit data licence was found, so the files are
# downloaded to data/atac/ on this machine and are not copied into the site.
#
# Needs: Matrix, irlba, png.   Run from the project folder:
#   conda run -n spatial-r Rscript examples/07_spatial_atac.R
# It writes two figures and atac.md (the text shown in chapter 26) to examples/output/.

suppressPackageStartupMessages({library(Matrix); library(irlba)})
set.seed(1)

dir.create("data/atac", recursive = TRUE, showWarnings = FALSE)
dir.create("examples/output", recursive = TRUE, showWarnings = FALSE)
base <- "https://ftp.ncbi.nlm.nih.gov/geo/samples/GSM6043nnn/GSM6043256/suppl/"
files <- c("GSM6043256_P21_brain_20um_fragments.tsv.gz", "GSM6043256_P21_brain_spatial.tar.gz")
options(timeout = 3600)
for (f in files) {
  if (!file.exists(file.path("data/atac", f))) download.file(paste0(base, f), file.path("data/atac", f), mode = "wb")
}
if (!dir.exists("data/atac/P21_brain_spatial")) untar(file.path("data/atac", files[2]), exdir = "data/atac")

pos <- read.csv("data/atac/P21_brain_spatial/tissue_positions_list.csv", header = FALSE,
                col.names = c("barcode", "in_tissue", "row", "col", "y", "x"))
pos <- pos[pos$in_tissue == 1, ]
n <- nrow(pos)

# --- read the fragment file in chunks; each line is one unique fragment ----------------------
sizes <- c(5000, 20000)                       # two tile widths, to see how much the choice matters
cache <- "data/atac/counts.rds"               # delete this file to read the fragments again
if (file.exists(cache)) list2env(readRDS(cache), environment()) else {
  chroms <- paste0("chr", c(1:19, "X"))
  offset <- 1e8                                 # keeps tile numbers of different chromosomes apart
  total <- mito <- short <- other <- numeric(n)
  parts <- lapply(sizes, function(s) list())
  lines_read <- 0
  con <- gzfile(file.path("data/atac", files[1]), "r")
  header <- 0
  repeat {                                      # skip the comment lines at the top
    line <- readLines(con, 1)
    if (!startsWith(line, "#")) break
    header <- header + 1
  }
  close(con)
  con <- gzfile(file.path("data/atac", files[1]), "r")
  invisible(readLines(con, header))
  chunk <- 0
  repeat {
    d <- scan(con, what = list(chr = "", start = 0L, end = 0L, barcode = "", reads = 0L),
              sep = "\t", nmax = 2e6, quiet = TRUE)
    if (!length(d$chr)) break
    chunk <- chunk + 1
    lines_read <- lines_read + length(d$chr)
    cell <- match(sub("-1$", "", d$barcode), pos$barcode)
    keep <- !is.na(cell)
    is_mito <- d$chr == "chrM"
    main <- match(d$chr, chroms)
    mito <- mito + tabulate(cell[keep & is_mito], n)
    other <- other + tabulate(cell[keep & !is_mito & is.na(main)], n)
    use <- keep & !is.na(main)
    total <- total + tabulate(cell[use], n)
    short <- short + tabulate(cell[use & (d$end - d$start) < 147], n)
    # both ends of a fragment are places where the enzyme cut
    site <- c(d$start[use], d$end[use])
    who <- rep(cell[use], 2)
    chrom <- rep(main[use], 2)
    for (k in seq_along(sizes)) {
      key <- chrom * offset + site %/% sizes[k]
      # one entry per pixel and tile: was this tile cut at all in this pixel?
      parts[[k]][[chunk]] <- unique(data.frame(tile = key, cell = who))
    }
    cat("read", format(lines_read, big.mark = ","), "fragments\n")
  }
  close(con)
  saveRDS(list(total = total, mito = mito, short = short, parts = parts, lines_read = lines_read), cache)
}

tile_matrix <- function(chunks) {
  d <- unique(do.call(rbind, chunks))
  tiles <- unique(d$tile)
  sparseMatrix(i = match(d$tile, tiles), j = d$cell, x = 1, dims = c(length(tiles), n))
}

# --- cluster: keep common tiles, weight rare ones up, reduce, group ------------------------
cluster <- function(m, k, top = 25000) {
  m <- m[order(rowSums(m), decreasing = TRUE)[seq_len(min(top, nrow(m)))], ]
  tf <- m %*% Diagonal(x = 1 / pmax(colSums(m), 1))
  idf <- ncol(m) / pmax(rowSums(m), 1)
  w <- Diagonal(x = idf) %*% tf
  w@x <- log1p(w@x * 1e4)
  s <- irlba(w, nv = 30)
  emb <- s$v %*% diag(s$d)
  depth <- log10(total + 1)
  r <- abs(cor(emb, depth))[, 1]
  emb <- emb[, r <= 0.75, drop = FALSE]
  emb <- emb / sqrt(rowSums(emb^2))
  list(cluster = kmeans(emb, k, nstart = 50, iter.max = 100)$cluster,
       dropped = which(r > 0.75), r1 = r[1])
}

ari <- function(a, b) {
  t <- table(a, b); two <- function(x) sum(x * (x - 1) / 2)
  expected <- two(rowSums(t)) * two(colSums(t)) / two(sum(t))
  (two(t) - expected) / ((two(rowSums(t)) + two(colSums(t))) / 2 - expected)
}

# share of side-by-side pixel pairs that fall in the same group
grid <- matrix(NA_integer_, max(pos$row) + 1, max(pos$col) + 1)
grid[cbind(pos$row + 1, pos$col + 1)] <- seq_len(n)
pairs <- rbind(cbind(c(grid[-nrow(grid), ]), c(grid[-1, ])),
               cbind(c(grid[, -ncol(grid)]), c(grid[, -1])))
pairs <- pairs[stats::complete.cases(pairs), ]
agree <- function(g) mean(g[pairs[, 1]] == g[pairs[, 2]])

m5 <- tile_matrix(parts[[1]]); m20 <- tile_matrix(parts[[2]])
rm(parts); invisible(gc())
K <- 6
main <- cluster(m5, K)
sizes_order <- order(table(main$cluster), decreasing = TRUE)
group <- match(main$cluster, sizes_order)
chance <- mean(replicate(200, agree(sample(group))))

variants <- list(list("5 kb tiles, 6 groups (the map above)", m5, 6, 25000),
                 list("5 kb tiles, top 100,000", m5, 6, 100000),
                 list("20 kb tiles", m20, 6, 25000),
                 list("5 kb tiles, 4 groups", m5, 4, 25000),
                 list("5 kb tiles, 8 groups", m5, 8, 25000))
sens <- lapply(variants, function(v) {
  g <- cluster(v[[2]], v[[3]], v[[4]])$cluster
  list(name = v[[1]], k = v[[3]], same = agree(g), ari = ari(group, g))
})
by_depth <- cut(rank(total, ties.method = "first"), K, labels = FALSE)

# --- figures --------------------------------------------------------------------------------
dark <- function() par(bg = "#0b0f15", fg = "#93a0b3", col.main = "#e8eefc", col.lab = "#e8eefc",
                       col.axis = "#93a0b3", family = "sans")
ramp <- colorRampPalette(c("#152033", "#1f6f8f", "#47d7ff", "#ffd84a"))(100)
map <- function(values, title, fmt) {
  lim <- unname(quantile(values, c(0.02, 0.98)))
  i <- 1 + round(99 * (pmin(pmax(values, lim[1]), lim[2]) - lim[1]) / diff(lim))
  plot(pos$col, -pos$row, pch = 15, cex = 1.05, col = ramp[i], asp = 1, axes = FALSE, xlab = "", ylab = "",
       main = title)
  mtext(sprintf("dark %s  to  yellow %s", fmt(lim[1]), fmt(lim[2])), side = 1, line = 0.4, cex = 0.8)
}
png("examples/output/atac-qc.png", width = 1000, height = 560, res = 130)
dark(); par(mfrow = c(1, 2), mar = c(2, 1, 2.5, 1))
map(total, "Unique fragments", function(v) format(round(v), big.mark = ",", trim = TRUE))
map(100 * short / total, "Shorter than 147 bp (%)", function(v) sprintf("%.0f%%", v))
invisible(dev.off())

colours <- c("#47d7ff", "#ffd84a", "#ff6bd0", "#6ee7a0", "#ff9f5a", "#b39bff")
shapes <- c(15, 16, 17, 18, 8, 4)           # shape as well as colour
png("examples/output/atac-clusters.png", width = 1150, height = 900, res = 140)
dark(); par(mar = c(1, 1, 2.5, 11), xpd = TRUE)
plot(pos$col, -pos$row, pch = shapes[group], cex = 0.85, col = colours[group], asp = 1, axes = FALSE,
     xlab = "", ylab = "", main = "Six groups of pixels (positions not used)")
legend(max(pos$col) + 2, 0, legend = paste0("group ", 1:K, " (", as.vector(table(group)), ")"),
       pch = shapes, col = colours, bty = "n", text.col = "#e8eefc")
invisible(dev.off())

# --- stripes along barcode channels, and the low-depth group -----------------------------------
line_ratio <- function(index) tapply(total, index, median) / median(total)
by_row <- line_ratio(pos$row); by_col <- line_ratio(pos$col)
low <- which.min(sapply(split(total, group), median))
inside <- group[pairs[, 1]] == low | group[pairs[, 2]] == low
low_same <- mean(group[pairs[inside, 1]] == group[pairs[inside, 2]])
low_chance <- mean(replicate(200, { g <- sample(group); i <- g[pairs[, 1]] == low | g[pairs[, 2]] == low
                                    mean(g[pairs[i, 1]] == g[pairs[i, 2]]) }))

# --- the text shown in the chapter ----------------------------------------------------------
num <- function(x) format(round(x), big.mark = ",", trim = TRUE)
pct <- function(x) sprintf("%.0f%%", 100 * x)
rows <- vapply(sens, function(s) sprintf("| %s | %s | %.2f |", s$name, pct(s$same), s$ari), "")
medians <- sapply(split(seq_len(n), group), function(i)
  c(length(i), median(total[i]), 100 * median(short[i] / total[i])))
group_rows <- sprintf("| %d | %s | %s | %.0f%% |", 1:K, num(medians[1, ]), num(medians[2, ]), medians[3, ])
dropped <- if (length(main$dropped)) sprintf("Component %s tracked sequencing depth (correlation above 0.75) and was removed.", paste(main$dropped, collapse = ", ")) else sprintf("No component was correlated with depth above 0.75 (the first had %.2f), so none was removed.", main$r1)

writeLines(c(
  "This was run on one real section from the spatial ATAC-seq study[@deng2022atac]: a 21-day-old mouse brain, 20 µm pixels, GEO sample GSM6043256[@deng2022atacdata]. The script is `examples/07_spatial_atac.R` (R, using only the Matrix and irlba packages). It starts from the authors' fragment file, so alignment is already done. The data carry no explicit licence that was found, so they stay on your machine.",
  "",
  sprintf("**1. Read the fragments.** Each line of the file is one unique DNA fragment: chromosome, start, end and pixel barcode. The file has %s lines, and the pixel table lists %s pixels under tissue.", num(lines_read), num(n)),
  "",
  sprintf("**2. Quality control.** The median pixel has %s unique fragments on chromosomes 1 to 19 and X, and %.0f%% of those fragments are shorter than 147 bp, about the length of DNA wrapped around one nucleosome. Short fragments suggest cuts in open DNA between nucleosomes. The study reports a median of 7,647 fragments per pixel for this sample[@deng2022atac]; matching it shows the file was read as intended, not that the result is independently confirmed.", num(median(total)), 100 * median(short / total)),
  "",
  sprintf("The mitochondrial share **cannot** be computed from this file: it has %s lines for mitochondrial DNA, although the study reports 13%% mitochondrial read pairs for this brain sample[@deng2022atac]. They seem to have been removed before the file was shared. Check what a processed file has already lost before drawing conclusions from it.", num(sum(mito))),
  "",
  "<figure><img src=\"assets/img/atac-qc.png\" alt=\"Two square maps of the same section showing unique fragments and short-fragment percentage per pixel; the fragment map has straight bright lines\" loading=\"lazy\"><figcaption>Quality measures on the 50 by 50 grid of pixels. Computed from the data of Deng and colleagues.</figcaption></figure>",
  "",
  sprintf("The fragment map shows bright and dim **lines** running straight across the square. The row with the most fragments has a median %.1f times the section median, and the weakest %.1f times; for columns the range is %.1f to %.1f. Pixels in one line shared one barcode channel, and tissue does not usually change along perfectly straight one-pixel lines, so uneven flow or barcode efficiency is the likely cause.", max(by_row), min(by_row), min(by_col), max(by_col)),
  "",
  "A standard further check is **TSS enrichment**: how much more often cuts fall at the starts of genes than nearby. It needs a gene annotation, which this script does not load, so it was **not computed** here. Do not accept a real data set without it.",
  "",
  sprintf("**3. Build a table.** The genome is cut into 5,000 bp tiles. For each pixel and tile, the entry is 1 if any cut fell there and 0 otherwise. That gives %s tiles by %s pixels, of which %.1f%% of entries are 1. The 25,000 most often cut tiles are kept.", num(nrow(m5)), num(n), 100 * length(m5@x) / prod(dim(m5))),
  "",
  paste0("**4. Weight, reduce and group.** Tiles that are open in few pixels are given more weight (a method called TF-IDF), the table is reduced to 30 components, and pixels are grouped into six by k-means. The number six was chosen by hand. ", dropped),
  "",
  "```r",
  "w   <- Diagonal(x = n_pixels / rowSums(m)) %*% (m %*% Diagonal(x = 1 / colSums(m)))",
  "w@x <- log1p(w@x * 1e4)",
  "emb <- with(irlba(w, nv = 30), v %*% diag(d))",
  "grp <- kmeans(emb / sqrt(rowSums(emb^2)), centers = 6, nstart = 50)$cluster",
  "```",
  "",
  "<figure><img src=\"assets/img/atac-clusters.png\" alt=\"A square map of pixels marked by group, each group with its own colour and shape\" loading=\"lazy\"><figcaption>Groups found from accessibility alone. Positions were used only to draw the map. Computed from the data of Deng and colleagues.</figcaption></figure>",
  "",
  sprintf("**5. Check the result.** The positions were never given to the method, so spatial order in the map is a test of sorts. Of all side-by-side pixel pairs, %s fall in the same group; with the same group labels shuffled at random the figure is %s. Order alone does not prove the groups are cell types: a technical gradient across the section would also look orderly. So compare the groups with depth:", pct(agree(group)), pct(chance)),
  "",
  "| Group | Pixels | Median unique fragments | Median short fragments |",
  "| --- | --- | --- | --- |",
  group_rows,
  "",
  sprintf("Cutting the pixels into six classes by fragment count alone gives an adjusted Rand index of %.2f against these groups (1 means identical, about 0 means chance).", ari(group, by_depth)),
  "",
  sprintf("That overall figure hides one group. Group %d has a median of %s fragments, against %s in the whole section, and %s of neighbour pairs touching it stay within it (%s when shuffled). A shallow, scattered group like this is most safely read as **low-quality pixels**, not as a cell type or region. A fuller analysis would filter such pixels first and cluster again.", low, num(median(total[group == low])), num(median(total)), pct(low_same), pct(low_chance)),
  "",
  "**6. Change the analysis and see what moves.**",
  "",
  "| Version | Neighbour pairs in the same group | Adjusted Rand index against the map |",
  "| --- | --- | --- |",
  rows,
  "",
  "The groups are **not named** here. Naming them would need gene annotation, marker genes or a matched reference, and a check against histology."
), "examples/output/atac.md", useBytes = TRUE)

cat("fragments:", lines_read, " median per pixel:", median(total), "\n")
cat("neighbour agreement:", agree(group), " shuffled:", chance, " depth ARI:", ari(group, by_depth), "\n")
for (s in sens) cat(s$name, s$same, s$ari, "\n")
print(medians)
