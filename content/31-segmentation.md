# Segmentation and assignment

<p class="lede">A molecule list says where each RNA or protein was seen, not which cell it belongs to. Segmentation draws the cells, and assignment hands each molecule to one of them. Mistakes here move genes from one cell into its neighbour.</p>

<p class="meta">Chapter 31. Reading time about 12 minutes. Helpful first: [cells, tissues, histology](03-cells-tissues.html), [microscopy](05-microscopy.html) and [registration and decoding](30-decoding.html).</p>

{{include:31-segmentation-scene}}

## What you will be able to do

- Say what a segmentation mask is and how molecules are assigned with it.
- Compare thresholding, watershed and learned methods.
- Explain what is gained and lost by growing nuclei into cells.
- Measure segmentation quality against an annotated reference.
- Recognise when errors in assignment could explain a biological result.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## What segmentation produces

[[segmentation|Segmentation]] divides an image into objects. For cells, the usual output is a [[segmentation mask|mask]]: an image the same size as the original in which each pixel holds the number of the object it belongs to, or zero. Marking *which pixels are nucleus* is not enough; each nucleus needs its own number, which is called **instance** segmentation. {{tag:general}}

Assignment then looks up each molecule's position in the mask. The result, counted by gene and by object, is the cell-by-gene table that [later chapters](33-clustering-typing.html) analyse. {{tag:general}}

## Why it is hard

- A tissue section is a slab. Cells overlap in depth, and a flat picture mixes them. {{tag:general}}
- Sectioning cuts through cells, so some have cytoplasm in the slice and no nucleus. {{tag:general}}
- Many cells are not round: neurons, muscle and fibroblasts have long extensions. {{tag:general}}
- Nuclei pack tightly and touch, especially in tumours and lymphoid tissue. {{tag:general}}
- Stains are uneven, and focus varies across a section. {{tag:general}}

{{include:31-segmentation-errors}}

## What to segment from

| Signal | Shows | Limit |
| --- | --- | --- |
| DNA stain (DAPI and similar) | Nuclei | Says nothing about where the cell ends |
| Membrane or boundary antibodies | Cell borders | Not every cell type stains; borders in depth blur |
| Cytoplasm or total RNA stain | Cell bodies | Neighbours merge |
| Haematoxylin and eosin | Nuclei and tissue structure | Borders often unclear |
| The molecules themselves | Where each gene sits | Uses the data that will later be analysed |

{{tag:general}}

## Methods, from simple to learned

**Threshold.** Call everything brighter than a cut-off "nucleus" and number the connected blobs. It is quick and transparent. Touching nuclei become one object. {{tag:general}}

**Watershed.** Treat the image, or the distance to the nearest background pixel, as a landscape and flood it from the peaks; where two floods meet, draw a border. It can split touching round nuclei, and it can also cut one irregular nucleus into pieces. {{tag:general}}

**Learned models** are neural networks trained on images that people have outlined:

- **Cellpose** is a general method trained on a varied collection containing more than 70,000 outlined objects[@stringer2021].
- **Mesmer** was trained on TissueNet, more than a million manually labelled cells from tissue images, and segments both nuclei and whole cells; its authors report human-level performance[@greenwald2022].
- A 2018 public competition showed that deep learning models could find stained nuclei across many image types without manual tuning[@caicedo2019].

"Generalist" does not mean "works on anything". Pretrained models can do poorly on images very different from their training set. The authors of Cellpose 2.0 showed that a pretrained model fine-tuned on 500 to 1,000 outlined objects performed nearly as well as models trained on entire datasets[@pachitariu2022].

## From nuclei to cells

With only a DNA stain, a common shortcut is **nuclear expansion**: grow each mask outwards by a fixed distance, stopping where it meets a neighbour. {{tag:general}} The distance is a guess about cell size, applied alike to a small lymphocyte and a large tumour cell. Too little discards cytoplasmic molecules; too much takes molecules from neighbours and from cells whose nuclei are missing. The scene at the top shows both. Report the distance and rerun the main result with others. {{tag:general}}

## Using the molecules

Genes themselves carry information about borders: a sharp change in which transcripts appear suggests a different cell.

- **Baysor** weighs which genes are present together with cell shape, in two or three dimensions, with or without a stain as a starting point[@petukhov2022].
- **Proseg** borrows a physical model used to simulate cells, growing shapes that explain where the transcripts are; its authors report better results than the methods they compared on data from three commercial platforms[@jones2025].

One caution: if borders were drawn so that each cell has a consistent set of genes, finding that cells have consistent sets of genes is not independent evidence. {{tag:general}}

## Doing without cells

Some analyses skip segmentation. **SSAM** builds a map of mRNA density and reads cell types and tissue domains from it[@park2021]. **FICTURE** assigns small pixels to expression patterns directly, aimed at very high-resolution data[@si2024]. [Binning](19-high-resolution.html) into squares is the simplest version. These avoid wrong borders, but they cannot say how many cells there are or what one particular cell contains. {{tag:general}}

## How much errors matter

A 2026 re-analysis of data from several tissues and platforms concluded that segmentation errors confound most downstream analysis of cell state, including differential expression, effects of neighbours and ligand-receptor interactions, in some cases dominating the results[@mitchel2026]. The authors show that grouping molecules by their local neighbourhood can isolate such mixtures[@mitchel2026].

