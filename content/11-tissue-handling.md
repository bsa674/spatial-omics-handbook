# Tissue handling

<p class="lede">A spatial experiment measures the tissue as it was when preservation stopped its chemistry, plus whatever handling did to it afterwards. This chapter follows a specimen from removal to slide and shows where RNA, protein and structure are lost.</p>

<p class="meta">Chapter 11. Reading time about 15 minutes. Helpful first: [cells and tissues](03-cells-tissues.html) and [the molecules measured](04-molecules.html).</p>

## What you will be able to do

- Compare fresh frozen, fixed frozen and FFPE tissue.
- Say what RIN and DV200 measure and what they miss.
- Explain permeabilisation and decalcification, and why both need testing.
- Recognise common artefacts such as folds, tears and ice damage.
- Check which preservation a method has actually been used on.
- Write a handling record that travels with each block.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers. {{tag:vendor}} marks a company's own statement.

## The problem: tissue does not wait

Once a piece of tissue loses its blood supply, its cells are still active for a while. They respond to the lack of oxygen, and their enzymes begin to digest their own contents, a process called [[autolysis]]. Among those enzymes are [[RNase|RNases]], which cut RNA {{tag:general}}.

The time between loss of blood supply and preservation is the [[ischaemia]] time. It is often split in two. **Warm ischaemia** is time at body temperature, for example while a vessel is clamped during surgery. **Cold ischaemia** is time after removal, before freezing or fixing {{tag:general}}.

Ischaemia can change measurements even when RNA still looks intact {{tag:general}}. How much depends on the tissue and the genes: in post-mortem tissue from many donors, many genes changed over fairly short intervals, differently in different tissues[@ferreira2018].

A second example, from living patients:

- In biopsies from 10 patients with colorectal tumours, some transcripts had measurably changed after 15 minutes, and handling procedures significantly affected the expression profile[@bray2010].

So a gene can go up because the tissue was waiting. If tumour samples always wait longer than normal samples, you will see a "tumour signature" that is partly a waiting signature. [Chapter 12](12-study-design.html) treats this as a confounding problem.

The practical rule is to preserve quickly, in the same way for every sample, and to write down the times.

## Three ways to preserve

{{include:11-tissue-handling-routes}}

### Fresh frozen

The specimen is frozen quickly, without chemical fixation, usually in a support medium called [[OCT]] compound, and stored at −80 °C {{tag:general}}. Freezing stops enzymes but does not destroy them. A maker of one imaging platform warns that RNases can become active again when frozen tissue thaws, and advises as few freeze and thaw cycles as possible[@vizgen2022] {{tag:vendor}}.

**Speed of freezing matters.** Water that freezes slowly forms large [[ice crystal|ice crystals]], which tear cells apart. Under the microscope this shows as holes, often described as a Swiss cheese pattern, or as clefts between and inside cells[@taqi2018]. Large specimens cannot be frozen quickly all the way through[@taqi2018].

### Formalin fixation and paraffin embedding

[[Formalin]] is a solution of formaldehyde in water. Formaldehyde forms [[crosslink|crosslinks]], chemical bridges that tie proteins and other molecules together. This [[fixation]] stops decay and keeps shape very well. The tissue is then dehydrated, cleared and soaked in molten paraffin wax to make a block. This is [[FFPE]], the usual form of hospital archives[@gracia2021].

The price is damage to RNA of two different kinds.

1. **Chemical modification.** Formaldehyde adds small groups to the bases of RNA and can link bases together. In test experiments, much of the simpler modification could be reversed by heating in formalin-free buffer[@masuda1999]. A study of rat tissue noted that part of the crosslinking is irreversible, and found that modification limited copying of RNA into DNA even when the RNA was fairly long[@vonahlfen2007].
2. **Fragmentation.** RNA breaks into shorter pieces. In the same rat study, this came from decay before the fixative arrived, and from storage of the blocks, especially warm storage[@vonahlfen2007].

That study is worth knowing in detail, with the caveat that it used rat tissue and measured performance by RT-PCR (copying RNA to DNA and amplifying it), not by any spatial method[@vonahlfen2007]:

