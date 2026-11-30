# Spatial genomics

<p class="lede">Tissues are patchworks of cell families whose DNA differs: whole chromosome pieces gained or lost, single letters changed. Spatial genomics asks where each family sits, and, in a second sense of the term, how the DNA is arranged inside each nucleus.</p>

<p class="meta">Chapter 27. Reading time about 11 minutes. Helpful first: [the molecules](04-molecules.html), [sequencing and barcodes](06-sequencing.html) and [in situ sequencing](15-in-situ-sequencing.html).</p>

## What you will be able to do

- Say what a somatic mutation, a clone and a copy number alteration are.
- Compare cutting out, array capture, in situ detection and inference from RNA.
- Explain why DNA readout needs pooling over many cells or beads.
- State what each method cannot see.
- Tell clone mapping apart from imaging of genome folding.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## Two meanings of "spatial genomics"

The phrase is used for different things, and some writers use it for all of spatial omics. {{tag:general}} Here it means measuring DNA itself, with two questions:

1. **Which cells in the tissue carry which genetic changes?** The scale is micrometres to centimetres.
2. **Where inside a nucleus is each stretch of DNA?** The scale is nanometres to micrometres.

## The changes being mapped

A [[somatic mutation]] is a change in DNA that arose during life in one cell and is passed to its descendants, as opposed to an inherited variant present in all cells. The cells descending from one ancestor form a [[clone]]. {{tag:general}} Tumours often contain several related subclones[@lomakin2022].

| Kind of change | Plain meaning | How sequencing sees it |
| --- | --- | --- |
| Point mutation | One DNA letter differs | Some reads at that position carry the new letter |
| [[copy number alteration]] | A segment is gained or lost | More or fewer reads than expected across the segment |
| Structural rearrangement | Pieces joined in a new order | Reads that span the new junction |

{{tag:general}}

{{include:27-genomics-signals}}

The two main signals behave very differently. A copy number change spans millions of letters, so many reads add up to it. A point mutation occupies one position, and a read must happen to cover exactly that spot. {{tag:general}}

## Route 1: cut out pieces and sequence them

[[laser capture microdissection|Laser microdissection]] removes chosen areas of a section, as in [spatial proteomics](25-ms-proteomics.html). A published workflow pairs it with low-input genome sequencing of typically 100 to 1,000 cells per piece, without first amplifying the whole genome, and includes filtering for errors introduced during library preparation[@ellis2021].

**Topographic single cell sequencing** takes the idea down to single tumour cells cut from sections, recording where each came from, and measures their copy number profiles. Applied to 1,293 cells from 10 patients with both pre-invasive and invasive breast cancer, the authors concluded that most mutations and copy number changes arose inside the ducts before invasion, and that more than one clone could escape them[@casasent2018].

Cutting is direct: the DNA is the cell's own and any kind of change can be searched for, given enough material. But only chosen places are measured. {{tag:general}}

## Route 2: barcoded bead arrays

**slide-DNA-seq** places a 10 µm fresh-frozen section on an array of beads, each carrying a DNA barcode whose position was read beforehand (see [spot and bead arrays](18-spot-arrays.html)). The section is treated with acid to remove histones, so that the whole genome is reachable, tagged by [[tagmentation|Tn5]], and the bead barcodes are released and joined to nearby DNA fragments[@zhao2022slidedna].

What comes out, in the authors' tumour tissues[@zhao2022slidedna]:

- 20,000 to 40,000 beads per array, with a median of only 165 to 421 DNA fragments per bead.
- A lateral spread of DNA estimated at about 25 µm.
- To find clones, each bead is averaged with its 50 nearest neighbours (about 110 µm across), giving a median of about 18,600 fragments, and beads are then grouped by their coverage patterns.
- Copy number is profiled at roughly 1 [[megabase]] resolution, after pooling hundreds to thousands of beads of one group.

They used it on mouse metastases and a human colorectal cancer, found that clones occupied distinct regions, and combined it with RNA measurements from neighbouring sections[@zhao2022slidedna].

