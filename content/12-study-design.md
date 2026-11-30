# Study design

<p class="lede">A spatial experiment can return millions of measurements and still answer nothing, because they come from too few individuals or because the comparison is tangled with how the work was done. Design is the set of choices, made before any tissue is cut, that prevents this.</p>

<p class="meta">Chapter 12. Reading time about 16 minutes. Helpful first: [tissue handling](11-tissue-handling.html).</p>

## What you will be able to do

- Turn a broad interest into a question with a stated comparison and measurement.
- Tell biological replicates from technical ones and spot pseudoreplication.
- Choose regions without steering the answer.
- Lay out slides and days so that batch is not mixed up with the condition.
- Say what a power analysis for a spatial study needs.
- List the records and permissions a human tissue study requires.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## Question first

"Let us run spatial transcriptomics on these tumours" names a technique, not a question. A usable question states four things {{tag:general}}:

1. **Units.** Who or what is being compared: patients, mice, organoids.
2. **Contrast.** Which groups or time points.
3. **Readout.** The one or two quantities that would answer it.
4. **Scale.** The distance at which the effect should appear: inside a cell, between neighbours, between tissue regions.

Compare "How does the immune system differ in this tumour?" with "Among patients with this tumour type, is the share of [[T cell|T cells]] within 50 µm of tumour cells higher in those who responded to treatment than in those who did not?" The second names the units, the groups, the quantity and the distance.

The question then picks the method. Scale sets the resolution needed. The readout sets whether a chosen list of genes is enough or whether you need all of them. If a cheaper method answers the question, such as a stain for two proteins on many patients, use it {{tag:general}}.

Separate **confirmatory** from **exploratory** aims. A confirmatory aim names its test in advance. An exploratory aim looks for patterns, which then need checking in new samples {{tag:general}}. Both are respectable. Presenting the second as the first is not.

## Replicates

A [[replicate]] is a repeated measurement. What it tells you depends on what was repeated.

| Kind | Example | What its spread shows |
| --- | --- | --- |
| [[biological replicate|Biological replicate]] | Another patient or animal | How much individuals differ |
| [[technical replicate|Technical replicate]] | Another section of the same block, or a second run | How much the measurement process varies |
| Neither: a sub-sample | Another cell, spot or field of view in one section | Variation within one specimen |

If your claim is about patients with a disease, only more patients tell you how general it is. Technical replicates show whether a method is stable, which matters when it is new to you, but they do not add individuals {{tag:general}}.

The unit that is independently exposed to the condition is the [[experimental unit]]. If a drug is given to a cage of mice in their water, the cage is the unit, not the mouse {{tag:general}}.

## Pseudoreplication

[[pseudoreplication|Pseudoreplication]] means treating measurements that are not independent as if they were[@lazic2010]. Cells from one person share genes, history and handling, so they are sub-samples of that person[@zimmerman2021].

It is not a rare mistake. A survey of one issue of Nature Neuroscience found pseudoreplication in 12% of papers and suspected it in a further 36% where reporting was too thin to tell[@lazic2010].

It matters because a statistical test uses the number of observations to judge how surprising a difference is. Count cells as independent and the test believes it has thousands of witnesses when it has a handful.

- For single-cell expression data, methods that ignore variation between biological replicates were shown to be prone to false discoveries, and some widely used ones could report hundreds of changed genes where there was no biological difference[@squair2021].
- A second study documented highly inflated false positive rates, including with methods that treat the individual as a batch to be corrected away[@zimmerman2021].

Two common remedies:

1. **Summarise per individual first.** Add up or average within each person, then compare the people. For counts this is called [[pseudobulk]].
2. **Model the nesting.** A [[mixed model]] includes a term for the individual, so it knows which cells belong together.

The two papers differ in emphasis. One study found that the relative performance of methods depends on how well they account for replicate variation[@squair2021]. The other found pseudobulk summing conservative and underpowered compared with a mixed model with a random effect for individual[@zimmerman2021]. Neither tested every spatial data type.

Spatial data add a second layer: neighbouring cells or spots within one section tend to resemble each other. This [[spatial autocorrelation]] means that even within a section the observations are not independent {{tag:general}}. [Chapter 35](35-spatial-statistics.html) deals with it.

