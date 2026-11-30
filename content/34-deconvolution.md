# Deconvolution

<p class="lede">A spot on a capture array often holds several cells, and their RNA is measured together. Deconvolution estimates which cell types contributed, and how much, by comparing the mixture with profiles from single cells.</p>

<p class="meta">Chapter 34. Reading time about 7 minutes. Helpful first: [spot arrays](18-spot-arrays.html), [single-cell omics](07-single-cell.html) and [clustering and cell typing](33-clustering-typing.html).</p>

## What you will be able to do

- Explain what a deconvolution method assumes and what it returns.
- Tell a share of RNA from a share of cells.
- Test a method on mixtures whose make-up you know.
- Say what happens when the reference is missing a type.
- Report results without reading more into them than they hold.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or simulated numbers.

## The problem

On a [[spot]] array such as standard Visium, one measurement can add together the RNA of several cells. Calling such a spot "an astrocyte" throws away the rest. [[deconvolution]] instead asks for proportions: perhaps half of one type, a third of another and the remainder of a third. {{tag:general}}

It needs two things: the spatial counts, and a **reference**, which is usually single-cell or [[single-nucleus RNA sequencing]] of similar tissue with the cells already named. The reference supplies one average expression profile per type. {{tag:general}}

{{include:34-deconvolution-model}}

## How the estimate is made

The simplest version is [[non-negative least squares]]: find the weights, none below zero, whose weighted sum of profiles lies closest to the spot. Rescale the weights to add to 100%. {{tag:general}}

Dedicated methods add a model of how counts vary. They also try to handle the [[platform effect]]: the reference and the spatial assay capture some genes more readily than others.

| Method | Idea |
| --- | --- |
| RCTD | A statistical model of counts per spot that estimates gene-by-gene platform effects[@cable2022] |
| cell2location | A Bayesian model that also shares information across locations[@kleshchevnikov2022] |
| SPOTlight | Non-negative matrix factorisation started from marker genes, then non-negative least squares[@elosuabayes2021] |
| CARD | Uses the tendency of nearby locations to have similar make-up[@ma2022card] |
| Tangram | Maps individual reference cells onto the spatial data[@biancalani2021] |

Some methods can also run without a reference, finding recurring expression patterns that then have to be named by hand. {{tag:general}}

## What the benchmarks say

Three independent comparisons do not agree on a single winner.

| Study | Compared | Reported as best |
| --- | --- | --- |
| 2022[@li2022] | 16 integration methods, on paired and simulated data | cell2location, SpatialDWLS and RCTD for deconvolution |
| 2023[@li2023deconv] | 18 methods, 50 real and simulated data sets | CARD, cell2location and Tangram |
| 2024[@sangaram2024] | 11 methods, mostly simulated mixtures from mouse and human data | cell2location and RCTD |

The 2024 study also found that plain non-negative least squares did better than almost half of the dedicated spatial methods, and that all methods did markedly worse where some cell type was very abundant or very rare[@sangaram2024]. Each ranking holds for its data, metrics and software versions. A simple baseline is worth running beside whatever else you use. {{tag:general}}

## Share of RNA is not share of cells

Cell types differ in how much RNA they hold. A method that explains counts is estimating who contributed the **counts**. The RCTD paper, for example, defines its proportions as each type's contribution to the counts[@cable2022]. A large, active neuron can then outweigh several small glial cells. Turning RNA shares into cell numbers needs extra information, such as RNA content per cell or nuclei counted on the stained image. A 2023 review describes this problem for brain and blood in particular[@maden2023].

## Worked example: cortex spots

The reference is single-nucleus data from the human dorsolateral prefrontal cortex of 34 men, with and without major depression[@nagy2020]. I grouped the authors' clusters into nine broad types. The spatial data are one Visium section of the same brain region from a different study, with hand-drawn layers[@maynard2021].

Real spots have no known answer. So the first test uses **artificial spots**: nuclei from people kept out of the reference are added together, so the true make-up is known. {{tag:teach}} This is an easier problem than real tissue, because the mixtures come from the same experiment as the reference.

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

Run these from the project folder, in PowerShell, in this order.

```powershell
# 1. Build the reference, the artificial spots and the inputs for R (downloads about 413 MB the first time)
conda run --no-capture-output -n spatial-py python examples/13_deconvolution.py prepare

# 2. Run RCTD on five sets of spots
conda run --no-capture-output -n spatial-r Rscript examples/13_deconvolution_rctd.R

# 3. Run least squares, score both methods, draw the figures, write the results
conda run --no-capture-output -n spatial-py python examples/13_deconvolution.py report

# 4. Rebuild the book so the results appear below
conda run --no-capture-output -n spatial-py node build.mjs
```