The pattern to watch for: a cell type "expresses" the marker genes of whatever it sits next to. A T cell beside a tumour cell appears to make tumour genes. Before believing it, check whether the effect remains using only molecules near the centre of cells, or with another segmentation. {{tag:general}}

## Measuring quality

Against hand-drawn outlines, a common measure is [[intersection over union]]: the area shared by a predicted and a true object divided by the area covered by either. Call them matched if it passes a threshold, often 0.5. Then count {{tag:general}}:

- **Precision:** the share of predicted objects that match a true one.
- **Recall:** the share of true objects that were found.
- **F1:** a single number combining the two.

Which measure to use depends on the question; the Metrics Reloaded framework was written to help choose[@maierhein2024].

People disagree too. In the annotated set used below, two further experts outlining sampled nuclei agreed with the reference with mean overlap (Dice) scores of 0.89 and 0.91[@kromp2020]. A reference is a careful opinion, not the truth.

## Worked example: three ways to find nuclei

{{example:segmentation}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-seg python examples/10_segment_and_assign.py
conda run --no-capture-output -n spatial-py node build.mjs
```

Running the script replaces the results shown above with yours after the rebuild. The results as first published are saved in `examples/output_original/`. Some sentences in the results and elsewhere in the chapter quote the original numbers or settings and will not change by themselves.

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `MIN_SIZE` (34) | 50 pixels | dropping more or fewer small objects |
| smoothing `1` in `foreground` (56) | 1 | the effect of blur on the threshold |
| seed spacing factor `0.35` (67) | 0.35 | watershed splitting too much or too little |
| `diameter` for Cellpose (79) | None (estimated) | what a wrong nucleus size does |

- Edit `examples/10_segment_and_assign.py`.
- It took about 20 minutes on this computer's processor.
- If you tune settings on these test images, the scores are no longer a fair test.

## Checking without a reference

Most experiments have no hand-drawn answer. {{tag:general}}

- Overlay masks on the images and look at several regions, including the worst.
- Plot the distribution of areas; very large objects are often merges, very small ones fragments.
- Report the share of molecules assigned to any cell.
- Count cells expressing pairs of genes that should never share a cell. A rise suggests bleeding between neighbours.
- Run a second method and see which conclusions survive.

Save the mask, the software and model versions and every parameter. {{tag:general}}

<details class="deeper"><summary>Go deeper: overlap scores, and the third dimension</summary>

Overlap scores are harsher on small objects. Shift a 10 by 10 pixel square one pixel sideways and the intersection over union is `90 / 110 = 0.82`; shift a 100 by 100 square one pixel and it is `9900 / 10100 = 0.98`. {{tag:teach}}

Dice and intersection over union carry the same information: `Dice = 2 × IoU / (1 + IoU)`. A Dice score of 0.90 is an IoU of about 0.82, so do not compare the two directly. {{tag:general}}

A single focal plane assigns a molecule by its position on the flat image, although it may lie above or below the cell drawn there. Thicker sections make this worse. Three-dimensional images allow three-dimensional masks, at the price of coarser resolution in depth and much more annotation to check them. {{tag:general}}

</details>

## Common confusions

- **Nucleus segmentation is not cell segmentation.** Borders drawn by expansion are assumptions.
- **A cell in the table need not be a cell.** It can be two, half of one, or debris.
- **More molecules per cell is not better** if the extra ones came from next door.
- **A high score on a benchmark does not transfer by itself** to your tissue and stain.
- **Pretrained does not mean untested on that benchmark.** Check what a model was trained on before trusting its score.

## Check yourself

<details class="answer"><summary>A mask finds every pixel of nuclear material but gives touching nuclei one number. What is wrong?</summary>

It is not instance segmentation. Counts for several cells are pooled into one, and the cell number is too low.

</details>

<details class="answer"><summary>You grow nuclei further and the molecules per cell rise. Is the analysis better?</summary>

Not necessarily. Some extra molecules belong to the cell and some to neighbours. Check with genes that should not occur together.

</details>

<details class="answer"><summary>A predicted object covers two true nuclei. What happens to precision and recall at an overlap threshold of 0.5?</summary>

It can match at most one of them, and perhaps neither if each is under half of it. At least one true nucleus is missed, lowering recall.

</details>

<details class="answer"><summary>Why can testing a pretrained model on a public set be misleading?</summary>

The set may have been part of its training data, so the score reflects memory as well as ability.

</details>

<details class="answer"><summary>Macrophages next to tumour cells appear to express tumour genes. Name one alternative to "they changed".</summary>

Tumour transcripts were assigned to them because borders overlap or are wrong.

</details>

## What is not covered or not verified here

- Descriptions of thresholding, watershed, expansion, metrics and most practical advice are standard knowledge not checked against a source.
- The Cellpose, Mesmer, Data Science Bowl, Cellpose 2.0, Baysor, Proseg, SSAM, FICTURE, Metrics Reloaded and segmentation-error papers were checked by abstract only, apart from the training-data passage of the Cellpose paper.
- StarDist, QuPath, ilastik and whole-cell tools beyond those named are not discussed.
- No independent comparison of the transcript-based methods was found or run here.
- The worked example covers nuclei only, in DNA-stained images; it says nothing about whole cells, tissue sections stained with haematoxylin, or three dimensions.

## References

{{references}}
