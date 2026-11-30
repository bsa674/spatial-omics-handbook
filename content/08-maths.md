# The maths you need

<p class="lede">Spatial data are mostly counts, thousands of them per location, and conclusions come from comparing them. A small set of ideas covers most of what the later chapters use. Each is shown here with numbers small enough to check by hand.</p>

<p class="meta">Chapter 8. Reading time about 13 minutes. Helpful first: <a href="07-single-cell.html">single-cell omics</a>. School algebra is enough.</p>

## What you will be able to do

- Say why counts vary even when nothing biological differs.
- Choose between a Poisson and a negative binomial picture of noise.
- Apply a log transform and compute simple distances.
- Explain principal components and neighbour graphs in plain words.
- Run a Benjamini-Hochberg correction by hand.
- Spot common traps with correlation and with replicates.

All example numbers in this chapter are invented for practice {{tag:teach}}. Textbook facts that were not checked against a source are marked {{tag:general}}, and the numbered references say how each was checked.

## Counts and their noise

[[Count data]] are whole numbers: molecules of a gene in a cell or spot. Counting is a form of sampling. Even if two cells held exactly the same RNA, you would capture slightly different numbers from each.

Two summaries describe a set of counts. The [[mean]] is the average. The [[variance]] is the average squared distance from the mean. For counts `2, 4, 4, 6` the mean is 4, the squared distances are `4, 0, 0, 4`, and the sample variance (dividing by one less than the number of values) is `8 / 3 = 2.7` {{tag:general}}.

### Poisson: the pure sampling case

The [[Poisson distribution]] describes counts of independent events at a steady average rate. If the mean is `m`, the probability of seeing zero is `exp(-m)`, and the variance equals `m` {{tag:general}}.

For `m = 2`:

| Count | Probability |
| --- | --- |
| 0 | 0.135 |
| 1 | 0.271 |
| 2 | 0.271 |
| 3 | 0.180 |
| 4 or more | 0.143 |

So a gene averaging two molecules per cell is missed entirely in about one cell in seven, by chance alone. Many zeros in sparse data are therefore expected. Work on molecule counts with UMIs has reported that droplet data do not need an extra "zero inflation" term on top of count sampling[@townes2019;@svensson2020].

### Negative binomial: extra spread

Real samples also differ for biological reasons, so counts often spread more than Poisson allows. This is [[overdispersion]]. The [[negative binomial distribution]] adds a dispersion parameter `a`:

`variance = m + a × m²`

With `m = 10`: a Poisson variance is 10, while a negative binomial with `a = 0.2` has `10 + 0.2 × 100 = 30`. Notice that the extra term grows with the square of the mean, so it matters most for highly expressed genes. With `m = 1` the same `a` gives 1.2, barely different from Poisson.

DESeq, a method for comparing sequencing counts, is built on the negative binomial with variance linked to the mean[@anders2010]. For single-cell data, an analysis of 59 datasets found Poisson adequate for sparse data but clear overdispersion for genes sequenced deeply enough[@choudhary2022]. A study of control data without biological variation found technical noise close to Poisson with only moderate overdispersion[@lause2021]. These need not conflict. One looked at controls with no biological variation and the other at biological datasets of differing depth, and how much extra spread you see is likely to depend on both. {{tag:general}}

## Log transforms

Counts span a wide range, and large ones dominate any average or distance. A logarithm compresses them. Because `log(0)` is undefined, a [[pseudo-count]] (usually 1) is added first.

| Count | 0 | 1 | 3 | 7 | 15 |
| --- | --- | --- | --- | --- | --- |
| log2(count + 1) | 0 | 1 | 2 | 3 | 4 |

Each step of 1 in log2 means a doubling of `count + 1`. Differences of logs are therefore ratios: `3 - 1 = 2` means fourfold {{tag:general}}.

**Scale first.** Cell A has 5 molecules of a gene among 1,000 in total. Cell B has 20 among 4,000. Dividing by the total and multiplying by 10,000 gives 50 for both.

Two cautions. The pseudo-count has a large effect on small counts, and dividing by the total turns values into shares: if one gene rises sharply, every other share falls even though those genes did not change {{tag:general}}. Statistical alternatives exist, yet in one benchmark the plain logarithm followed by principal component analysis held up as well as or better than more elaborate transformations[@ahlmanneltze2023]. Others have argued from different tests that residuals from a count model do better, especially at picking variable genes[@lause2021].

## Distances

Many methods ask how different two cells are. Treat each cell as a point whose coordinates are its gene values. {{tag:general}}

For `A = (1, 2)` and `B = (4, 6)`:

- **Euclidean** (straight line): `sqrt(3² + 4²) = 5`
- **Manhattan** (along the grid): `3 + 4 = 7`