### Why the pooling is needed

Take a genome of about 2.7 billion letters cut into windows of 1 megabase: about 2,700 windows. {{tag:general}} A pooled neighbourhood of 18,600 fragments then holds about `18,600 / 2,700 = 7` fragments per window. A single bead with 300 holds about 0.1.

Counts fluctuate by chance by roughly their square root. {{tag:general}} With 7 fragments the noise is about 2.6, or 38%, so one extra copy on top of two (a 50% rise) is barely visible in one window. Over a 50 megabase arm there are about 350 fragments, noise falls to about 5%, and the same gain is obvious. {{tag:teach}} This is why such methods see **large** changes and miss small ones.

## Route 3: detect known mutations in place

If the mutations are already known, probes can look for them directly in the section. **BaSISS** (base-specific in situ sequencing) works in this order[@lomakin2022]:

1. Sequence bulk tumour DNA to find mutations and group them into subclones.
2. Design [padlock probes](15-in-situ-sequencing.html) for both the mutant and the normal version of chosen sites, each with its own barcode.
3. Let the probes close on the tissue's RNA copy, amplify them and read the barcodes over imaging rounds.
4. Use a statistical model, with cell counts and the bulk data, to turn noisy spots into a continuous map of clones.

It was applied to eight tissue blocks from two people with breast cancer; for the first, probes targeted 51 alleles. It detected about 0.82 signals per nucleus, so the authors pooled areas of about 100 × 100 µm rather than genotyping single cells[@lomakin2022]. The share of reads showing each mutation was checked against microdissection with low-input sequencing of the matching places. The raw spot counts agreed modestly (mean per-gene correlation about 0.41) and the model's estimates much better (about 0.90)[@lomakin2022].

The authors name three limits: low sensitivity, dependence on RNA, whose amount varies between genes, and the need to find the mutations first by another assay[@lomakin2022].

## Route 4: infer copy number from RNA

If a segment of a chromosome is gained, the genes on it tend to be expressed more, taken together. Software such as inferCNV looks for such blocks along the chromosomes, comparing each spot with reference spots assumed to be normal. {{tag:general}}

Erickson and colleagues applied this to more than 120,000 regions of spatial transcriptomics data from several organs, with a focus on prostate. They reported distinct clones within tumours and also in nearby tissue that looked benign under the microscope[@erickson2022]. Two of the inferred changes, involving the genes MYC and PTEN, were checked by fluorescence in situ hybridisation, and the authors note that the approach cannot capture point mutations or other changes that leave copy number unchanged[@erickson2022].

It is attractive because existing data can be reused. But it is an **inference**: gene expression changes for many reasons besides copy number, and the result depends on which spots are declared normal. {{tag:general}} The authors refined their reference set after finding copy changes among spots that looked benign[@erickson2022].

## Comparing the routes

| | Microdissection | slide-DNA-seq | BaSISS | Inference from RNA |
| --- | --- | --- | --- | --- |
| Reads DNA directly | Yes | Yes | No, an RNA copy of the site | No |
| Finds unknown changes | Yes | Large copy changes | No | Large copy changes |
| Point mutations | Yes | Not at this depth {{tag:general}} | Chosen ones | No |
| Coverage of the section | Chosen pieces | Whole array, 3 mm across | Whole section | Wherever RNA was measured |
| Smallest unit reported | Single cells to hundreds | Pooled neighbourhoods | About 100 µm areas | A spot |

Sources are those cited in the sections above; entries describe the published uses, not hard limits of each idea.

A newer route reports 3D folding together with accessibility on brain tumour sections, and from it also copy number and structural changes across tumour regions[@wang2026hic].

## Imaging the genome inside nuclei

The second meaning of spatial genomics works at a finer scale. Probes against many known stretches of DNA are imaged over many rounds, much as for RNA (see [MERFISH](14-merfish.html)), and each stretch gets a position inside the nucleus. {{tag:general}}

