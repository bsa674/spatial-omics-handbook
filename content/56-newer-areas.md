# Newer and specialist areas

<p class="lede">Spatial methods are being stretched beyond mapping which genes a cell expresses. This chapter gives a short, sourced first look at seven directions, so that you know they exist and where to start reading.</p>

<p class="meta">Chapter 56. Reading time about 7 minutes. Helpful first: spatial omics in 20 minutes (chapter 2).</p>

## What you will be able to do

- Say what each area measures that ordinary spatial transcriptomics does not.
- Name one published method for each.
- State the main limit to ask about.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background or advice not checked against a source here. Each study is described from its record and abstract only; results are the authors' own.

{{include:56-newer-areas-map}}

## Genetic perturbation screens in tissue

A [[CRISPR screen]] disrupts many genes, one per cell, and looks at what follows. Dissociating the cells loses what each disruption did to its neighbours.

- **Perturb-map** knocked out dozens of genes in parallel in a mouse model of lung cancer, read which cells carried which knockout in the tissue, and paired this with spatial transcriptomics[@dhainaut2022].
- **Perturb-FISH** combines imaging spatial transcriptomics with optical detection of guide RNAs amplified in place; its authors show effects inside cells and between neighbouring cells[@binan2025].

Ask: how many cells carried each knockout, how often the guide was read wrongly, and how many animals or replicates there were. {{tag:general}}

## Immune receptors

Each T or B cell clone has its own receptor sequence. Ordinary spatial profiling does not read the variable part well. {{tag:general}}

- **Slide-TCR-seq** sequences whole transcriptomes and T cell receptors in tissue at about 10 µm resolution[@liu2022tcr].
- **Spatial VDJ** maps both B cell and T cell receptor sequences in human tissue sections[@engblom2023].

Ask: what share of cells with a receptor yielded a sequence, and whether the two chains were truly paired or inferred. {{tag:general}}

## Cell lineage

Lineage is who descended from whom. **intMEMOIR** engineers cells to record this in DNA that can be read in place; it was demonstrated in cultured mouse cells and in flies[@chow2021].

The limit is built in: recording needs genetically engineered cells, so it cannot be applied to a patient sample. Natural mutations can mark clones instead (<a href="27-genomics.html">chapter 27</a>). {{tag:general}}

## Which RNAs are being translated

Having an mRNA is not the same as making its protein. **RIBOmap** profiles ribosome-bound mRNA in place; the authors mapped 981 genes in HeLa cells and 5,413 genes in mouse brain tissue[@zeng2023].

Ask: bound to a ribosome is evidence of translation, not a measurement of how much protein was made. {{tag:general}}

## Microbes and non-polyadenylated RNA

- **HiPR-FISH** uses combinatorial FISH, spectral imaging and machine learning to map the locations and identities of many microbial species in communities[@shi2020].
- Many capture methods catch only RNAs with a [[poly(A) tail]], missing most bacterial and some viral and noncoding RNAs. Adding the tail in the tissue, **in situ polyadenylation**, allowed capture of coding, noncoding and viral RNAs, studied in muscle regeneration and viral myocarditis[@mckellar2023].

Ask: how contamination was controlled. Microbial signal is often small and easily introduced during handling. {{tag:general}}

## Plants

Cell walls, large vacuoles and varied chemistry make plant tissue awkward for methods developed on mammals {{tag:general}}. An early study adapted spatial transcriptome profiling to model plants, including flowering plants and gymnosperms[@giacomello2017].

Ask: whether permeabilisation was optimised for that tissue and whether the reference genome and annotation are good enough. {{tag:general}}

## Where molecules sit inside a cell

Imaging methods give a position for every molecule, but most analyses stop at counting molecules per cell. **Bento** is a Python toolkit that takes molecule positions and cell and nucleus outlines to define domains within cells, label localisation patterns and measure which genes' molecules lie together[@mah2024].

Ask: how good the outlines are (<a href="31-segmentation.html">chapter 31</a>), whether the section cut through the cell, and how many molecules per cell and gene there were. With a handful of molecules, a pattern is hard to tell from chance. {{tag:general}}

## What these have in common

| Question | Why |
| --- | --- |
| What was the efficiency of the new readout? | A missed guide, receptor or ribosome looks like absence |
| How many biological replicates? | New methods are often shown on very few |
| Has another group reproduced it? | A first paper shows what is possible, not what is routine |
| Is there code, data and a protocol? | Without them you cannot start |

{{tag:general}}

## Common confusions

- **A method shown in cultured cells is not yet a tissue method.**
- **Not detected is not absent**, especially for new readouts.
- **A published demonstration is not a commercial product.**

## Check yourself

<details class="answer"><summary>1. Why read a perturbation screen in the tissue rather than after dissociation?</summary>

To see effects on neighbouring cells and on local organisation, which are lost once cells are separated.
</details>

<details class="answer"><summary>2. Why might a capture method miss bacterial RNA?</summary>

Capture usually relies on a poly(A) tail, which most bacterial RNAs lack in a form that can be caught this way.
</details>

<details class="answer"><summary>3. Can DNA recording trace lineage in a stored patient biopsy?</summary>

No. The cells would have had to be engineered before they divided.
</details>

## What is not covered or not verified here

- This is a first look. The papers were not read in full and no method here was tried.
- One or two methods are named per area; many others exist, and naming one is not a recommendation.
- Glycans, live or repeated measurement over time, and other areas are not treated.
- The cautions are general advice, not findings of the cited studies.

## References

{{references}}