Now take `C = (10, 20)`, ten times A. The Euclidean distance from A to C is `sqrt(9² + 18²) = 20.1`, large. **Cosine similarity**, which compares only the direction of the two points seen from zero, equals 1: identical proportions. Neither is correct in general. The choice states what you consider "the same".

With thousands of noisy dimensions, distances between points become less informative, one reason to reduce dimensions first. {{tag:general}}

## Principal component analysis

[[Principal component analysis]] (PCA) finds new axes that are uncorrelated and capture, in turn, as much variance as possible[@jolliffe2016].

Take four cells measured on two genes, already centred so each gene averages zero:

`(-2, -1), (-1, -2), (1, 2), (2, 1)`

The two genes rise together, so the points stretch along the diagonal.

1. Variance of each gene: `(4 + 1 + 1 + 4) / 3 = 3.33`
2. Covariance (how they move together): `(2 + 2 + 2 + 2) / 3 = 2.67`
3. When both variances are equal, the diagonal direction `(1, 1)` has variance `3.33 + 2.67 = 6.0`, and the opposite diagonal `(1, -1)` has `3.33 - 2.67 = 0.67`.

The first principal component is the diagonal. It holds `6.0 / 6.67 = 90%` of the variation, so one number per cell keeps most of the picture.

What PCA does not do: it does not know which variation is interesting. Sequencing depth, batch or stress can easily be the largest source and take the first component. {{tag:general}}

<details class="deeper"><summary>Go deeper: loadings, scores and eigenvalues</summary>

The weights that define an axis are its **loadings**, here `0.71` and `0.71`. A cell's position along the axis is its **score**: for `(2, 1)` it is `0.71 × 2 + 0.71 × 1 = 2.1`. The variance along each axis is an **eigenvalue** of the covariance matrix, and finding the components means solving that eigenvalue problem[@jolliffe2016]. Scaling each gene to equal variance before PCA changes the result, because it gives quiet and loud genes the same weight {{tag:general}}.
</details>

## Nearest-neighbour graphs

A [[k-nearest-neighbour graph]] links each point to its `k` closest points. Put four cells on a line at positions `0, 1, 3, 7` and use `k = 1`:

| Cell at | Nearest neighbour |
| --- | --- |
| 0 | 1 |
| 1 | 0 |
| 3 | 1 |
| 7 | 3 |

The relation is not mutual: 7 chooses 3, but 3 chooses 1. Every point also gets a neighbour, even the isolated one at 7. The graph can be built on expression (similar cells) or on tissue coordinates (adjacent cells). Always check which one a paper means. {{tag:general}}

## Hypothesis tests

A test starts from a [[null hypothesis]], such as "the two groups do not differ". The [[p-value]] is the probability, if that were true, of a result at least as extreme as the one observed. It is not the probability that the null hypothesis is true. {{tag:general}}

A [[permutation test]] makes this concrete. A gene measures `5, 6, 7` in three treated animals and `1, 2, 3` in three controls. If treatment did nothing, any three of the six values could have carried the label "treated". There are 20 ways to choose them. Only two (the observed one and its mirror image) give a difference in means as large as 4. So `p = 2 / 20 = 0.10`.

Even a perfect separation gives only 0.10 here. With three against three, this test cannot go lower, however large the effect.

### What counts as one observation

An individual animal or patient is a [[biological replicate]]. A thousand cells from one animal are not a thousand replicates, because they share that animal's quirks. Treating them as independent is [[pseudoreplication]]. A comparison of differential expression methods found that those ignoring variation between replicates were biased towards false discoveries, and that widely used ones could report hundreds of differences where no biological difference existed[@squair2021]. A common remedy is to add up counts per cell type per individual and test the individuals {{tag:general}}.

## Multiple testing

Test 20,000 genes at the 0.05 level when none truly differs, and about `20,000 × 0.05 = 1,000` will pass by chance. This is the [[multiple testing]] problem. {{tag:general}}

Two answers:

- **Bonferroni** divides the threshold by the number of tests: `0.05 / 20,000 = 0.0000025`. It guards against even one false positive and is strict {{tag:general}}.
- **[[False discovery rate]] (FDR)** control limits the expected share of false positives among the results you accept. Benjamini and Hochberg gave a simple procedure and showed that it controls this rate for independent tests, with more power than the stricter approach[@benjamini1995].

### Worked example

Ten genes, sorted p-values, target FDR 0.05. Compare the value at rank `i` with `i / 10 × 0.05`.

| Rank | p-value | Threshold | At or below? |
| --- | --- | --- | --- |
| 1 | 0.001 | 0.005 | yes |
| 2 | 0.004 | 0.010 | yes |
| 3 | 0.012 | 0.015 | yes |
| 4 | 0.018 | 0.020 | yes |
| 5 | 0.031 | 0.025 | no |
| 6 | 0.040 | 0.030 | no |
| 7 to 10 | 0.12, 0.30, 0.55, 0.90 | 0.035 to 0.050 | no |