| Factor | What was seen |
| --- | --- |
| Specimen size | Whole organs about 1 cm thick gave strongly fragmented RNA; pieces of 3 to 4 mm gave relatively intact RNA |
| Fixation time | After 72 hours, the longest amplifiable product was mostly about 400 to 600 nucleotides, against up to 800 after overnight fixation |
| Block storage | After one year, blocks kept at 4 °C still had RIN about 5 to 6; those kept at room temperature or 37 °C were far more fragmented |

The authors recommend fixing as soon as possible, keeping pieces about 5 mm thick or thinner and avoiding over-fixation[@vonahlfen2007]. Size matters because formalin has to diffuse inwards. The middle of a large block can rot while the surface is already fixed.

### Fixed frozen

Here tissue is fixed first, usually in paraformaldehyde (a purer source of formaldehyde), soaked in sugar solution to limit ice damage, and then frozen {{tag:general}}. The platform maker cited above reports fewer RNase problems than with fresh frozen tissue, but also that sections can be harder to keep stuck to the slide[@vizgen2022] {{tag:vendor}}.

## Cutting: cryostat and microtome

A [[microtome]] is a precision slicer. A [[cryostat]] is a microtome inside a freezer, used for frozen blocks. Paraffin blocks are cut on a microtome at room temperature, and each slice is floated on a warm water bath to flatten it before it is picked up on a slide {{tag:general}}.

{{include:11-tissue-handling-scene}}

**Thickness** is a trade-off. A thicker section holds more molecules. It also stacks cells on top of each other, so that signal from two cells can look like one. A thinner section reduces overlap but cuts most nuclei and cells into parts {{tag:general}}.

Protocols specify a value, and you should follow the one for your assay:

- One 10x Genomics guide for Visium on FFPE (CG000408, Rev E) recommends 5 µm[@tenx408] {{tag:vendor}}.
- A Vizgen note for MERFISH on frozen tissue calls for 10 µm[@vizgen2022] {{tag:vendor}}.
- Adapted imaging methods can use much thicker tissue (see [chapter 16](16-amplification-3d.html)).

Thickness also affects comparison: a 10 µm section holds about twice the tissue volume under each patch of slide that a 5 µm section does, so counts per patch are not directly comparable {{tag:general}}.

Cut **serial sections** (neighbouring slices, kept in order) when you want to compare methods or stains. They are neighbours, not copies: a cell in one section may be absent from the next {{tag:general}}.

## RNA quality: RIN and DV200

Before spending money on a slide, labs usually extract RNA from a few spare sections and measure how intact it is. The extract is separated by size, and software reads the trace.

**[[RIN]]**, the RNA integrity number, runs from 1 (degraded) to 10 (intact). It was built by training a model on electrophoresis traces, using several features of the trace and not just the ratio of the two large ribosomal RNA bands[@schroeder2006].

**[[DV200]]** is the percentage of RNA fragments longer than 200 nucleotides. In one comparison of 71 samples from FFPE tissue, fresh frozen tissue and cell lines, DV200 tracked the amount of sequencing library obtained more closely than a RIN-like score did[@matsubara2020]. That study measured library yield from extracted RNA, not spatial data.

Published thresholds belong to a particular product, document version and sample type:

| Source | Sample and assay | Guidance given |
| --- | --- | --- |
| 10x Genomics CG000408 Rev E[@tenx408] {{tag:vendor}} | FFPE, Visium | DV200 above 50% makes a successful library more likely |
| Vizgen application note[@vizgen2022] {{tag:vendor}} | Frozen tissue, MERSCOPE | RIN above 7 optimal; 5 to 7 usable with possible loss of detection; below 5 unacceptable; DV200 above 70% optimal |

Both were read on 25 November 2026. Newer versions and other products may differ, so look up the current document for your assay.

The two numbers need not agree. The Vizgen note shows a sample with RIN 2.5, which it would call unacceptable, whose DV200 was 74.64%, above its optimal mark[@vizgen2022] {{tag:vendor}}. Decide before measuring which number rules, and for which kind of tissue.

**What these numbers miss.** RIN and DV200 describe an average over all the RNA extracted, mostly ribosomal. They say nothing about where in the section the damage is. A team adapting a capture method to FFPE found that both metrics predicted sequencing quality less well than they had hoped: one block with DV200 of 68%, later found to have been fixed for 5 days, gave a poor library, and some samples with very low RIN still worked[@gracia2021].

So treat them as a screen that catches bad blocks, not as a promise about good ones.

