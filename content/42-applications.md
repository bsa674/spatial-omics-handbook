# Applications

<p class="lede">Spatial methods are used wherever the arrangement of cells matters. This chapter gives examples from six areas, with what each study showed and how far it is from changing practice.</p>

<p class="meta">Chapter 42. Reading time about 6 minutes. Helpful first: [study design](12-study-design.html), [domains and niches](36-domains-niches.html) and [cell-cell communication](37-communication.html).</p>

## What you will be able to do

- Say what position adds in several fields.
- Read a spatial study for its design as well as its maps.
- Tell a discovery from a validated biomarker.
- Name the limits that recur across fields.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. All studies below were checked by their abstracts only: what is described is what the authors report.

## Cancer

A tumour is a mixture of cancer cells, immune cells, vessels and supporting tissue, and their arrangement may matter as much as their numbers. {{tag:general}}

- A single-cell and spatial atlas of human breast cancers described spatially organised niches of stromal and immune cells[@wu2021].
- Imaging mass cytometry of breast tumours from 352 patients, with long-term survival data for 281, found multicellular patterns and patient subgroups with different outcomes[@jackson2020].
- In lung adenocarcinoma, 416 patients were studied the same way; the authors report predicting progression after surgery from a single 1 mm² core using deep learning[@sorin2023].
- In skin squamous cell carcinoma, combining three technologies placed a tumour-specific cell population in a particular niche[@ji2020].
- In glioblastoma and related gliomas, spatial profiling described layered organisation associated with low oxygen[@greenwald2024].

## Neuroscience

The brain is organised by place, which makes position essential. {{tag:general}}

- Layer-specific expression was mapped in human prefrontal cortex, the dataset used in many examples here[@maynard2021].
- A whole mouse brain atlas relates thousands of cell clusters to their locations[@yao2023].
- In a mouse model of Alzheimer's disease, gene expression within 100 µm domains around amyloid plaques showed early and later gene networks; the authors confirmed most changes by in situ sequencing, also on human sections[@chenwt2020].

## Development

In an embryo, a cell's position helps decide what it becomes. {{tag:general}}

- A study of the developing human heart combined spatial transcriptomics, single-cell RNA sequencing and in situ sequencing across three developmental phases[@asp2019].
- Sequential FISH for 387 genes in mouse embryos, integrated with single-cell atlases, described patterning of the midbrain-hindbrain boundary and the gut tube[@lohoff2022].
- A Stereo-seq atlas follows gene expression through mouse organ formation[@chen2022mosta].

## Immunology

- In kidney cancer, spatial transcriptomics showed B cells maturing into antibody-producing cells within tertiary lymphoid structures; the authors link antibody-stained tumour cells with response to immunotherapy[@meylan2022].
- In colorectal cancer, protein imaging described recurring cellular neighbourhoods, some related to outcome[@schurch2020].
- A kidney atlas located injured cell states within neighbourhoods of damaged tissue[@lake2023].

## Pathology and biomarkers

A [[biomarker]] is a measurable feature used to say something about disease or the response to treatment. Spatial biomarkers use arrangement, not only amount. {{tag:general}}

- In cutaneous T cell lymphoma, imaging of 70 tumour regions from **14 patients** in an immunotherapy trial found no difference in cell frequencies between responders and non-responders, but a score based on spatial arrangement that correlated with response[@phillips2021].
- In melanoma, imaging mass cytometry of 5 benign moles and 67 melanomas linked the proximity of certain T cells to tumour cells with response to immunotherapy[@moldoveanu2022].
- Deep learning has been used to predict expression of some genes from H&E images ([chapter 39](39-integration-histology.html))[@he2020].

The first of these shows why spatial analysis is attractive, since arrangement carried information that counts did not. It also shows why caution is needed: a score derived in 14 patients needs testing in many more. {{tag:general}}

## Drug discovery and development

- Mass spectrometry imaging can show where a drug and its products are in tissue without labelling them; a review describes its use in pharmaceutical research, including biomarkers of drug effect and toxicology[@schulz2019].
- A pathology working group reviewed spatial omics for target discovery, preclinical assessment and clinical development, and stresses the role of pathologists at every stage[@hahn2025].
- A review of breast cancer targets notes that spatial and multiplexed methods are speeding biomarker discovery, while standardisation, reproducibility and clinical validation remain challenges[@sahin2025].

## From map to medicine

{{include:42-applications-ladder}}

Questions to ask of any study that suggests a clinical use {{tag:general}}:

1. How many patients, and how were they chosen?
2. Was the score or cut-off fixed before it was tested?
3. Was it tested on patients not used to build it, ideally from another hospital?
4. Does it add to what is already measured routinely?
5. Can the measurement be made reliably, in time and at a cost that a clinic could bear?

## Limits that recur

Small numbers of individuals; selected regions of tissue, such as small cores, that may miss variation; panels chosen in advance; associations that are not causes; and analyses with many choices, tried until a pattern appears. {{tag:general}}

<details class="deeper"><summary>Go deeper: why small studies find large effects</summary>

With few patients and many measured features, some feature will separate the groups by chance, and the apparent effect of the best one is usually larger than its true effect. Choosing a cut-off on the same patients adds to this. The cure is to fix the feature and the cut-off, then test them once on new patients. {{tag:general}}

</details>

Directions only touched on here are introduced in [newer and specialist areas](56-newer-areas.html).

## Common confusions

- **A spatial pattern linked to outcome does not cause it.**
- **A biomarker found is not a biomarker validated.**
- **High accuracy reported on one cohort may not hold in another.**
- **Many cells do not make up for few patients.**
- **Research use is not clinical approval.**

## Check yourself

<details class="answer"><summary>A score separates responders from non-responders in 14 patients. What next?</summary>

Fix the score and its cut-off, then test them in a new and larger group without adjusting.

</details>

<details class="answer"><summary>Why might arrangement carry information that cell counts miss?</summary>

Two tissues can hold the same cells in different places, so that, for example, killer cells reach the tumour in one and not the other.

</details>

<details class="answer"><summary>A study uses one small core per tumour. What could go wrong?</summary>

The core may not represent the tumour, which can differ greatly from place to place.

</details>

<details class="answer"><summary>What does label-free mass spectrometry imaging offer drug research?</summary>

It can locate a drug and its products in tissue without attaching a label that might change their behaviour.

</details>

## What is not covered or not verified here

- Every study was checked by its abstract only. Sample sizes beyond those stated, validation cohorts and statistical methods were not examined.
- The choice of studies is illustrative, not a systematic review, and leaves out many fields, including infection, plant biology and toxicology in depth.
- No claim is made that any finding here is in routine clinical use.
- The questions and limits are standard knowledge not checked against a source.

## References

{{references}}