{{include:08-maths-bh}}

Take the largest rank that says yes (4) and accept it and all smaller ones. Compare:

| Rule | Genes accepted |
| --- | --- |
| Uncorrected, p below 0.05 | 6 |
| Benjamini-Hochberg, FDR 0.05 | 4 |
| Bonferroni, p below 0.005 | 2 |

{{include:widget-fdr}}

Try setting the number of true genes to zero: the uncorrected rule still accepts dozens. Then raise the effect size and watch how many true genes each rule recovers.

An FDR of 0.05 does not mean each accepted gene has a 5% chance of being wrong. It describes the list on average. Storey and Tibshirani introduced the **q-value**, a per-result measure expressed in FDR terms[@storey2003]. Corrections cannot rescue p-values that were wrong to begin with, for instance from pseudoreplication.

## Correlation pitfalls

[[Correlation]] (Pearson's `r`) measures how well two quantities follow a straight line, from -1 to 1 {{tag:general}}.

**Mixing groups creates it.** Cell type 1 has points `(1,1), (1,2), (2,1), (2,2)`: within it, `r = 0`. Cell type 2 has `(8,8), (8,9), (9,8), (9,9)`: again `r = 0`. Pool all eight and `r = 0.98`. The two genes do not move together in any cell; they merely mark the same type.

Other traps {{tag:general}}:

- **Depth.** Cells with more total counts tend to have more of everything.
- **Shares.** Proportions that must sum to 1 are forced to correlate negatively.
- **Outliers.** One extreme point can produce or hide a trend.
- **Zeros.** Two sparse genes can look unrelated simply because molecules are missed.
- **Cause.** Correlation does not say which drives which, or whether a third factor drives both.

## Spatial autocorrelation: a preview

[[Spatial autocorrelation]] asks whether neighbouring locations resemble each other more than chance would suggest. **Moran's I** is a classic measure[@moran1950]. Positive values mean neighbours are alike, negative values that they alternate.

Four spots in a row, each neighbouring the next, with a gene on (1) or off (0). Subtract the mean (0.5) to get deviations of `+0.5` or `-0.5`. Then `I` is the number of spots divided by the number of neighbour links, times the sum over links of the product of the two deviations, divided by the sum of squared deviations (here 1). Count each link in both directions, so there are 6.

| Pattern | Products over 3 links, doubled | Moran's I |
| --- | --- | --- |
| `1 1 0 0` (patch) | `2 × (0.25 - 0.25 + 0.25) = 0.5` | `4/6 × 0.5 = 0.33` |
| `1 0 1 0` (alternating) | `2 × (-0.75) = -1.5` | `4/6 × -1.5 = -1.0` |

With few spots the value expected for random arrangements is not zero but slightly negative, `-1 / (n - 1)` {{tag:general}}. Judge significance by shuffling, as above. Model-based tests such as SpatialDE look for genes whose expression varies with position[@svensson2018]. Chapter 35 goes further.

## Common confusions

- **Zero does not mean absent.** With a low mean, zeros are expected.
- **A small p-value is not a large effect.** With huge numbers of cells, trivial differences become "significant".
- **FDR is not the p-value.** It concerns a whole list.
- **Neighbours in a graph may not be neighbours in tissue.**

## Check yourself

<details class="answer"><summary>1. A gene has mean 4 and variance 20 across cells. Is Poisson adequate, and what dispersion would a negative binomial need?</summary>

No, Poisson would give variance 4. From `20 = 4 + a × 16`, `a = 1`. Remember that mixing cell types also inflates variance.
</details>

<details class="answer"><summary>2. What is log2(31 + 1)?</summary>

5, because 32 is 2 to the power 5.
</details>

<details class="answer"><summary>3. In the worked example, suppose the fifth and sixth p-values were 0.027 and 0.029. How many genes pass?</summary>

Six. The fifth is above its own threshold of 0.025, but the sixth is below its threshold of 0.030, so the sixth and every smaller p-value are accepted, the fifth included.
</details>

<details class="answer"><summary>4. One mouse per condition, 5,000 cells each. How many replicates per group?</summary>

One. No test on the cells can say how much mice differ from each other.
</details>

<details class="answer"><summary>5. Two genes correlate strongly across all cells of a tissue. What would you check?</summary>

The correlation within each cell type, and its relation to total counts.
</details>

## What is not covered or not verified here

- Regression, Bayesian models and optimal transport, which appear in later analysis chapters, are not introduced.
- The Moran reference was checked only as a record; the formula and the expected value under randomness are general background.
- The report that droplet data are not zero-inflated has no abstract in PubMed; only its title and record were checked.
- Distance, probability and correlation facts marked general knowledge were not checked against a textbook.

## References

{{references}}