Needs: `spatial-py` with scanpy and SciPy; `spatial-r` with the Bioconductor package spacexr. Step 1 reads a very large file and took more than ten minutes here. Step 2 is the slowest.

**Settings you can change** (constants near the top of `examples/13_deconvolution.py`)

| Setting | Now | Try changing it to see |
| --- | --- | --- |
| `TYPES` | nine broad types | finer or coarser types |
| `N_REF_DONORS` | 22 | a reference built from fewer people |
| `N_REF_PER_TYPE` | 1000 | a smaller reference, and a faster RCTD run |
| `N_SPOTS` | 1000 | fewer artificial spots, and a faster run |
| `N_MARKERS` | 100 | the genes used by least squares (rerun only step 3) |
| `DROPPED` | Oligodendrocyte | removing another type from the reference |

- After changing any of the first four, rerun all three analysis steps.
- To change `DROPPED`, change the same name in `examples/13_deconvolution_rctd.R` (the line starting `without <-`), then rerun steps 2 and 3.
- This chapter has no saved first results to compare with, since the example has not yet been run to the end.

### Results

{{example:deconv}}

## Reading a deconvolution result

- Compare maps with the tissue image and with single marker genes. {{tag:general}}
- Treat small proportions as uncertain; check how often the method gives a type that cannot be there. {{tag:general}}
- Rerun with a second reference or method, and report where they differ. {{tag:general}}
- Do not test for differences between samples with spots as replicates ([chapter 12](12-study-design.html)).
- Remember that proportions add to 100%: if one type rises, others must fall, even if their cell numbers did not change. {{tag:general}}

Report the method and version, the reference and how it was filtered, the list of types offered, the genes used, and whether numbers are shares of RNA or of cells. {{tag:general}}

<details class="deeper"><summary>Go deeper: why similar types are hard to separate</summary>

Least squares finds weights by matching profiles. If two profiles are nearly the same, very different pairs of weights give nearly the same sum, so small amounts of noise can move weight from one to the other. The total for the pair may be estimated well while the split between them is not. Grouping close types, or reporting them together, is often more honest than a fine split. {{tag:general}}

In symbols, a spot is modelled as `y ≈ P w`, where `y` holds the spot's gene fractions, `P` has one column per type and `w` holds the weights, all zero or above. {{tag:general}}

</details>

## Common confusions

- **Deconvolution does not separate cells.** It returns proportions, not single-cell profiles or positions.
- **A proportion of RNA is not a proportion of cells.**
- **Estimates always add to 100%**, even when the reference is incomplete.
- **A smooth, plausible map is not proof of accuracy.**
- **A benchmark winner on one tissue may not win on yours.**

## Check yourself

<details class="answer"><summary>A spot has one large neuron and three small glial cells. Why might the estimate be mostly neuron?</summary>

The method shares out counts. If the neuron supplies most of the RNA, it gets most of the weight, although it is one cell in four.

</details>

<details class="answer"><summary>Your reference lacks a type that is common in the tissue. Will the method tell you?</summary>

Usually not by itself. The weights still add to 100%, so that RNA is given to whichever offered types fit it least badly.

</details>

<details class="answer"><summary>Why build the test spots from people who are not in the reference?</summary>

Otherwise the reference contains the very cells being tested, and the score would be too good.

</details>

<details class="answer"><summary>Two methods agree closely on a real section. Does that show they are right?</summary>

No. They use the same reference and similar assumptions, so they can share the same error.

</details>

## What is not covered or not verified here

- The explanation of least squares, the advice on reading results and reporting, and the deeper note are standard knowledge not checked against a source.
- The SPOTlight, CARD, Tangram, cell2location, 2022 and 2023 benchmark and review papers were checked by abstract only.
- The example's results are not reported in this text: the scripts are given for you to run. The scoring step has not yet been run or tested.
- The example uses two methods, a simple least-squares baseline written for this book and RCTD, with one reference and one section. It is not a benchmark.
- cell2location, CARD, SPOTlight and Tangram were not run.
- No conversion from RNA shares to cell numbers was attempted, and no image-based nucleus counts were used.

## References

{{references}}