- One study traced chromosomes by sequential hybridisation, and with a MERFISH-based version imaged more than 1,000 genomic sites together with newly made RNA from more than 1,000 genes in single cells[@su2020].
- **DNA seqFISH+** imaged 3,660 sites in mouse embryonic stem cells, with 17 chromatin marks and structures and 70 RNAs in the same cells[@takei2021].
- **In situ genome sequencing** reads short stretches of DNA inside intact samples and places thousands of sites in single nuclei, shown in human fibroblasts and early mouse embryos[@payne2021].

These show how a genome is arranged. They are not designed to find which clones occupy a tumour. {{tag:general}}

<details class="deeper"><summary>Go deeper: allele fraction, purity and copy number together</summary>

The **variant allele fraction** is the share of reads at a site that carry the new letter. For a mutation on one of two copies, in a sample where a fraction `p` of cells carry it and copy number is normal, the expected fraction is `p / 2`. {{tag:general}}

If 60% of cells in a spot carry such a mutation, expect 30% of reads to show it. With 8 reads, the chance of seeing no mutant read at all is `0.7^8`, about 6%. With 2 reads it is `0.7^2 = 49%`. {{tag:teach}} So an absent mutation in a shallow sample says very little.

A gain or loss at the same place changes the expected fraction, which is why clone-calling methods model copy number and mixture together. {{tag:general}}

</details>

## Pitfalls

- **Calling a clone from one signal.** Require several changes, or an independent check. {{tag:general}}
- **Reference choice** in inference from RNA: if "normal" spots carry changes, they cancel out. {{tag:general}}
- **Spread of molecules** blurs sharp borders between clones. {{tag:general}}
- **Library errors** in tiny samples look like mutations; they need explicit filtering[@ellis2021].
- **Cycling cells** have partly doubled genomes, which disturbs coverage. {{tag:general}}
- **Privacy.** DNA sequence from people can identify them, so human data are often under controlled access. {{tag:general}}

## Common confusions

- **"Clone maps from RNA are DNA measurements."** They are inferred from expression.
- **"Bead resolution is 10 µm, so clones are mapped at 10 µm."** Clone calls used pooled neighbourhoods.
- **"No mutation detected means the cells are normal."** Detection may simply be too sparse.
- **"A different expression pattern means a different clone."** Cells of one clone can differ in state, and different clones can look alike.
- **"DNA FISH maps and clone maps answer the same question."** One is about nuclear architecture, the other about cell ancestry.

## Check yourself

<details class="answer"><summary>Why is a copy number change easier to detect than a point mutation in sparse data?</summary>

It spans a very long stretch, so many reads contribute. A point mutation needs reads covering one exact position.

</details>

<details class="answer"><summary>Why does slide-DNA-seq average neighbouring beads?</summary>

One bead has only a few hundred fragments, far too few per genomic window. Pooling trades spatial detail for signal.

</details>

<details class="answer"><summary>What must be done before BaSISS can be run on a tumour?</summary>

Its mutations must be found by sequencing, so probes can be designed for them.

</details>

<details class="answer"><summary>Name a change that inference from RNA cannot see.</summary>

A point mutation, or any rearrangement that leaves copy number unchanged.

</details>

<details class="answer"><summary>A mutation is on one of two copies in 40% of cells in a region. What read fraction is expected?</summary>

20%, assuming normal copy number and equal detection of both versions.

</details>

## What is not covered or not verified here

- Background on mutations, coverage statistics, inference software and the pitfalls was not checked against a source.
- The microdissection protocol, topographic single cell sequencing, the genome imaging studies and the 2026 chromatin-folding method were checked by abstract only.
- No packaged pipeline for sequencing-based spatial genomics was found, and no worked example was run for this chapter.
- Mitochondrial variants, long-read approaches, lineage tracing with engineered barcodes and spatial analysis of immune receptor sequences are not covered.
- No head-to-head benchmark of clone-mapping methods on the same tissue is cited.

## References

{{references}}
