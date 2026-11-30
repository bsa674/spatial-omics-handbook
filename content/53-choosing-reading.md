# Choosing and critical reading

<p class="lede">No spatial method does everything, and no paper tests everything it suggests. This chapter turns the rest of the book into two tools: a way to choose a method from your question, and a way to read a result without believing more than it shows.</p>

<p class="meta">Chapter 53. Reading time about 10 minutes. Helpful first: metrics (<a href="10-metrics.html">chapter 10</a>) and study design (<a href="12-study-design.html">chapter 12</a>).</p>

## What you will be able to do

- Write your question in a form that rules methods in or out.
- Name what you give up with each family of methods.
- Read a benchmark and say how far its result reaches.
- Spot four common weaknesses in a spatial omics paper.
- List problems that were still open when this book was written.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. {{tag:teach}} marks invented numbers.

## Start from the question

Write one sentence before looking at any platform: *in this tissue, from these samples, I want to know whether X differs between A and B, at the scale of Y.* Each blank removes options. {{tag:general}}

{{include:53-choosing-reading-path}}

| Question to answer | Why it matters | Chapter |
| --- | --- | --- |
| Which molecule? | RNA, protein, metabolite, chromatin and DNA need different chemistry | [4](04-molecules.html) |
| Are the targets known in advance? | A known list allows targeted probes or antibodies; discovery favours untargeted capture | [10](10-metrics.html) |
| How small is the thing you care about? | A layer, a cell and a compartment inside a cell need different resolution | [10](10-metrics.html) |
| How rare or weakly expressed? | Sets the sensitivity you need | [10](10-metrics.html) |
| How much tissue, how many people? | Area and replicates often cost more than the method | [12](12-study-design.html) |
| How was the tissue preserved? | Not every chemistry works on [[FFPE]] material | [11](11-tissue-handling.html) |
| What can you run and analyse? | An instrument you cannot reach and files you cannot process are not options | [29](29-computing.html) |

All rows are {{tag:general}}; the linked chapters give sources.

## What each family trades

| Family | Suits | You give up | Chapters |
| --- | --- | --- | --- |
| Imaging transcriptomics | Single cells and molecules, a chosen gene panel | Genes outside the panel; area costs imaging time | [13](13-smfish.html) to [17](17-commercial-imaging.html) |
| Spot or bead capture | Broad discovery across many genes | A spot may mix several cells | [18](18-spot-arrays.html) |
| High-resolution capture | Discovery with finer positions | Few molecules in each small pixel | [19](19-high-resolution.html) |
| Region of interest | Deep measurement of places you pick | Everything you did not pick | [20](20-roi-methods.html) |
| Antibody imaging | Proteins in single cells | Only proteins with antibodies that work | [22](22-cyclic-if.html), [23](23-imc-mibi.html) |
| Mass spectrometry imaging | Metabolites, lipids, peptides without probes | Certain identification of every peak | [24](24-mass-spec-imaging.html) |

These are tendencies, not rules, and individual products differ. {{tag:general}} Commercial products are covered in [chapters C1 to C5](c1-visium.html).

**Often the answer is two methods.** One for discovery on a few sections, then a targeted one on many samples to test what you found. The test then uses data that played no part in finding the hypothesis. {{tag:general}}

## A worked choice

An invented case. {{tag:teach}} A group asks whether one immune cell type sits closer to tumour cells in patients who respond to a drug. They have FFPE blocks from 20 patients.

1. Single cells are needed, because "closer" is a statement about cells.
2. The cell types can be named with a few dozen known markers, so a targeted method is enough.
3. FFPE rules out chemistries that need fresh-frozen tissue.
4. Twenty patients matter more than a very large gene list.
5. Antibody imaging or a targeted imaging transcriptomics panel both fit. The choice then rests on which markers work, access and cost.
6. A [[pilot study]] on two or three blocks comes before the rest.

## Before you spend money