### A worked count

Invented data. {{tag:teach}} Four disease patients and four controls each give one section with 5,000 cells. The share of cells that are T cells is:

| Group | Patient values | Mean |
| --- | --- | --- |
| Disease | 12%, 18%, 9%, 15% | 13.5% |
| Control | 8%, 11%, 7%, 10% | 9.0% |

Pool all cells, 20,000 per group, and a test of two proportions sees a difference of 4.5 points with a standard error of about 0.3 points. That is about 14 standard errors, which looks overwhelming.

Now compare the eight patient values. The standard error of the difference is about 2.1 points, so the difference is about 2.1 standard errors. With so few patients, a Welch t test gives a two-sided p value of roughly 0.1.

Same data, same difference. The first analysis answers "do these two piles of cells differ?" The second answers the question you asked: "do patients with the disease differ from controls?" The honest report is a suggestive difference that needs more patients.

### Try it

The same trap can be measured. The simulator below invents studies in which disease and control patients are drawn from the same population, then analyses each study both ways. {{tag:teach}}

{{include:widget-pseudorep}}

Three things to try:

1. Add cells per patient. The pooled analysis gets **more** often wrong, because it grows more certain about differences that belong to individuals.
2. Set the difference between patients to zero. Now cells really are interchangeable and pooling behaves. Real patients are not like this {{tag:general}}.
3. Add patients while keeping patients different. The pooled analysis stays unreliable; only the analysis of one value per patient holds its error near 5%.

<details class="deeper"><summary>Go deeper: effective sample size</summary>

If each individual contributes `m` observations, and observations from one individual correlate with strength `r` (the [[intraclass correlation]]), a standard approximation gives the number of independent observations that the data are worth {{tag:general}}:

`effective n = total observations / (1 + (m - 1) x r)`

With 8 patients, `m = 5000` and a small `r = 0.05`, the divisor is about 251, so 40,000 cells are worth about 160 independent ones. {{tag:teach}} As `m` grows, the effective number approaches `number of individuals / r`, so extra cells stop helping. The formula assumes equal group sizes and one shared correlation, and it ignores spatial structure.
</details>

## Choosing regions

Most spatial methods image or capture only part of a section, or only part of a block. Someone chooses that part, and the choice can create a result {{tag:general}}.

- A pathologist picks "good-looking" tumour in responders and whatever is left in non-responders.
- Regions are drawn around the immune cells you hope to study, then the study reports that immune cells are common.
- A [[field of view]] is moved after a first look at the stain you will analyse.

Ways to limit [[selection bias]] {{tag:general}}:

1. Write the selection rule before looking, in words another person could follow ("the invasive margin, three fields spaced evenly along it").
2. Choose using a different signal from the one you will test, such as H&E rather than the marker of interest.
3. Blind the chooser to the group.
4. Sample at random or at regular spacing within a defined compartment.
5. Record every region, including rejected ones and why.

How much area is enough depends on how the tissue is organised. One study built a statistical framework, using a spatial transcriptomic atlas of healthy and tumour human tissues, to estimate the number and area of fields of view needed to identify all cell phenotypes, and then used imaging mass cytometry data to derive a measure of how spatially segregated a tissue is, which informs the design[@bost2023]. In plain terms: where cell types sit in separate patches, a few small fields can easily miss one {{tag:general}}.

## Batches, confounding and randomisation

A [[batch effect]] is a difference caused by how samples were processed: reagent lot, person, day, instrument[@leek2010]. A factor is [[confounding|confounded]] with your condition when the two change together, so their effects cannot be separated. Batch effects are most dangerous when they line up with the outcome of interest, and then they can lead to wrong conclusions[@leek2010]. Confounded experiments also worsen the confusion of technical and biological variation in single-cell data[@hicks2018].

The classical tools apply directly to sequencing experiments: replication, [[randomisation]] and [[blocking]][@auer2010].

- **Block** what you know about. Put one sample of each group on every slide, and process every group on every day.
- **Randomise** what remains: which patient goes on which slide, which position, which order.
- **Balance** what you cannot randomise, such as age, sex, biopsy site and storage time, and record it.