<details class="deeper"><summary>Go deeper: why intact-looking RNA can still fail</summary>

Size traces see breaks in the RNA backbone, not chemical groups attached to bases. Capture slides that grab the [[poly(A) tail]], the run of A bases at the end of most messenger RNAs, also lose fragments that no longer carry it. The FFPE team listed possible loss of the tail among the things RIN and DV200 do not account for[@gracia2021]. Methods using short probes may tolerate fragmentation better, but still need the target to be accessible {{tag:general}}.
</details>

## Permeabilisation

A fixed or frozen cell is still a bag of membranes and protein mesh. [[Permeabilisation]] opens it up, using detergents, alcohol or protein-digesting enzymes, so that probes can get in or RNA can get out {{tag:general}}.

The two directions differ:

- **Imaging methods** want probes to get in while RNA stays put. For example, the MERFISH note above fixes fresh frozen sections in paraformaldehyde and then permeabilises them in 70% ethanol[@vizgen2022] {{tag:vendor}}.
- **Capture-array methods** want RNA to leave the section and bind to primers on the slide directly below {{tag:general}}.

For capture methods the timing is a balance. Too short, and little RNA comes out. Too long, and RNA drifts sideways before it binds, blurring the map, or is damaged {{tag:general}}. The best time depends on the tissue, so protocols include an optimisation step[@gracia2021]. A common test uses fluorescent nucleotides to show where RNA has been captured and how sharply the signal follows the tissue {{tag:general}}.

On FFPE there is an extra step first: the wax is removed and crosslinks are partly reversed by heating in buffer[@gracia2021].

## Decalcification

Bone and calcified lesions are too hard to cut. [[Decalcification]] removes the calcium. Strong acids work fast but harm nucleic acids. In a study of formalin-fixed bone biopsies, hydrochloric and nitric acid gave significantly lower yield and integrity of DNA and RNA than EDTA (a gentler agent that binds calcium) or formic acid[@singh2013]. The measurements were by PCR after 2 hours of treatment, not by a spatial assay.

Acids act faster on tissue that is poorly fixed, and too long a treatment also spoils staining[@taqi2018]. Record the agent and the duration. Never compare decalcified with non-decalcified samples as if preparation were irrelevant.

## Tissue microarrays

A [[tissue microarray]] (TMA) is a paraffin block holding many small cylinders punched from other blocks. One section of it then carries many patients. The method was introduced with up to 1,000 tumour cores in one block[@kononen1998]. More recently, a multiplexed antibody imaging method, CODEX, was adapted to FFPE microarrays and used on 140 tissue regions from 35 colorectal cancer patients[@schurch2020].

The gain is that many samples share one slide and one run, which reduces run-to-run differences between them. The cost is that a small core may miss the interesting region, and a tumour varies from place to place {{tag:general}}. Cores can also be lost or folded during processing {{tag:general}}. If all cases sit on one array and all controls on another, the benefit is gone.

## Artefacts

An [[artefact]] is something in the image or data that comes from handling, not from biology.

| Artefact | Usual cause | Why it matters for spatial data |
| --- | --- | --- |
| Fold or wrinkle | Uneven stretching or a wavy section on the water bath[@taqi2018][@tenx408] | Two layers on top of each other: double signal, false "dense region" |
| Tear or score | Nicked blade, hard particles, rough handling[@taqi2018] | Missing tissue and broken neighbourhoods |
| Venetian blind, chatter | Blade vibration or a dry, brittle block[@taqi2018][@tenx408] | Stripes of unequal thickness that look like layers |
| Ice crystal holes | Slow freezing or oversized specimen[@taqi2018] | Damaged cell outlines, unreliable [[segmentation]] |
| Crush | Squeezing with instruments[@taqi2018] | Distorted nuclei that mislead cell typing |
| Floater | A fragment from another sample, for example from a dirty water bath[@taqi2018] | Cells that do not belong to this patient |
| Detachment | Poor adhesion; several block and handling factors[@tenx408] | Loss of tissue during washes |

Effects in the right-hand column are reasoning from how the measurements work {{tag:general}}.

Look at every section, usually with a [[H&E]] stain of it or of its neighbour, and mark damaged areas **before** analysis. Marking them after seeing the results invites you to delete what you do not like.