- Run your own tissue through a pilot. A vendor example is usually a tissue that works well. {{tag:general}}
- Decide the analysis, including the statistical test, before seeing results. {{tag:general}}
- Check that [[negative control|negative controls]] are in the design.
- Randomise samples across slides and runs, so that batch and condition are not the same thing (<a href="12-study-design.html">chapter 12</a>).
- Plan an independent check by a second method.

## Reading a paper

Take the claims one at a time and ask what would have to be true for each. {{tag:general}}

| Part | Ask | Warning sign |
| --- | --- | --- |
| Samples | How many people or animals, not cells or spots? | p-values with thousands of "n" from three donors |
| Controls | Are negative control rates reported? | Sensitivity shown alone |
| Segmentation | How were cells outlined, and was it checked? | A rare "double-positive" cell type at crowded borders |
| Clusters | Would they survive other settings? | One resolution, no stability check |
| Spatial claim | Compared with what random arrangement? | "Co-localised" with no null model |
| Validation | A second method, or the same data viewed again? | A marker used to define a group, then shown as its evidence |
| Availability | Raw data, code, versions, parameters? | "Available on request" |

### Four weaknesses to look for

**Counting cells as replicates.** Cells from one donor are not independent. A survey of one issue of Nature Neuroscience found [[pseudoreplication]] in 12% of papers and suspected it in a further 36% where reporting was too thin to tell[@lazic2010]. For single-cell expression data, methods that ignore variation between biological replicates were shown to be prone to false discoveries[@squair2021;@zimmerman2021].

**Using the data twice.** Choosing something from a data set and then testing it on the same numbers can produce effects out of noise. This was demonstrated for neuroscience analyses[@kriegeskorte2009], and the same problem arises when cells are clustered and then tested for differences between the clusters; count splitting is one proposed remedy[@neufeld2024].

**A pattern with no null model.** Neighbouring spots are alike for many dull reasons, including smoothing, spreading of molecules and tissue shape. A claim of co-occurrence needs a comparison that keeps those features and removes only the effect claimed (<a href="35-spatial-statistics.html">chapter 35</a>). {{tag:general}}

**Inference presented as measurement.** Cell-cell communication scores, [[deconvolution]] proportions and genes predicted from histology are outputs of models. They are hypotheses until something independent supports them. {{tag:general}}

## Reading a benchmark

Benchmarks need careful design to give accurate and unbiased results, and guidelines for designing them have been published[@weber2019bench]. Before using one, ask {{tag:general}}:

1. Who ran it, and did they develop any method in it?
2. On which tissue, preservation, platform and software versions?
3. Against what truth: simulation, expert labels or another measurement?
4. Were methods tuned equally?
5. Which metrics, and would another metric reorder the list?

What several benchmarks found, each for its own data:

| Task | Finding |
| --- | --- |
| Spatial domains | 13 methods on 34 data sets were complementary, with no single best[@yuan2024]; a study of 19 methods agreed and found the platform mattered[@kang2025] |
| Spatially variable genes | In 14 methods on 96 data sets most were poorly calibrated, so their p-values cannot be taken at face value[@li2025svg] |
| Deconvolution | Plain non-negative least squares beat almost half of the dedicated methods tested[@sangaram2024] |
| Cell-cell communication | Both the method and the database of pairs strongly changed the predictions, in single-cell data[@dimitrov2022] |
| Trajectories | 45 single-cell methods were complementary; data size and trajectory shape decided the best choice[@saelens2019] |
| Cell type labelling | Among 22 classifiers on single-cell data, accuracy fell when classes overlapped or were fine-grained[@abdelaal2019] |
| Platforms | Sequencing-based methods differed in diffusion and sensitivity, and the results depended on the tissue[@you2024]; imaging platforms have been compared on FFPE tumours[@ren2025;@wang2025] and frozen tumour sections[@rademacher2025] |

The practical lesson is to run a simple baseline beside whatever you choose, and to try a second method on a conclusion that matters. {{tag:general}}

<details class="deeper"><summary>Go deeper: what to report so that others can judge you</summary>

For highly multiplexed tissue images there is a published minimum-information standard, MITI, which covers the data and the metadata needed to deposit and reuse them[@schapiro2022miti]. Whatever your data type, record at least the following {{tag:general}}:

