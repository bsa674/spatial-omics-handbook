# Quality control, normalisation and batch correction

<p class="lede">Raw counts mix biology with accidents of the experiment. Three steps try to separate them: remove bad measurements, put the rest on a comparable scale, and reduce differences between batches. Each can also remove the thing you came to study.</p>

<p class="meta">Chapter 32. Reading time about 12 minutes. Helpful first: [single-cell omics](07-single-cell.html), [the maths you need](08-maths.html) and [study design](12-study-design.html).</p>

## What you will be able to do

- Choose quality checks suited to the kind of data.
- Explain why a fixed cut-off can remove a tissue region.
- Say what normalisation assumes and when that assumption fails.
- Describe what batch correction methods change.
- Judge a correction by what it preserves as well as by what it mixes.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

{{include:32-qc-normalisation-steps}}

Work on a copy. Keep the raw counts unchanged, because several later methods need them. {{tag:general}}

## Quality control

[[quality control|Quality control]] asks which measurements are too poor to use. What to look at depends on the technology {{tag:general}}:

| Data | Common measures |
| --- | --- |
| Capture arrays | Counts and genes per spot, mitochondrial share, whether the spot is under tissue |
| Imaging transcriptomics | Molecules and genes per cell, cell area, blank or negative-control calls, decoding quality |
| Multiplexed protein imaging | Background, saturation, antibody controls, lost tissue between cycles |
| Mass spectrometry imaging | Total signal per pixel, mass accuracy, matrix and background peaks |
| Spatial ATAC | Fragments per pixel, enrichment at gene starts |

Look at each measure **on the tissue**, not only as a histogram. A patch of low counts shaped like a fold, a bubble or an edge is probably technical. One shaped like an anatomical structure may not be. {{tag:general}}

### Low is not the same as bad

White matter, fat, necrosis and dense collagen can give low counts for biological reasons. A cut-off chosen on one tissue region, or borrowed from dissociated cells, can erase them. {{tag:general}} The mitochondrial share has the same problem: it is high in damaged cells and also in some healthy ones. {{tag:general}}

**SpotSweeper** compares each spot with its spatial neighbourhood instead of with the whole section, to find local outliers and regional artefacts; its authors argue that checks borrowed from single-cell work are confounded by tissue biology[@totty2025].

### Signal that moved

In capture arrays some RNA is detected away from where it was. SpotClean models this **spot swapping** and adjusts counts[@ni2022]. [Segmentation errors](31-segmentation.html) are the cell-level version of the same problem. {{tag:general}}

### Record what you remove

Report the thresholds, how many spots or cells each removed, and where they were. Rerun a key result without the filter. {{tag:general}}

## Normalisation

[[normalisation|Normalisation]] adjusts for differences in how much was measured in each spot or cell. The common recipe divides by the total, multiplies by a constant and takes a logarithm. It assumes that the total mostly reflects measurement efficiency. {{tag:general}}

Alternatives model the counts directly:

- **sctransform** uses residuals from a negative binomial regression that includes sequencing depth[@hafemeister2019].
- **Analytic Pearson residuals** are a simpler form of the same idea; their authors report that they outperform other methods at finding variable genes[@lause2021].

More complex is not always better. A comparison of transformations for single-cell data found that a simple logarithm with a pseudo-count, followed by [[principal component analysis]], performed as well as or better than more sophisticated options[@ahlmann2023].

**In tissue the assumption can break.** The total can differ between regions because regions differ in cell number, size and activity. A 2024 study reported that library size is associated with tissue structure, and that removing it with common single-cell methods harms the identification of spatial domains; its authors advise against correcting spatial data for library size before analysis[@bhuva2024]. That is one position in an open question. A practical response is to run the main analysis with and without, and say what changes. {{tag:general}}

For imaging data with a small, chosen gene panel, the total depends on which genes were chosen. Dividing by it, or by cell area, rests on assumptions that deserve a stated reason. {{tag:general}}

## Batch correction

A [[batch effect]] is a difference caused by processing rather than biology. [Chapter 12](12-study-design.html) covers preventing them. Correction afterwards is the weaker tool. {{tag:general}}

| Method | What it does |
| --- | --- |
| Scaling genes within each batch | Gives each gene the same mean and spread in every batch {{tag:general}} |
| ComBat | Estimates per-gene shifts and spreads for each batch, borrowing strength across genes[@johnson2007] |
| Harmony | Adjusts the reduced coordinates so that cells group by type rather than by data set[@korsunsky2019] |
| Neural network models | Learn a shared representation with batch as a known input {{tag:general}} |

