# Integration and histology

<p class="lede">No single assay shows everything. Integration joins measurements from different assays, sections or samples, and a stained tissue image is often the one they share. Large pretrained models now promise to help. Each join rests on a link that should be named.</p>

<p class="meta">Chapter 39. Reading time about 5 minutes. Helpful first: [single-cell omics](07-single-cell.html), [multi-omics](28-multi-omics.html) and [batch correction](32-qc-normalisation.html).</p>

## What you will be able to do

- Say what links two datasets and what that link assumes.
- Describe what an H&E image can contribute.
- Explain what predicting expression from images does and does not give.
- Say what a foundation model is.
- Test a complex method against a simple one.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here.

## What do the datasets share?

[[Data integration]] covers many tasks, from removing batch differences to relating one kind of molecule to another. A 2021 review argues that these have different goals, principles and assumptions and should be told apart[@argelaguet2021].

{{include:39-integration-histology-kinds}}

- **Same cells measured twice.** For single cells with RNA and protein, weighted nearest neighbour analysis learns how much to trust each kind of measurement in each cell[@hao2021].
- **Same genes, different samples.** Spatial data can be related to single-cell references, for naming cells ([chapter 33](33-clustering-typing.html)) or for [deconvolution](34-deconvolution.html). {{tag:general}}
- **Nearby sections.** The sections must first be aligned ([chapter 38](38-alignment-3d.html)), and they contain different cells. {{tag:general}}

When something is carried over from one dataset to another, such as a gene that the spatial assay did not measure, the result is an estimate from a model. Mark it as predicted, and do not test hypotheses on it as if it had been measured. {{tag:general}}

## The tissue image

Haematoxylin and eosin (H&E) staining is cheap, routine and read by pathologists ([chapter 3](03-cells-tissues.html)). Beside spatial data it can locate cells, mark regions and provide context. {{tag:general}} It is not automatically in register with the molecular data, and it shows shape and staining, not molecules by name. {{tag:general}}

## Predicting expression from images

If expression and appearance are related, a model trained on paired data can guess expression from an image alone.

- A 2020 study trained a deep network on breast cancer sections and reported over 100 genes whose expression could be predicted from H&E at a resolution of 100 µm[@he2020].
- iStar combines spot data with high-resolution histology to predict expression at finer resolution, including on sections with only an image[@zhang2024istar].
- A 2025 benchmark reproduced eleven such methods on five spatial transcriptomics data sets, with external checks on a cancer image collection[@wang2025histology].
- The authors of a later method, GHIST, summarise recent benchmarking as showing limited accuracy and spatial resolution in existing approaches, and propose their own model as an improvement[@fu2025ghist].

When judging a prediction: was it tested on other patients, other hospitals and other scanners? For which genes does it work, and are those the ones you need? A gene that is predictable only because it follows the difference between tumour and normal tissue adds little to what the image already showed. {{tag:general}}

## Foundation models

A [[foundation model]] is a large model trained once on very large data, usually without labels, and then adapted to many tasks. {{tag:general}}

| Model | Trained on | Reported use |
| --- | --- | --- |
| UNI | Over 100 million image tiles from over 100,000 H&E slides[@chen2024uni] | Many pathology tasks |
| Virchow | Histopathology slides; described by its authors as the largest pathology model at the time[@vorontsov2024] | Cancer detection and biomarker prediction |
| scGPT | Over 33 million single cells[@cui2024] | Annotation, integration and other tasks after adaptation |
| Nicheformer | Over 57 million dissociated and 53 million spatial cells[@tejadalapuerta2025] | Representations that carry spatial context |

These are results reported by each model's authors on their own choice of tasks. An independent evaluation of two single-cell foundation models used without further training found that in some cases simpler methods did better[@kedzierska2025].

## A habit worth keeping

Before trusting any complex method on your data, run a plain one: a linear model, a nearest neighbour, or the average. Split by patient, not by spot or tile, so that the test is on people the model has not seen. Check what data the model was trained on, and whether your test set was in it. {{tag:general}}

<details class="deeper"><summary>Go deeper: leakage in tissue images</summary>

Neighbouring tiles of one slide look alike and have similar expression. If some go into training and others into testing, a model can score well by recognising the slide. The same happens across slides from one patient, or when staining differs between hospitals in step with diagnosis. Hold out whole patients, and ideally whole sites. {{tag:general}}

</details>

## Common confusions

- **Integrated does not mean measured together.**
- **A predicted gene map is not a measurement**, however sharp it looks.
- **A foundation model is not automatically better** than a simple method on your task.
- **A high average correlation can hide that most genes are poorly predicted.**
- **Removing differences between datasets can remove real biology** ([chapter 32](32-qc-normalisation.html)).

## Check yourself

<details class="answer"><summary>You join a spatial dataset with a single-cell atlas from other donors. What is the link?</summary>

Shared genes, with the assumption that the same cell types and states exist in both and that platform differences can be handled.

</details>

<details class="answer"><summary>A model predicts expression from H&E with good accuracy when tiles are split at random. What would you ask for?</summary>

Testing on whole patients, and preferably hospitals, that were not used in training.

</details>

<details class="answer"><summary>Can you test whether an imputed gene differs between two regions?</summary>

You can look, but it is not an independent measurement. The model may have produced the difference from the genes and positions it was given.

</details>

<details class="answer"><summary>Why compare with a linear baseline?</summary>

It shows how much of the performance needs the complex model at all.

</details>

## What is not covered or not verified here

- The notes on predicted values, the image, judging predictions, baselines and leakage are standard knowledge not checked against a source.
- All papers were checked by abstract only. The 2025 histology benchmark's abstract does not state a ranking or a verdict on accuracy, so none is given from it.
- This field changes quickly; the models listed are examples, not a survey, and none was run.
- There is no worked example in this chapter.

## References

{{references}}
