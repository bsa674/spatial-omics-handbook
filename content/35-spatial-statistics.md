# Spatial statistics

<p class="lede">Spatial data record where each measurement was taken. Spatial statistics asks whether that position matters: which genes form patterns, which cells sit together, and whether an apparent pattern could have arisen by chance.</p>

<p class="meta">Chapter 35. Reading time about 9 minutes. Helpful first: [the maths you need](08-maths.html), [study design](12-study-design.html) and [quality control](32-qc-normalisation.html).</p>

## What you will be able to do

- Say what a neighbourhood graph is and why the choice of it matters.
- Read Moran's I, Geary's C and a local statistic.
- Name ways of finding spatially variable genes.
- Ask whether cell types sit together more than expected.
- Avoid the common ways of overstating a spatial result.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or simulated numbers. {{tag:preprint}} marks a preprint.

## First decide who is a neighbour

Almost every method starts from a list of who is near whom, with a weight for each pair. This is the [[spatial weights|neighbourhood graph]]. Common choices {{tag:general}}:

| Rule | Suits | Watch for |
| --- | --- | --- |
| Touching spots on a grid | Capture arrays | Edges and holes give fewer neighbours |
| The k nearest | Cells of uneven density | "Near" can mean very far in sparse areas |
| All within a distance | Questions about a length scale | Dense areas get many neighbours |
| Triangulation | Scattered cells | Long links across gaps |

The answer to "is there a pattern?" is always "at this scale". Choose the scale from the biology you care about, and check that a nearby choice tells the same story. {{tag:general}}

## One number for the whole section

**Moran's I** compares each location's value with those of its neighbours[@moran1950]. Positive means neighbours are alike, about zero means no tendency, negative means they differ. **Geary's C** looks at the differences between neighbours instead, so it runs the other way: about 1 means no pattern and smaller values mean neighbours are alike[@geary1954]. {{tag:general}} [Chapter 8](08-maths.html) works a Moran's I by hand.

{{include:35-spatial-statistics-patterns}}

## Where is the pattern

A single number cannot say where. **Local statistics** give one value per location. Anselin's local indicators of spatial association break a global statistic into local parts[@anselin1995]. The Getis-Ord statistics, built on distances, are used to find hot and cold spots[@getis1992]. {{tag:general}} Each location is then a test of its own, so correct for the number of tests ([chapter 8](08-maths.html)). {{tag:general}}

## Spatially variable genes

A [[spatially variable gene]] is one whose expression depends on position. Some methods and what they do:

| Method | Approach |
| --- | --- |
| Moran's I | Ranks genes by how alike neighbours are |
| SpatialDE | A model-based test for expression that varies with position[@svensson2018] |
| SPARK | Models the counts directly with a spatial generalised linear model[@sun2020] |
| SPARK-X | A test without a parametric model, built for large data[@zhu2021] |
| nnSVG | A Gaussian process model that uses nearest neighbours; it can look for variation within given regions[@weber2023] |

A 2025 benchmark of 14 methods on 96 data sets reported that SPARK-X did best overall, that Moran's I performed competitively and is a strong baseline, and that most methods were poorly calibrated, meaning their p-values cannot be taken at face value[@li2025svg]. An earlier preprint by overlapping authors, on a smaller collection, had named a different method as best[@li2023svg]{{tag:preprint}}. Rankings depend on what was tested.

"Spatially variable" often means no more than "differs between the tissue's layers or regions". To ask what varies inside a region, remove the regional average first, or use a method that accepts regions. {{tag:general}}

## Which cells sit together

For cells with types and positions, count how often type A has type B among its neighbours. Then shuffle the type labels many times and count again. Far more than the shuffles suggests the two are found together; far fewer suggests they avoid each other. {{tag:general}} Toolboxes such as histoCAT[@schapiro2017] and Squidpy[@palla2022squidpy] provide analyses of this kind for spatial data.

Shuffling every label across the whole section assumes any cell could have been anywhere. In layered tissue that is false, and two types that merely share a layer will look attracted. Shuffling within regions asks a sharper question. {{tag:general}}

When positions are treated as points, **Ripley's K** counts neighbours within growing distances and compares the count with what a random scatter would give[@ripley1977]. It needs care at the edges of the region and assumes something about what "random" means there. {{tag:general}}

## Four ways to fool yourself

**1. Neighbours are not independent.** Because nearby locations resemble each other, 4,000 spots carry much less information than 4,000 independent samples. Tests of correlation between two smooth maps are therefore too confident. Clifford and colleagues proposed correcting such tests by working out a smaller effective sample size[@clifford1989].

**2. Large numbers make small effects "significant".** Report how big the effect is, not only the p-value. {{tag:general}}