Imaging methods add their own demands. Some remove most of the tissue during preparation, which limits what you can do with the slide afterwards[@rademacher2025].

## Which methods accept what

"Accepts" below means that the cited work used that material. It does not mean that other materials fail, or that every product version behaves the same.

| Method or platform | Material shown in the cited source |
| --- | --- |
| Digital spatial profiling (region-of-interest method, [chapter 20](20-roi-methods.html)) | FFPE[@merritt2020] |
| CODEX antibody imaging | FFPE tissue microarrays[@schurch2020] |
| Poly(A) capture on barcoded slides, adapted protocol | FFPE[@gracia2021] |
| Xenium, MERSCOPE, CosMx | FFPE, compared head to head; samples were not screened for RNA integrity first[@wang2025] |
| Four imaging platforms and Visium | Frozen tumour sections[@rademacher2025] |
| MERSCOPE | Vendor guidance for fresh frozen and fixed frozen[@vizgen2022] {{tag:vendor}} |

Before sending samples, read the current protocol for your platform and ask the facility which materials it has run on your organ.

## Worked example: screening four blocks

All values are invented. {{tag:teach}} A lab planning a frozen-tissue imaging run adopts the vendor RIN bands above.

| Block | Cold ischaemia | RIN | H&E look | Decision |
| --- | --- | --- | --- | --- |
| A | 15 min | 8.4 | Intact | Use |
| B | 20 min | 6.1 | Intact | Use with caution |
| C | 25 min | 7.8 | Ice holes in the centre | Use only if the undamaged margin holds the region of interest |
| D | 3 h | 7.2 | Intact | RIN passes, but the delay differs from the others |

If D is the only diseased sample, no analysis can separate disease from delay.

## Checklist

**Before collection**

1. Chosen assay, and its current protocol, read.
2. Preservation route fixed and identical across groups.
3. Ethics approval and consent in place for human tissue.

**At collection**

4. Times of clamping or death, removal, and freezing or fixing recorded.
5. Pieces small enough to freeze or fix quickly.
6. Fixative type, fixation duration and temperature recorded.
7. Decalcification agent and duration recorded, if used.

**Storage and cutting**

8. Storage temperature, date and freeze and thaw cycles logged.
9. Clean blade and RNase-aware technique; thickness set and recorded.
10. Serial sections numbered in order.

**Before the run**

11. RIN or DV200 measured where tissue allows.
12. H&E checked and damaged areas marked.
13. Permeabilisation or pre-treatment tested on spare sections.
14. Cases and controls mixed across slides and days (see [chapter 12](12-study-design.html)).

## Common confusions

- **"Frozen means preserved for ever."** Freezing slows chemistry. Thawing restarts it.
- **"High RIN means good data."** It does not report delay effects, local damage or chemical modification.
- **"FFPE RNA is useless."** Several methods work on it, though blocks vary greatly.
- **"One protocol's threshold is a law."** It applies to that assay and document version.

## Check yourself

<details class="answer"><summary>1. A large specimen is dropped whole into formalin. What can go wrong in its centre?</summary>

The fixative diffuses inwards slowly, so the centre can undergo autolysis before it is fixed, while the surface may be over-fixed.
</details>

<details class="answer"><summary>2. What does DV200 = 40% mean?</summary>

40% of the measured RNA fragments are longer than 200 nucleotides. It does not mean that 40% of genes will be detected.
</details>

<details class="answer"><summary>3. Why is permeabilisation time more delicate for a capture slide than a simple yes or no?</summary>

RNA must leave the section and bind close to where it started. Too little treatment releases little; too much can let it spread or damage it.
</details>

<details class="answer"><summary>4. A bone study uses nitric acid for some samples and EDTA for others. Why is this a problem?</summary>

The agents differ greatly in their effect on nucleic acids, so the preparation is mixed up with whatever else differs between the samples.
</details>

## What is not covered or not verified here

- Many sources were checked at abstract level only; the reference list says which.
- No controlled comparison of section thickness across spatial platforms was found in this search.
- Current thresholds for newer Visium and Xenium workflows were not checked.
- The 10x Genomics guide was read when this chapter was drafted. It was not opened again at the final check, because the company site had refused automated requests.
- Preservation for protein, mass spectrometry and epigenomic methods is left to chapters 22 to 26, and freezing temperatures and biosafety to local protocols.

## References

{{references}}
