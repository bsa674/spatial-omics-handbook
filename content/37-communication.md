# Cell-cell communication

<p class="lede">Cells signal to one another, often through a ligand made by one and a receptor on another. Software can search expression data for such pairs. What it finds are candidates, several steps removed from a signal.</p>

<p class="meta">Chapter 37. Reading time about 6 minutes. Helpful first: [DNA, RNA, proteins](04-molecules.html) and [spatial statistics](35-spatial-statistics.html).</p>

## What you will be able to do

- List what must be true for a ligand-receptor prediction to be a real signal.
- Describe how expression-based and spatial methods score pairs.
- Say how the choice of database and method changes the answer.
- Choose a null that matches the question.
- Plan what would support or refute a prediction.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or simulated numbers.

## What the data can and cannot show

A [[ligand]] is a molecule that binds a [[receptor]] and can change what the receiving cell does. Transcriptomic data show the RNA for both. They do not show that the proteins were made, where they went, whether they met, or what followed. {{tag:general}}

{{include:37-communication-chain}}

## The basic method

Take a list of known ligand-receptor pairs. For each pair and each pair of cell types, ask whether the sender expresses the ligand and the receiver the receptor more than expected when labels are shuffled. A 2021 review describes this family of analyses, which infer communication from coordinated expression[@armingol2021].

| Tool | What it adds |
| --- | --- |
| CellPhoneDB | Treats receptors and ligands made of several subunits, with a statistical test between cell types[@efremova2020] |
| CellChat | Its own interaction database including cofactors, and analysis of signalling networks[@jin2021] |
| NicheNet | Links ligands to target genes in the receiving cell, using prior knowledge of signalling and gene regulation[@browaeys2020] |
| COMMOT | Uses distances between locations and competition between ligands and receptors[@cang2023] |
| SpatialDM | A bivariate Moran's statistic to find pairs co-expressed in space[@li2023dm] |
| LIANA+ | A framework gathering several methods and knowledge sources for single-cell and spatial data[@dimitrov2024] |

## The list matters as much as the method

Databases of pairs are compiled from many sources; OmniPath, for instance, combines over a hundred resources on signalling[@turei2021]. A 2022 comparison of 16 resources and 7 methods on single-cell data found that both the resource and the method strongly changed which interactions were predicted[@dimitrov2022]. The same study reported that predictions were generally coherent with spatial co-localisation, cytokine activity and receptor protein levels[@dimitrov2022].

So state both, and check whether a finding survives a change of either. {{tag:general}}

## What position adds, and what it does not

Distance can rule things out: a signal that acts only on contact cannot pass between cells that never touch. Secreted molecules travel various distances that expression data do not reveal. And a spot on a capture array may hold both sender and receiver, or neither in full. {{tag:general}}

Position also creates a trap. In layered or compartmented tissue, any two genes enriched in the same region look co-localised. A test that shuffles values over the whole section will pass them, whether or not they have anything to do with each other. Shuffling within regions asks the narrower question: are they together more than sharing a region explains? Matched random gene pairs show how often unrelated genes pass. {{tag:general}}

## What would support a prediction

In rough order of strength {{tag:general}}:

1. The same pair appears in other sections and individuals.
2. Both proteins are present where predicted, by antibody or mass spectrometry.
3. Genes known to respond to the signal change in the receiving cells.
4. Blocking or adding the ligand changes the response in an experiment.

## Worked example: one cortex section

Pairs from the consensus list distributed with LIANA[@dimitrov2022] are scored on a section of human cortex[@maynard2021] by how strongly a ligand in one spot goes with its receptor in the same and neighbouring spots. Each is tested twice, shuffling across the section and within layers, and the same is done for random gene pairs detected equally often. The score is written for this book and is not LIANA's or any other package's.

{{example:communication}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

```powershell
conda run --no-capture-output -n spatial-py python examples/17_communication.py
conda run --no-capture-output -n spatial-py node build.mjs
```

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `SAMPLE` (34) | 151673 | another section |
| `MIN_FRACTION` (35) | 0.10 | rarer ligands and receptors, and more pairs |
| `NEIGHBOURS` (36) | 6 | how far "nearby" reaches |
| `N_PERM` (37) | 1000 | finer p-values |
| `ALPHA` (38) | 0.01 | a stricter or looser cut |
| `N_TOP` (39) | 10 | a longer list |

The script has been tested on made-up data only. The plan for this book also asked for an R version using a published package. It is not written: CellChat has no ready-made Windows package here.

<details class="deeper"><summary>Go deeper: complexes and averages</summary>

Many receptors are assemblies of several proteins, and all parts are needed. A common rule takes the least expressed subunit as the level of the complex, so that a missing part counts against it. Averaging over a cell type can also hide that only a few cells express the ligand, or that ligand and receptor are in different subsets. {{tag:general}}

</details>

## Common confusions

- **A significant pair is not a demonstrated interaction.**
- **Co-localised is not communicating.**
- **No result does not mean no signalling**: genes may be missed, or the signal may not be a protein pair.
- **Databases are incomplete and contain uncertain entries.**
- **A circle plot of interactions shows scores, not molecules moving.**

## Check yourself

<details class="answer"><summary>Name three things that must happen after transcription for a predicted signal to be real.</summary>

For example: the proteins are made, the ligand reaches the receptor, they bind, and the receiving cell responds.

</details>

<details class="answer"><summary>Random gene pairs pass your spatial test as often as listed pairs. What does that suggest?</summary>

The test is picking up shared regional patterns. Use a null that keeps regions, and treat the listed hits with caution.

</details>

<details class="answer"><summary>Two tools give different top interactions. Is one broken?</summary>

Not necessarily. They may use different pair lists, scores and nulls. Report both choices and see what agrees.

</details>

<details class="answer"><summary>What kind of evidence could refute a prediction?</summary>

For example, finding that the receptor protein is absent from the receiving cells, or that blocking the ligand changes nothing.

</details>

## What is not covered or not verified here

- The chain of events, the advice on nulls, the order of supporting evidence and the deeper note are standard knowledge not checked against a source.
- All tool, review, resource and comparison papers were checked by abstract only.
- None of the listed tools was run. Signalling through metabolites, lipids or direct junctions is not covered.
- The example's results are not reported in this text: the script is given for you to run.

## References

{{references}}