**3. Spots are not replicates.** A pattern seen in one section describes that section. Comparing groups needs several people or animals ([chapter 12](12-study-design.html)). {{tag:general}}

**4. Technical patterns are patterns too.** Capture efficiency, folds and tissue damage vary across a slide, and these tests will detect them. Look at the map of total counts beside any gene map. {{tag:general}}

## Worked example: patterns in a cortex section

This uses section 151673 of the human dorsolateral prefrontal cortex study used in earlier chapters, with its hand-drawn layers[@maynard2021]. The script computes Moran's I and Geary's C for every gene detected in enough spots, then asks four questions: what changes when layers are removed, how many genes pass a significance cut with real and with shuffled positions, how the neighbourhood size matters, and how often two unrelated smooth maps look correlated. A second script repeats part of the calculation in R with the package spdep.

{{example:spatial}}

{{example:spatial-r}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
# 1. statistics, figures and the results text
conda run --no-capture-output -n spatial-py python examples/14_spatial_statistics.py

# 2. the same quantities in R, for comparison (run after step 1)
conda run --no-capture-output -n spatial-r Rscript examples/14_spatial_statistics_check.R

# 3. rebuild the book so the results appear
conda run --no-capture-output -n spatial-py node build.mjs
```

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `SAMPLE` (28) | 151673 | another section; its files are downloaded |
| `MIN_FRACTION` (29) | 0.10 | whether rarely detected genes show patterns |
| `RINGS` (30) | 1 | how a wider neighbourhood changes the ranking |
| `OTHER_RINGS` (31) | 2 and 4 | the comparison table |
| `N_PERM` (32) | 999 | how small a permutation p-value can get |
| `FDR` (33) | 0.05 | how the count of "significant" genes moves |
| `N_TOP` (34) | 10 | a longer list |
| `N_SIM` (35) | 1000 | how steady the simulated percentages are |
| `SMOOTH` (36) | 3.0 spot spacings | how smoothness drives false correlations |

Edit `examples/14_spatial_statistics.py`. Both scripts have been tested on a small made-up grid, not yet run on the real section.

## Reporting a spatial result

State the neighbour rule and its size, the transformation of the values, the statistic and software version, how significance was judged and corrected, what was shuffled, and how many sections and individuals there were. {{tag:general}}

<details class="deeper"><summary>Go deeper: the two formulas</summary>

With values `x` at `n` locations, mean `m`, and weights `w` between pairs:

`I = (n / sum of all w) × sum of w_ij (x_i − m)(x_j − m) / sum of (x_i − m)²`

`C = ((n − 1) / (2 × sum of all w)) × sum of w_ij (x_i − x_j)² / sum of (x_i − m)²`

Under no pattern, I is expected to be `−1 / (n − 1)` and C to be 1. A p-value can come from a formula that assumes a bell-shaped statistic, or from shuffling values among locations. Shuffling can give no p-value smaller than one divided by the number of shuffles plus one. {{tag:general}}

</details>

{{include:35-spatial-statistics-widget}}

## Common confusions

- **A high Moran's I does not say what the pattern is.**
- **A significant gene is not necessarily an interesting one.**
- **Being neighbours is not the same as communicating** ([chapter 37](37-communication.html)).
- **Shuffling is only as good as its assumption** about what could have been where.
- **Thousands of spots from one section are still one sample.**

## Check yourself

<details class="answer"><summary>A gene has Moran's I of 0.6 in a layered tissue. What might this mean, and what would you check?</summary>

It may simply be higher in one layer than another. Remove the layer averages, or analyse within a layer, and see how much pattern is left.

</details>

<details class="answer"><summary>You run 999 shuffles and none reaches the observed value. What p-value do you report?</summary>

0.001, which is one divided by 1,000. It means "at most about this", not zero.

</details>

<details class="answer"><summary>Two cell types are neighbours far more often than after shuffling all labels. Do they interact?</summary>

Not shown. They may share a region. Shuffle within regions, and remember that contact is not signalling.

</details>

<details class="answer"><summary>Why can two unrelated maps show a strong correlation?</summary>

If each map is smooth, large areas move together, so the number of independent observations is far smaller than the number of spots.

</details>

## What is not covered or not verified here

- The neighbour rules, the reading of the statistics, the advice on shuffling, pitfalls and reporting, and the formulas are standard knowledge not checked against a source.
- The Moran, Geary, Anselin, Getis and Ripley papers were checked as records only and are cited as origins.
- The method, benchmark, toolbox and Clifford papers were checked by abstract only.
- The worked example computes Moran's I, Geary's C and a local Moran's I on one section. SpatialDE, SPARK, SPARK-X and nnSVG were not run, and no cell neighbourhood or point pattern analysis is included.
- The example's results are not reported in this text: the scripts are given for you to run.

## References

{{references}}
