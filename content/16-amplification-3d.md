# Amplification and thick tissue

<p class="lede">A single RNA gives a faint signal, and a thick piece of tissue buries it in glow and blur. This chapter covers the three tools used against these problems: making signals brighter, swelling or clearing the sample, and imaging it in three dimensions.</p>

<p class="meta">Chapter 16. Reading time about 12 minutes. Helpful first: [chapter 14](14-merfish.html) and [chapter 15](15-in-situ-sequencing.html).</p>

## What you will be able to do

- Explain how HCR, branched DNA and rolling circle amplification differ.
- Say what expansion microscopy and clearing each do, and what they do not.
- Work out how expansion and thickness change imaging time.
- Compare four routes to 3D: STARmap, Deep-STARmap, EASI-FISH and 3D MERFISH.
- Ask the right questions of a "3D spatial transcriptomics" claim.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## Why signal is the problem

In single-molecule FISH, many short probes, each with a dye, sit along one RNA, and the spot they make can be picked out under a good microscope. In tissue, two things work against this. The tissue gives off light of its own, called [[autofluorescence]]. And light from planes above and below the focus adds haze. What matters is the [[signal-to-background ratio]], and it falls as samples get thicker {{tag:general}}. Without amplification, single-molecule signals can be too dim to see in intact brain tissue with confocal imaging[@chen2016exfish].

[[Signal amplification]] answers by attaching far more dyes to each bound probe.

{{include:16-amplification-3d-schemes}}

## Three families of amplification

### Hybridisation chain reaction (HCR)

HCR uses two kinds of DNA [[hairpin]]. Each is stable on its own. A short "initiator" strand opens the first, which exposes a sequence that opens the second, which exposes a sequence that opens the first kind again. The result is a long double-stranded polymer growing from the initiator, with no enzyme[@dirks2004]. Put the initiator on a FISH probe and the polymer, built from dye-labelled hairpins, grows where the RNA is. The [[hybridization chain reaction]] was adapted to image five mRNAs at once in zebrafish embryos by giving each target its own non-interfering hairpin pair[@choi2010].

The weakness of any amplifier is that it also amplifies mistakes: a probe stuck in the wrong place starts a polymer too. The third-generation design splits the initiator between two probes, so that the reaction starts only when both bind next to each other. The authors call this automatic background suppression[@choi2018hcr].

HCR works at depth. Combined with hydrogel embedding, clearing and light-sheet imaging, single-molecule HCR detected individual mRNAs in mouse brain slices 0.5 mm thick, with about 20-fold amplification[@shah2016hcr].

### Branched DNA (RNAscope)

[[Branched DNA]] amplification builds a tree. A first probe binds the RNA, a second strand binds that probe and offers several sites, further strands bind each of those, and dyes or enzymes bind the ends {{tag:general}}. RNAscope is a widely known commercial form. Its 2012 paper, written with company authors, reports a probe design that amplifies signal and suppresses background at the same time, giving single-molecule visualisation in formalin-fixed, paraffin-embedded ([[FFPE]]) tissue, with either chromogenic dyes for ordinary light microscopy or fluorescent dyes[@wang2012rnascope]. The background suppression comes from needing two neighbouring probes before the tree can be built {{tag:general}}.

### Rolling circle amplification (RCA)

Here an enzyme copies a circular DNA over and over, as explained in [chapter 15](15-in-situ-sequencing.html). [[Rolling circle amplification]] is the amplifier in padlock-based in situ sequencing and in STARmap[@wang2018starmap]. It needs a polymerase to reach the circle, which in thick tissue is a matter of diffusion and time {{tag:general}}.

### Other designs

SABER first makes long single-stranded tails on FISH probes, repeats of a short sequence, to which many short fluorescent strands bind. The authors reported 5- to 450-fold amplification in fixed cells and tissues[@kishi2019]. ClampFISH locks probes around their target using "click" chemistry and repeats rounds of binding, reporting more than 400-fold gain[@rouhanifard2018].

| Scheme | Enzyme at the amplification step | Where specificity comes from | Product |
| --- | --- | --- | --- |
| HCR (third generation)[@choi2018hcr] | None | Two probes must jointly form the initiator | Linear polymer |
| Branched DNA[@wang2012rnascope] | None for building the tree {{tag:general}} | Paired probes {{tag:general}} | Branched assembly |
| RCA with padlocks[@wang2018starmap] | Ligase, then polymerase | Ligation; in STARmap also a second probe | Repeated single strand |
| SABER[@kishi2019] | Tails are made beforehand {{tag:general}} | Probe binding | Long tail with many dyes |

The fold figures come from different experiments with different baselines and cannot be compared with each other. A brighter spot also takes up more room, which worsens [[optical crowding]] (chapter 15).