What benchmarks say, for **dissociated single-cell** data:

- A 2020 comparison of 14 methods recommended Harmony, LIGER and Seurat 3, suggesting Harmony first because it was fast[@tran2020].
- A larger 2022 benchmark found scANVI, Scanorama, scVI and scGen did well, especially on complex tasks, and that scaling pushes methods towards removing batch differences at the cost of biology[@luecken2022].

The two recommend different tools. They used different data, methods and scores, and neither tested tissue sections.

### Over-correction and confounding

If one condition was processed in one batch and the other in another, no method can tell which difference is which. {{tag:general}} Even with a design that is only unbalanced, adjusting for batch while "protecting" the group difference can produce falsely confident results[@nygaard2016].

{{include:32-qc-normalisation-confounded}}

For tests between conditions, it is usually better to keep the original values and include batch as a term in the statistical model, with samples rather than cells as replicates. Use corrected coordinates for grouping and display. {{tag:general}}

## Worked example: three people, one tissue

{{example:batch}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-py python examples/11_qc_normalisation_batch.py
conda run --no-capture-output -n spatial-py node build.mjs
```

Running the script replaces the results shown above with yours after the rebuild. The results as first published are saved in `examples/output_original/`. Some sentences in the results and elsewhere in the chapter quote the original numbers or settings and will not change by themselves.

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `SAMPLES` (29) | three sections | other sections, including two from one person |
| `K` (33) | 30 | the neighbourhood used to score mixing and layers |
| `N_PCS` (33) | 30 | more or fewer components |
| `N_HVG` (33) | 2000 | more or fewer genes |
| `CUT` (33) | 1500 UMIs | which layers lose most spots to one fixed cut-off |
| the `3` in `mad_low` (69) | 3 | a stricter or looser outlier rule |

- Edit `examples/11_qc_normalisation_batch.py`.

## A checklist

1. Plot quality measures on every section before choosing thresholds.
2. Judge each sample against itself, then compare samples.
3. Check which regions and cell types a filter removes.
4. Keep raw counts; record every transformation.
5. Measure both mixing and preservation of known biology.
6. Repeat the main finding with a different choice.

{{tag:general}}

<details class="deeper"><summary>Go deeper: measuring mixing and preservation</summary>

Mixing scores ask whether a cell's neighbours come from many batches. The score in the example is the share from its own batch; others, such as LISI and kBET, refine the idea[@tran2020]. Preservation scores ask whether known groups stay together. {{tag:general}}

Both have traps. A method that scrambles everything mixes perfectly. A score built on labels that were derived from the same data rewards agreement with itself. And if samples really differ in composition, perfect mixing is the wrong target: with batches of unequal composition, some separation should remain. {{tag:general}}

</details>

## Common confusions

- **Filtering is not neutral.** It changes which tissue is analysed.
- **Normalised does not mean comparable.** It means adjusted under an assumption.
- **A well mixed plot is not a correct one.**
- **Corrected values are not new measurements.** Do not treat them as raw data in tests.
- **Batch and patient are often the same thing.** Then removing "batch" removes patients' differences too.

## Check yourself

<details class="answer"><summary>Your filter removes 40% of spots in one region and 1% elsewhere. What now?</summary>

Look at the region. If it is real tissue with naturally low counts, lower or change the rule, and report results with and without those spots.

</details>

<details class="answer"><summary>Why might total counts carry biological information in a tissue section?</summary>

Regions differ in how many cells a spot covers and how much RNA they hold, so the total varies with anatomy.

</details>

<details class="answer"><summary>All tumours were stained in March and all normals in April. Can Harmony separate tumour from month?</summary>

No. The two are the same split. The design has to be changed or the claim limited.

</details>

<details class="answer"><summary>A method mixes samples perfectly but a rare structure seen in one patient has vanished. Is it a success?</summary>

No. It removed real difference. Check preservation as well as mixing.

</details>

## What is not covered or not verified here

- The table of quality measures, the descriptions of filtering practice and the checklist are standard knowledge not checked against a source.
- All method and benchmark papers cited in this chapter were checked by abstract only.
- No benchmark of batch correction on spatial data is cited, and methods that use spatial position are not discussed here.
- Integration with single-cell references is covered in chapters 34 and 39.
- The worked example uses three sections of one tissue and one technology, with one setting per method.

## References

{{references}}
