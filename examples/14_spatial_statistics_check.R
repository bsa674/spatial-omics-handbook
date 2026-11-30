# Worked example 14, R part: repeat Moran's I and Geary's C with the package spdep.
# Run after 14_spatial_statistics.py, from the project folder:
#   conda run -n spatial-r Rscript examples/14_spatial_statistics_check.R
# Optional arguments: the folder holding the two CSV files, and the output folder.
suppressMessages(library(spdep))
args <- commandArgs(trailingOnly = TRUE)
input <- if (length(args) >= 1) args[1] else file.path("data", "dlpfc")
output <- if (length(args) >= 2) args[2] else file.path("examples", "output")

values <- read.csv(file.path(input, "moran_values.csv"), check.names = FALSE)
python <- read.csv(file.path(input, "moran_python.csv"))
xy <- as.matrix(values[, c("x", "y")])

# the same neighbourhood as Python: every spot within the radius, each row of weights adding to 1
near <- dnearneigh(xy, 0, python$radius[1])
lw <- nb2listw(near, style = "W", zero.policy = TRUE)

rows <- lapply(python$gene, function(g) {
  x <- values[[g]]
  m <- moran.test(x, lw, randomisation = FALSE, zero.policy = TRUE)
  c_ <- geary.test(x, lw, randomisation = FALSE, zero.policy = TRUE)
  p <- python[python$gene == g, ]
  sprintf("| %s | %.4f | %.4f | %.4f | %.4f | %.2g |", g,
          p$I, m$estimate[["Moran I statistic"]], p$C, c_$estimate[["Geary C statistic"]], m$p.value)
})

lines <- c(
  sprintf("**The same numbers in R** (spdep %s). The five genes with the highest I and one from the middle of the list:",
          as.character(packageVersion("spdep"))),
  "",
  "| Gene | I, Python | I, spdep | C, Python | C, spdep | p, spdep |",
  "|---|---|---|---|---|---|",
  unlist(rows),
  "",
  "Agreement here shows that two programs compute the same quantity from the same input. It is not evidence about the tissue.")
writeLines(lines, file.path(output, "spatial-r.md"))
cat(lines, sep = "\n")
