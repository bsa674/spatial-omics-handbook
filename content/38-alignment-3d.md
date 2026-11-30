# Alignment, 3D, trajectories

<p class="lede">A section is a thin slice of something with depth and history. Aligning slices rebuilds some of the depth. Ordering cells by similarity suggests some of the history. Both involve assumptions that the data alone cannot check.</p>

<p class="meta">Chapter 38. Reading time about 6 minutes. Helpful first: [cells, tissues, histology](03-cells-tissues.html), [thick tissue](16-amplification-3d.html) and [registration](30-decoding.html).</p>

## What you will be able to do

- Distinguish rigid, affine and deformable alignment.
- Say what an alignment method uses to find the match.
- Tell stacked sections from true 3D data.
- Explain what pseudotime and RNA velocity estimate.
- Name ways to check an alignment or a trajectory.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or simulated numbers.

## Why alignment is needed

Each section is placed on its slide by hand, so it arrives turned and shifted, and often stretched, folded or torn. To compare two sections, or stack many, their coordinates must be brought into one frame. {{tag:general}}

{{include:38-alignment-3d-scene}}

{{include:38-alignment-3d-transforms}}

The scene's last step shows a real hazard. Alignment that makes neighbouring slices look as similar as possible tends to straighten anything that truly slants or curves. Marks made before cutting, an image of the uncut block, or knowledge of anatomy can hold the shape. {{tag:general}}

## What methods use to find the match

| Method | Idea |
| --- | --- |
| PASTE | Optimal transport that weighs both similarity of expression and physical distances between spots[@zeira2022] |
| STalign | Smooth, locally varying deformations that can handle partly matching tissue[@clifton2023] |
| GPSA | A Gaussian process model that maps samples into a common coordinate system using the measured values[@jones2023] |
| SPACEL | A deep learning toolkit whose alignment module stacks consecutive slices[@xu2023spacel] |

Images offer another route: landmarks or image registration on the stained section ([chapter 30](30-decoding.html)). {{tag:general}}

## Checking an alignment

- Apply a known turn or distortion and see whether it is recovered. This tests the method on an easier problem than reality. {{tag:general}}
- Hold back some landmarks and measure how close they land. {{tag:general}}
- Check that labels made independently on each section agree where they overlap. Agreement within a layer cannot detect sliding along it. {{tag:general}}
- Look at the overlay. {{tag:general}}

## Stacked sections and true 3D

A stack of thin sections samples a volume with gaps. Cells cut in two may be counted twice, and structure between sections is missing. True 3D methods measure through thick tissue ([chapter 16](16-amplification-3d.html)). {{tag:general}} Serial sectioning can still go a long way: 3D imaging mass cytometry rebuilt breast cancer tissue from many sections and revealed organisation not visible in two dimensions[@kuett2022].

## Trajectories

Cells in one sample are caught at different stages of a process. **Pseudotime** orders them by similarity, so that gene expression can be followed along the order; Monocle introduced this for single-cell RNA data[@trapnell2014]. A 2019 benchmark of 45 trajectory methods found them complementary, with the best choice depending mainly on the size of the data and the shape of the trajectory[@saelens2019].

Pseudotime has no clock. It does not say how long anything takes, and the algorithm does not know which end is the start unless told. {{tag:general}}

**RNA velocity** uses the balance of unspliced and spliced RNA to estimate the direction in which a cell's expression is changing over hours[@lamanno2018]. A 2021 review sets out limitations and pitfalls of velocity modelling and how some may be addressed[@bergen2021].

In space, an order of cells can be compared with position: does a proposed differentiation path run from where precursors live to where mature cells live? Agreement is supportive, not proof, since cells may migrate and neighbours may be alike for other reasons. {{tag:general}}

## Worked example: two neighbouring sections

The script aligns two serial sections from one person[@maynard2021] using rigid moves only. First it makes a damaged, turned copy of one section, where the right answer is known. Then it aligns the real neighbour and checks whether overlapping spots carry the same hand-drawn layer. Three approaches written for this book are compared: outline axes, closest points on the spot positions, and a fit guided by expression.

{{example:alignment}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

```powershell
conda run --no-capture-output -n spatial-py python examples/18_alignment.py
conda run --no-capture-output -n spatial-py node build.mjs
```

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `FIXED, MOVING` (31) | 151673, 151674 | other pairs, including sections from different people |
| `ANGLE` (32) | 137 | whether any turn defeats a method |
| `KEEP_FRACTION` (33) | 0.5 | weaker data in the made-up copy |
| `CROP` (34) | 0.2 | how much missing tissue each method tolerates |
| `N_HVG, N_PCS` (35) | 2000, 20 | the expression description used for matching |
| `N_TRIES` (36) | 4000 | whether the fit is steady |
| `INLIER` (37) | 3.0 spot spacings | how loose a match may be |

The script has been tested on made-up data only. No trajectory example is included.

<details class="deeper"><summary>Go deeper: why a few good matches can beat many poor ones</summary>

Most spots look like thousands of others, so matching each to its most similar partner gives many wrong pairs. A rigid move has only three numbers to find (one angle and two shifts). Random sampling picks two matches, computes the move they imply, and counts how many other matches agree. Wrong matches disagree with each other, while right ones agree, so the correct move can stand out even when most matches are wrong. {{tag:general}}

</details>

## Common confusions

- **Aligned does not mean the same cells.** Neighbouring sections hold different cells.
- **A good overlay of outlines can hide an error inside.**
- **A stack of sections is not a continuous volume.**
- **Pseudotime is an order, not a time.**
- **An arrow on a plot is a model's estimate**, not an observed movement.

## Check yourself

<details class="answer"><summary>Why can aligning slices on a blood vessel be misleading?</summary>

It forces the vessel to line up, removing any true slant or curve and distorting everything else to match.

</details>

<details class="answer"><summary>A method recovers a known rotation of a copied section perfectly. What has not been tested?</summary>

Real differences between neighbouring sections: different cells, stretching, folds and tears.

</details>

<details class="answer"><summary>All overlapping spots share a layer after alignment. Is the alignment correct?</summary>

Not necessarily. Sliding along the layers would keep that agreement.

</details>

<details class="answer"><summary>Pseudotime runs from cell A to cell B. Does A turn into B?</summary>

Not shown. It orders cells by similarity. Lineage tracing or time series are needed to show that one becomes the other.

</details>

## What is not covered or not verified here

- The reasons for alignment, the hazards, the checks, the comparison of stacks with true 3D, and the notes on pseudotime in space are standard knowledge not checked against a source.
- All method, benchmark and review papers were checked by abstract only.
- None of the listed methods was run, and the example tries rigid alignment only.
- Common coordinate frameworks and atlases are covered in [chapter 41](41-atlases-datasets.html).
- The example's results are not reported in this text: the script is given for you to run.

## References

{{references}}
