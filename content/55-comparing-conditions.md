# Comparing conditions

<p class="lede">Most studies end with a comparison: diseased against healthy, treated against untreated, responders against the rest. The data hold thousands of cells but only a handful of people, and the analysis has to respect that.</p>

<p class="meta">Chapter 55. Reading time about 10 minutes. Helpful first: study design (chapter 12), clustering and cell typing (chapter 33) and domains and niches (chapter 36).</p>

## What you will be able to do

- Name which of three different comparisons you are making.
- Build pseudobulk values and test them with the donor as the unit.
- Explain why cell type shares cannot be tested one at a time without care.
- Set up a paired comparison.
- Turn a gene list into a cautious interpretation.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. {{tag:teach}} marks invented numbers.

## Three different questions

{{include:55-comparing-conditions-flow}}

| Question | Example | What is compared |
| --- | --- | --- |
| Expression | Do macrophages in the tumour edge express a gene more in one group? | Gene levels within one cell type or region |
| Abundance | Are there more T cells in one group? | Cell type shares or densities |
| Arrangement | Do T cells sit closer to tumour cells in one group? | A spatial summary per section |

In all three, compute **one number (or one profile) per biological replicate**, then compare the replicates. {{tag:general}}

## Why not test the cells

Cells from one person resemble each other. Treating each as independent is [[pseudoreplication]][@lazic2010]. For single-cell expression data, methods that ignore variation between biological replicates were shown to be prone to false discoveries[@squair2021], and methods that account for individuals have been proposed[@zimmerman2021]. Spatial data add a second layer of dependence, because neighbours resemble each other too. {{tag:general}}

## Expression: pseudobulk

[[pseudobulk|Pseudobulk]] means adding up the raw counts of all cells of one type, in one region, from one donor. Each donor then gives one profile, and the problem looks like ordinary bulk RNA sequencing. {{tag:general}}

Invented example. {{tag:teach}} Gene X has these summed counts per million in macrophages:

| Group | Donor 1 | Donor 2 | Donor 3 |
| --- | --- | --- | --- |
| Control | 40 | 55 | 47 |
| Disease | 90 | 62 | 120 |

The comparison is three numbers against three numbers, however many macrophages stood behind each.

Established tools for such tables include DESeq2[@love2014], edgeR[@robinson2010] and limma[@ritchie2015]. They were built for bulk expression data and share information across genes to cope with few replicates. A study of single-cell data from several samples and conditions compared pseudobulk approaches with cell-level mixed models using simulations, and its software, muscat, offers both[@crowell2020].

Choices to make before looking {{tag:general}}:

- which cell types or regions to test, and the smallest number of cells a donor needs to be included
- which genes are expressed enough to test
- which other variables go into the model: batch, slide, sex, age
- how [[multiple testing]] is corrected

**Spots that mix cells** need extra care: a change in a spot can mean a change in expression or a change in which cells are there. One method, C-SIDE, was designed to estimate differential expression within cell types while accounting for the mixture[@cable2022cside].

## Abundance: shares are tied together

If one cell type's share rises, the others' shares must fall, because all shares add to 100%. This is [[compositional data]].

{{include:55-comparing-conditions-composition}}

Methods made for this include scCODA, a Bayesian model for compositional single-cell data[@buttner2021]; propeller, which tests differences in proportions between conditions in experiments with replicates[@phipson2022]; and Milo, which tests small overlapping neighbourhoods of similar cells instead of fixed clusters[@dann2022]. All three were presented for dissociated single-cell data. {{tag:general}}

Two further points for tissue {{tag:general}}:

- A **density** (cells per mm²) is not tied in the same way as a share, but it depends on which region was imaged.
- A section chosen to contain tumour will differ from one chosen at random. Record how regions were picked.

## Arrangement

Compute one summary per section, such as the median distance from each T cell to the nearest tumour cell, or the share of neighbours of a given type. Then compare donors. If a donor has several sections, combine them first. {{tag:general}}

A summary like this changes with cell abundance: more tumour cells give shorter distances by chance. Compare with a shuffled arrangement within each section, and test the difference from chance (<a href="35-spatial-statistics.html">chapter 35</a>). {{tag:general}}

## Designs that help