## Making room: expansion microscopy

[[Expansion microscopy]] (ExM) does not improve the microscope. It enlarges the sample. A swellable polymer is formed throughout the specimen, labels are chemically tied to it, the tissue is digested so it can stretch, and water makes the gel swell. Points closer than the [[diffraction limit]] move far enough apart to be resolved. The first paper reached an apparent lateral resolution of about 70 nm in cultured cells and brain tissue[@chen2015exm].

For RNA, the molecules themselves must be anchored. ExFISH did this with a small linker and found no loss of transcript detectability for seven mRNAs checked in cultured cells before and after expansion; for very abundant ones, more molecules were counted afterwards because merged spots separated. The linear expansion factor was about 3.3, a little lower than the roughly 4 of the protein protocol, because the salt needed for probe binding limits swelling. In mouse brain, using two differently coloured probe sets on the same transcript, the authors estimated detection efficiency of roughly 70 to 80%[@chen2016exfish].

Expansion also helps combinatorial methods: a 2.3-fold expansion raised MERFISH detection of an abundant library from about a fifth of the smFISH count to about all of it[@wang2018].

{{include:16-amplification-3d-scene}}

### Worked numbers

These are simple calculations with an assumed lens resolution of 300 nm. {{tag:teach}}

| Linear expansion | Effective resolution in original units | Area to image | Volume to image |
| --- | --- | --- | --- |
| 1 | 300 nm | 1 times | 1 times |
| 2 | 300 / 2 = 150 nm | 4 times | 8 times |
| 3.3 | 300 / 3.3 = about 91 nm | about 11 times | about 36 times |
| 4 | 300 / 4 = 75 nm | 16 times | 64 times |

Resolution improves in step with the expansion factor. Imaging volume grows with its cube. If one round on an unexpanded piece takes 1 hour, the same piece expanded 3.3-fold needs about 36 hours with the same optics. This is why expansion is often paired with fast methods such as [[light-sheet microscopy]]. ExFISH imaged a volume of about 575 by 575 by 160 µm in three colours in 3 hours that way[@chen2016exfish].

Expansion also assumes the swelling is [[isotropic]]. Distortion has to be checked, particularly in tissues that digest unevenly {{tag:general}}.

## Making tissue clear

[[Clearing]] removes what scatters light, mainly lipids, and often proteins. CLARITY turned intact tissue into a [[hydrogel]]-linked form that is transparent and lets large molecules in, and used it for in situ hybridisation and antibody staining in unsectioned mouse brain[@chung2013]. The key idea is to tie the molecules you care about to a mesh first, then wash away the rest. MERFISH uses the same logic on thin sections to lower background[@moffitt2016c].

Clearing and expansion are different. Clearing changes how light passes through; expansion changes the distances between molecules. Expanded samples are also largely transparent[@chen2016exfish]. Both cost something: whatever is not anchored is lost, so protein staining and later reimaging may be limited {{tag:general}}.

## Thick tissue and 3D

A section 10 µm thick is about one cell deep, so many cells are cut in two and most neighbours above and below are missing {{tag:general}}. A thick block keeps them. Two new difficulties appear: reagents must diffuse in and out in every round, and the microscope needs [[optical sectioning]], for example with a [[confocal microscope]] or a light sheet, so that each plane can be told from the next {{tag:general}}.

A quick count shows the scale. A 200 µm block holds `200 / 10 = 20` times the tissue of a 10 µm section of the same area. At one image plane every 1.5 µm, it needs about `200 / 1.5 = 133` planes, for each field of view, colour and round. {{tag:teach}}

### Four approaches

**STARmap.** In situ sequencing inside a cleared hydrogel[@wang2018starmap]. In thick tissue the authors changed strategy: instead of combinatorial barcodes, genes were read one after another, a few per cycle, so that each amplicon did not have to be tracked across rounds. They detected a transcript through 150 µm of tissue, and mapped 28 genes (23 cell type markers and five activity-regulated genes) in more than 30,000 cells of mouse visual cortex. In that volume they saw that inhibitory neurons tended to have a neighbour of their own subtype close by, a pattern they say could only be measured accurately in 3D[@wang2018starmap].

**Deep-STARmap and Deep-RIBOmap.** These extend STARmap to thousands of transcripts in blocks 60 to 200 µm thick, through scalable probe synthesis, better anchoring of probes in the hydrogel and cross-linking of the cDNA products. The second method measures RNAs being translated[@sui2025]. The preprint version describes 1,017 genes in mouse brain sections 150 µm thick and 254 genes in a 60 µm sample of human skin cancer {{tag:preprint}}[@sui2024preprint].