- donor, sample, block and section identifiers
- preservation, storage time and section thickness
- panel or kit with its version, and the instrument
- slide and run, so that batches can be reconstructed
- software versions, parameters and reference files
- every sample or region removed, and why

</details>

## Open problems

This list is the author's reading of the limits met in earlier chapters, not a survey of experts. {{tag:general}} Reviews give wider views of the field[@palla2022;@moses2022].

| Problem | Why it is hard |
| --- | --- |
| Truth for cell boundaries | A thin section cuts cells, and membranes are not always visible ([31](31-segmentation.html)) |
| Three dimensions | Serial sections deform, and thick-tissue methods are limited in depth and volume ([38](38-alignment-3d.html)) |
| Several layers from one cell | One chemistry can damage what the next needs to measure ([28](28-multi-omics.html)) |
| Many patients | Cost and time per section limit replication ([12](12-study-design.html)) |
| Calibrated spatial statistics | Neighbouring measurements are dependent ([35](35-spatial-statistics.html)) |
| Comparable metrics | Definitions and references differ between studies ([10](10-metrics.html)) |
| Predicting from histology | A benchmark of eleven methods exists[@wang2025histology], and results on one collection need testing on others ([39](39-integration-histology.html)) |
| Large pretrained models | In some cases simpler methods did better than two single-cell [[foundation model|foundation models]] used without further training[@kedzierska2025] |
| Lasting software | Versions move, and some pipelines are no longer maintained ([52](52-pipelines-compared.html)) |

## A one-page checklist

1. Question written with tissue, comparison and scale.
2. Number of biological replicates fixed and justified.
3. Preservation compatible with the method.
4. Pilot done on your own tissue.
5. Negative controls included.
6. Batches not confounded with condition.
7. Analysis plan written before results.
8. Simple baseline included.
9. Independent validation planned.
10. Data, code and versions ready to share.

{{tag:general}}

## Common confusions

- **The newest platform is not automatically the right one.** It may have the least independent testing.
- **A peer-reviewed benchmark is not a verdict for your tissue.** It describes what it tested.
- **Two methods agreeing is not proof** if they share data, a reference or an assumption.
- **A striking map is not a result.** It becomes one with replicates and a comparison.

## Check yourself

<details class="answer"><summary>1. A paper reports p &lt; 0.0000000001 for a difference between two patients with 20,000 cells each. What is the sample size?</summary>

One per group. The cells describe those two people very precisely and say little about patients in general.
</details>

<details class="answer"><summary>2. Cells were clustered on 2,000 genes, then the genes differing between two clusters were tested on the same counts. What is wrong with the p-values?</summary>

The groups were chosen to differ, so the test is circular. The genes are useful descriptions, but the p-values do not show that the groups exist.
</details>

<details class="answer"><summary>3. You need to discover which genes mark an unknown region. Targeted panel or untargeted capture?</summary>

Untargeted capture, because a panel only measures what someone already chose. A targeted method can then test the findings.
</details>

<details class="answer"><summary>4. A benchmark ranks method A first on mouse brain, frozen. You have human FFPE tumour. What do you do?</summary>

Treat A as one candidate. Test it and a simple baseline on your own data against an independent check.
</details>

<details class="answer"><summary>5. Name one thing a negative control cannot tell you.</summary>

Whether cells were outlined correctly. A correctly detected molecule can still be given to the wrong cell. It also says nothing about how many real molecules were missed.
</details>

## What is not covered or not verified here

- The tables on choosing, trade-offs, warning signs and open problems are advice and judgement, not findings.
- Most benchmark findings repeat statements checked for earlier chapters, many by abstract only; each reference says which.
- Only the abstracts of the benchmarking guidelines, the circular analysis paper and the MITI standard were read for this chapter. Their detailed recommendations are not reproduced here.
- No prices, access conditions or service providers are given.
- The worked choice is invented and is not clinical or study design advice for a real project.

## References

{{references}}