| Design | What it buys |
| --- | --- |
| Paired (before and after, lesion and normal, from the same person) | Differences between people cancel |
| Conditions spread across slides and runs | Batch cannot masquerade as the effect |
| More donors rather than more cells | The only way to learn how people vary |
| A planned list of comparisons | Fewer tests, less temptation |

{{tag:general}}

With very few donors there is a hard floor. For an exact two-sided rank test with three against three, no result can give p below 0.1 (<a href="54-projects-glossary.html">chapter 54</a>, exercise 7). Model-based methods can report smaller values, but only by relying on assumptions. {{tag:general}}

{{include:55-comparing-conditions-minp}}

## From a gene list to a meaning

A list of genes is rarely the answer you want. {{tag:general}}

- **Gene set enrichment** asks whether genes of a known group sit together at the top or bottom of a ranked list. GSEA is a widely cited method for it[@subramanian2005].
- **Activity inference** scores pathways or regulators from prior knowledge; decoupleR collects several such methods[@badia2022].
- **Regulatory networks** link transcription factors to likely targets; SCENIC infers them from single-cell RNA data[@aibar2017].

Cautions {{tag:general}}: a targeted panel was chosen by someone, so the background for enrichment must be the panel, not the genome. Gene sets overlap and carry the biases of what has been studied. An inferred activity or network is a hypothesis.

## Worked example

The script has three parts. Parts 1 and 2 simulate data where the truth is known, so you can count false calls. Part 3 compares two cortex layers in three people's sections[@maynard2021], first treating spots as replicates and then using one value per person and layer. Layers are not "conditions", but the arithmetic of a paired comparison is the same.

{{example:comparing}}

### Run it yourself

Parts 1 and 2 need no data. Part 3 uses files downloaded for <a href="32-qc-normalisation.html">chapter 32</a> and is skipped if they are absent. Environments: see <a href="00-setup.html">Set up and download</a>. In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-py python examples/19_comparing_conditions.py
conda run --no-capture-output -n spatial-py node build.mjs
```

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `DONORS` (32) | 4 | how replicates change what is found |
| `CELLS` (33) | 300 | whether more cells rescue the cell-level test or worsen it |
| `CHANGED` (35) | 50 | rare against common true effects |
| `FOLD` (36) | 2.0 | smaller effects |
| `DONOR_SD` (37) | 0.3 | donors that are more or less alike (try 0) |
| `DONOR_SWEEP` (39) | 3, 4, 6, 10 | your own study sizes |
| `BOOST` (42) | 2.0 | a stronger or weaker abundance change |
| `LAYER_A, LAYER_B` (44) | L4, L5 | another pair of layers |
| `SEED` (45) | 0 | how much one simulated study differs from the next |

The script has been run only to check that it completes, with made-up files for part 3. Its t-test on log values is a teaching stand-in for DESeq2, edgeR or limma.

## Common confusions

- **More cells do not make more replicates.**
- **A falling share does not mean cells were lost.**
- **A paired design analysed as unpaired throws information away.**
- **An enriched gene set is not proof that a pathway is active.**
- **Not significant with three donors does not mean no difference.**

## Check yourself

<details class="answer"><summary>1. You have 4 patients per group and 50,000 cells each. What goes into the test of one gene in one cell type?</summary>

Eight values, one per patient.
</details>

<details class="answer"><summary>2. Tumour cells go from 20% to 60% of cells. T cells go from 20% to 10%. Did the number of T cells fall?</summary>

You cannot tell from shares. With the same number of other cells, doubling or tripling tumour cells alone lowers the T cell share.
</details>

<details class="answer"><summary>3. All cases were run on slide 1 and all controls on slide 2. What can the analysis do?</summary>

It cannot separate the condition from the slide. The design has to change.
</details>

<details class="answer"><summary>4. Why is the gene panel the correct background for enrichment on targeted data?</summary>

Genes outside the panel could never appear in the list, so including them makes panel themes look enriched.
</details>

## What is not covered or not verified here

- Sources were checked by record and abstract. Their full recommendations and benchmarks are not reproduced.
- The three abundance methods and the gene list tools were not run here.
- Mixed models are mentioned but not explained.
- Power calculation for spatial studies is not covered; see <a href="12-study-design.html">chapter 12</a> for design.
- The worked example's results are not reported in this text. Run it to see them.

## References

{{references}}