{{include:12-study-design-layout}}

Handling counts as batch too. Post-mortem interval changes the levels of many genes in a tissue-specific manner; the authors of one study report that this confounding can be reduced by including suitable [[covariate|covariates]] in the model[@ferreira2018]. A covariate can only be adjusted for if it was recorded and if it is not identical to the group.

Software for batch correction cannot rescue a fully confounded design. If every disease sample ran on Monday and every control on Friday, removing the Monday to Friday difference also removes the disease difference {{tag:general}}.

## Worked example: a confounded plan and a fixed one

Everything here is invented. {{tag:teach}}

**The plan as first drafted.** A team compares inflamed and healthy colon, four people each. Inflamed samples are surgical resections from hospital A, stored as FFPE blocks for four years. Healthy samples are fresh endoscopic biopsies from hospital B. Slides 1 and 2 take the inflamed samples in March; slides 3 and 4 take the controls in June with a new reagent lot.

| Factor | Inflamed | Healthy |
| --- | --- | --- |
| Hospital | A | B |
| Collection | Resection | Biopsy |
| Preservation | Old FFPE | Fresh |
| Slides | 1, 2 | 3, 4 |
| Month and lot | March, lot 1 | June, lot 2 |

Suppose the result is that stress-response genes are 3 times higher in inflamed tissue. Inflammation could do that. So could surgery, waiting time, fixation, storage or the reagent lot. No analysis can choose between them, because every one of those differs between exactly the same two sets of samples.

**The fixed plan.**

1. Use one hospital, or take both groups from both hospitals.
2. Take both groups by the same procedure and preserve them the same way, with matched storage times.
3. Put one inflamed and one healthy section on each of the four slides, paired and placed at random.
4. Use one reagent lot; if two are needed, give each lot equal numbers of both groups.
5. Have the pathologist choose regions without knowing group, as far as the tissue allows (inflammation is often visible; say so).
6. Name the primary readout and the per-person analysis in advance.

If matching is impossible, say what is confounded and narrow the claim. "These inflamed resections differ from these biopsies" is true. "Inflammation raises these genes" is not yet supported.

## Controls

A [[control]] is a sample or probe whose result you know in advance, so that it can expose a failure {{tag:general}}.

| Control | Question it answers |
| --- | --- |
| Biological comparison group | What does this tissue look like without the condition? |
| Positive control tissue or gene | Can the assay detect what is surely there? |
| Negative control probes, blank barcodes or isotype antibodies | How much signal arises by mistake? |
| No-probe or no-primary-antibody section | How bright is the tissue by itself? |
| Reference sample repeated in every batch | Did the runs behave alike? |

A repeated reference sample, such as one core on every slide, costs space but turns batch effects from a guess into a measurement {{tag:general}}.

## Power

[[statistical power|Power]] is the chance that a study detects an effect of a given size, if the effect is real. It depends on the effect size, the variation between individuals, the number of individuals, the error you tolerate and how many tests you run {{tag:general}}.

For spatial studies it also depends on what is looked for and how the tissue is arranged. One group set out many parameters relevant to a properly powered spatial study and built simulated tissues to explore power. They note that a universal predictor of sampling needs is out of reach, because the number of relevant spatial features is unknown and spatial analysis is complex; their framework is exploratory[@baker2023]. For single-cell (not specifically spatial) comparisons, one group published power estimates across a range of designs under a mixed model[@zimmerman2021].

A practical route {{tag:general}}:

1. Name one primary quantity.
2. Get its variation between individuals from pilot or public data of the same tissue and platform.
3. State the smallest difference worth knowing about.
4. Calculate or simulate, varying the number of individuals and the area per individual.
5. Report the assumptions. A pilot of three samples gives a very rough estimate of variation.

There is no safe universal number such as "three per group".

## Cost trade-offs

A fixed budget can be spent on more individuals, more area per individual, more genes or more depth. Invented illustration, with a budget of 16 equal units and one unit per standard capture area. {{tag:teach}}