**EASI-FISH** (expansion-assisted iterative FISH) combines expansion with repeated rounds of FISH on brain sections 300 µm thick, with an analysis pipeline for the large images. It was used to map dozens of cell types in the lateral hypothalamus and define nine subregions[@wang2021easi].

**3D MERFISH.** This keeps MERFISH barcodes and adds confocal sectioning, deep learning to speed up and clean the imaging, and sample preparation suited to thick pieces. It was demonstrated on mouse brain sections up to 200 µm thick, with high detection efficiency and accuracy reported by its authors[@fang2024].

| Method | Gene readout | Demonstrated thickness | Genes in the cited demonstration |
| --- | --- | --- | --- |
| STARmap, thick[@wang2018starmap] | A few genes per cycle | 150 µm (single transcript test) | 28 in the large volume |
| Deep-STARmap[@sui2025] | Combinatorial in situ sequencing {{tag:general}} | 60 to 200 µm | Thousands (abstract); 1,017 in the preprint[@sui2024preprint] |
| EASI-FISH[@wang2021easi] | Iterative FISH with expansion | 300 µm | Not stated in the abstract |
| 3D MERFISH[@fang2024] | Error-robust barcodes | Up to 200 µm | Not stated in the abstract |

This table is not a ranking. The studies used different tissues, panels and checks, and none compared all four.

A commercial 3D instrument also appeared in 2026: Stellaromics announced Pyxa in February 2026 for intact tissue up to 100 µm thick (company press release, accessed 25 November 2026) {{tag:vendor}}[@stellaromics2026]. [Chapter 17](17-commercial-imaging.html) covers commercial platforms.

### Real 3D and stacked 2D

Two things get called 3D. One is an intact block imaged through its depth, as above. The other is a series of thin sections, each measured separately and then aligned by software; the whole mouse brain map shown in chapter 14 is of this kind. The first keeps true neighbourhoods within the block. The second can cover a whole organ but has gaps, and positions across sections depend on registration {{tag:general}}.

<details class="deeper"><summary>Go deeper: why depth hurts each round differently</summary>

In a cyclic method every round needs probes to enter, bind, be washed out and be removed. Diffusion time rises roughly with the square of distance, so a block twice as thick may need about four times as long for a small molecule to reach its middle {{tag:general}}. Large reagents such as enzymes move more slowly. If a round is incomplete in deep layers, genes read in that round look rarer at depth. A useful check is to plot detected molecules against depth for each round and each gene, and to compare with the same genes in thin sections from neighbouring tissue.

</details>

## Questions to ask of a 3D study

1. Was detection measured at the bottom of the block as well as the surface?
2. Is depth an intact volume or a stack of sections?
3. If the sample was expanded, how was distortion checked, and are distances reported before or after expansion?
4. How were cells outlined in 3D?
5. How many animals or donors, as distinct from how many cells?

## Common confusions

- **"Amplification increases sensitivity."** It makes captured molecules easier to see. It cannot add molecules the first probe missed.
- **"Expansion microscopy is a new microscope."** It is a sample preparation; the optics stay the same.
- **"Cleared means expanded."** A sample can be cleared without growing.
- **"A fold-amplification number tells me which is brighter."** Only if both were measured against the same baseline in the same sample.

## Check yourself

<details class="answer"><summary>1. Why does HCR need no enzyme?</summary>

The hairpins store energy in their folded form. Each opening exposes the sequence that opens the next, so the chain assembles by pairing alone.
</details>

<details class="answer"><summary>2. Why require two probes to start an amplifier?</summary>

A single probe stuck in the wrong place then gives no amplified signal, because the chance of both landing side by side by accident is much lower.
</details>

<details class="answer"><summary>3. A sample is expanded 4-fold in each direction. How much more volume is there?</summary>

`4 x 4 x 4 = 64` times.
</details>

<details class="answer"><summary>4. Why did thick-tissue STARmap read genes a few at a time?</summary>

It avoided having to follow each amplicon across many combinatorial rounds, so large volumes could be imaged without oversampling every spot. The cost is that gene number grows only in step with the number of cycles.
</details>

<details class="answer"><summary>5. Name one thing a stack of thin sections cannot give that an intact block can.</summary>

Unbroken neighbourhoods through depth: in a stack, cells are cut and the alignment between sections is estimated.
</details>

## What is not covered or not verified here

- HCR, RNAscope, SABER, clampFISH, ExM, CLARITY, EASI-FISH, 3D MERFISH and the journal version of Deep-STARmap were checked at abstract level only.
- The internal design of branched DNA amplification is described from general knowledge.
- The preprint figures for Deep-STARmap may differ from the journal version.
- The Pyxa statement is a company claim; no independent test was found or looked for in detail.
- Protein-focused expansion and clearing methods are not covered.

## References

{{references}}