| Option | Design | Strength | Weakness |
| --- | --- | --- | --- |
| A | 2 patients per group, 4 areas each | Detailed view of each patient | Hardly any information on variation between people |
| B | 8 patients per group, 1 area each | Best view of differences between people | Little within-patient coverage; small areas may miss structures |
| C | 4 per group, 2 areas each | Compromise | Neither extreme |

For a claim about groups of people, extra individuals usually buy more than extra area, once each section is large enough to measure the quantity reliably {{tag:general}}. For mapping the anatomy of one organ, the opposite can hold.

A staged design often stretches money: a broad, expensive method on a few samples to find candidates, then a targeted, cheaper one on many new samples, for example on a [[tissue microarray]] {{tag:general}}. The second stage must use different individuals if it is to count as a test.

## Metadata, ethics and consent

**Metadata** are data about the data. Without them a shared dataset cannot be checked or reused. The MITI guideline (Minimum Information about highly multiplexed Tissue Imaging) sets out a standard for images of this kind and for histology[@schapiro2022]. Whatever the method, record at least {{tag:general}}:

- donor or animal identifier (coded), group, age, sex and relevant clinical facts;
- collection method, times, preservation and storage;
- block, section, slide, position, region and the rule used to choose it;
- reagent lots, panel version, instrument, operator, date;
- software versions and parameters.

Keep one table with one row per section, filled in as you go.

**Human tissue** needs permission before it is used. The World Medical Association's Declaration of Helsinki is a widely cited statement of ethical principles for research on human participants[@wma2025]. National law and your institution decide the actual requirements. Ask {{tag:general}}:

1. Has an ethics committee or review board approved this use?
2. Does the consent cover this kind of analysis, genetic information, sharing and commercial partners?
3. Can donors withdraw, and what happens to their data then?
4. Who may access the raw files, and under what agreement?

Removing names does not make molecular data anonymous. Surnames have been recovered from some publicly shared personal genomes using Y chromosome markers and genealogy databases[@gymrek2013]. A study also showed that genotypes predicted from gene expression data could identify individuals in large populations[@schadt2012]. Neither study used spatial data, but spatial experiments produce expression values and often sequence reads, so plan controlled access for human data {{tag:general}}.

For how to carry out the comparison itself, see [comparing conditions](55-comparing-conditions.html).

## Common confusions

- **"We analysed 100,000 cells, so n is large."** `n` is the number of independent units.
- **"Two sections per patient doubles the sample size."** They are technical or sub-samples.
- **"We will correct the batch effect later."** Not if batch and group are the same thing.
- **"Randomising and balancing are the same."** Balancing arranges known factors; randomising protects against unknown ones.
- **"A non-significant result shows no difference."** With low power it shows little either way.

## Check yourself

<details class="answer"><summary>1. Six mice, three per group, ten fields of view each. What is n per group for a claim about mice?</summary>

Three. The 30 fields per group improve each mouse's estimate but add no mice.
</details>

<details class="answer"><summary>2. All controls are on one slide and all cases on another. Can batch correction fix it?</summary>

No. Slide and group are identical, so their effects cannot be separated from these data.
</details>

<details class="answer"><summary>3. Why choose regions on H&E and not on the marker you will test?</summary>

Choosing on the tested signal builds the answer into the sample.
</details>

<details class="answer"><summary>4. A colleague proposes pooling all cells and testing each gene. What do you suggest?</summary>

Summarise per individual (pseudobulk) or use a mixed model with the individual included.
</details>

<details class="answer"><summary>5. A dataset has donor names removed. Is it safe to post the raw reads openly?</summary>

Not necessarily. Genetic information can identify people. Follow the consent and use controlled access.
</details>

## What is not covered or not verified here

- Sources were checked at abstract level, except the MITI guideline, which has no abstract and whose text was read. For the Declaration of Helsinki only the publication record was checked, and its clauses are not quoted.
- The simulator is simplified: it treats each patient value as roughly normally distributed and ignores spatial structure within a section. It does not estimate power for a real study.
- No sample size recommendation for any particular platform or tissue is given, because none was verified.
- Law on consent and data protection differs between countries and is not covered.
- Longitudinal, paired and multi-factor designs are not treated in detail.
- Choosing between platforms is the subject of [chapter 53](53-choosing-reading.html).

## References

{{references}}
