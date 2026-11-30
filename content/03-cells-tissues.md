# Cells, tissues, histology

<p class="lede">Spatial omics measures molecules inside slices of tissue, so every result is a statement about cells, their surroundings and the way the slice was cut. This chapter gives that background from zero.</p>

<p class="meta">Chapter 3. Reading time about 11 minutes. Helpful first: nothing.</p>

{{include:03-cells-tissues-scene}}

## What you will be able to do

- Name the main parts of a cell and say which molecules are found where.
- Recognise the four basic tissue types and say why real organs mix them.
- Explain how a piece of tissue becomes a stained slide, and what is lost on the way.
- Read an H&E image at a beginner's level and know what a pathologist adds.
- Tell apart "cell type" and "cell state", and say why neighbours matter.

## The cell

A **cell** is the smallest unit that can keep itself alive and respond to its surroundings. A human body holds a great many of them: one compilation estimated about 36 trillion in a representative 70 kg man, 28 trillion in a 60 kg woman and 17 trillion in a ten-year-old child, with cells differing widely in size[@hatton2023]. These are estimates assembled from published sources, not counts of a person.

Most animal cells are somewhere between a few and a few tens of micrometres across. {{tag:general}} A **micrometre** (µm) is a thousandth of a millimetre. Some are far from round: a nerve cell can send a thin extension over very long distances, and a skeletal muscle fibre is a long cylinder with many nuclei. {{tag:general}}

The parts you will meet again are these. {{tag:general}}

| Part | What it is | Why it matters in spatial omics |
| --- | --- | --- |
| Plasma membrane | A thin double layer of [[lipid]] molecules around the cell, studded with proteins | It is the true cell boundary, often hard to see |
| [[Cytoplasm]] | Everything inside the membrane but outside the nucleus | Most messenger RNA is translated here |
| Nucleus | A membrane-bound compartment holding the DNA | Easy to stain, so it anchors many methods for finding cells |
| Nucleolus | A dense body inside the nucleus where ribosome parts are made | Visible in good stains |
| Ribosomes | Small machines that build proteins from RNA | Ribosomal RNA is most of a cell's RNA |
| Mitochondria | Compartments that supply much of the cell's chemical energy; they carry their own small DNA | The share of mitochondrial RNA is used as a quality signal |
| Endoplasmic reticulum and Golgi apparatus | Membrane systems that make, modify and sort proteins and lipids | Secreted and membrane proteins pass through them |

Outside the cells is the [[extracellular matrix]]: a meshwork of proteins such as collagen, with sugar-rich molecules, that holds tissue together and carries signals. {{tag:general}} It has no nuclei of its own, and in tissues such as tendon or scar it can fill large areas of a section with few cells in them. {{tag:general}}

Red blood cells in mammals lose their nucleus as they mature, so a method that finds cells by their nuclei will not see them. {{tag:general}}

## Tissues

A [[tissue]] is a group of cells, with their matrix, that is organised to do a job. Textbooks sort animal tissues into four basic kinds. {{tag:general}}

| Basic type | What it does | Typical look | Examples |
| --- | --- | --- | --- |
| [[epithelium|Epithelium]] | Covers surfaces and lines tubes; absorbs and secretes | Cells packed tightly in sheets, resting on a thin [[basement membrane]] | Skin surface, gut lining, glands |
| Connective tissue | Supports, connects, stores and defends | Scattered cells in plenty of matrix | Dermis, bone, cartilage, fat, blood |
| Muscle | Contracts | Long cells arranged in bundles | Skeletal muscle, heart, gut wall |
| Nervous tissue | Carries and processes signals | Neurons with long processes, plus support cells called glia | Brain, spinal cord, nerves |

An organ combines several of these. The wall of the intestine, for instance, has an epithelial lining, a connective layer under it containing blood vessels and immune cells, and layers of muscle with nerves between them. {{tag:general}}

Two words describe how an organ is built. The **parenchyma** is the tissue that does the organ's characteristic work, such as liver cells in the liver. The [[stroma]] is the supporting framework around it. {{tag:general}} In tumours, the stroma and the immune cells within it are often as interesting as the cancer cells, which is one reason spatial methods are popular in cancer research. {{tag:general}}

## From tissue to section

A [[histology]] [[section]] is a very thin slice of tissue mounted on a glass slide. **Histology** is the study of tissue structure under the microscope. Light passes poorly through a thick lump of tissue, and overlapping layers of cells make an image unreadable, so we cut it thin. {{tag:general}}

{{include:03-cells-tissues-section}}

There are two common routes. {{tag:general}}

**Formalin-fixed, paraffin-embedded ([[FFPE]]).** The processing steps are preservation, dehydration, clearing and infiltration with paraffin wax[@feldman2014]. In practice, the tissue is placed in formalin, which cross-links molecules and stops decay; this step is called [[fixation]]. Water is then removed with alcohol, the alcohol is replaced by a solvent that mixes with wax, and the tissue is soaked in molten wax. {{tag:general}} The hardened block is cut on a **microtome**, a precision slicing machine, often at about 4 to 5 µm. {{tag:general}} Blocks keep for years at room temperature and hospitals hold very large archives of them. {{tag:general}}

**Fresh frozen.** The tissue is frozen quickly, often supported in a gel-like medium called OCT, and cut cold in a **cryostat**, a microtome inside a freezer, often at about 10 µm. {{tag:general}} RNA is usually better preserved, while shape and fine detail often look worse than in FFPE. {{tag:general}}

Neither route is neutral. The quality of any stain depends on how the specimen was preserved and processed[@feldman2014], and the same applies to molecular measurements. {{tag:general}} [Chapter 11](11-tissue-handling.html) deals with handling in detail.

One word causes confusion. In histology processing, "clearing" means replacing alcohol with a solvent that wax can follow. {{tag:general}} In [chapter 14](14-merfish.html), [[clearing]] means removing proteins and lipids from a mounted sample. They are different steps.

### What a slice does to cells

A section is thinner than many cells. A knife passes through cells wherever they happen to lie, so a section contains caps, middles and edges.

{{include:03-cells-tissues-cut}}

This has consequences that return throughout the handbook:

- A cell in the image may be only part of a cell. Its molecule count is lower for that reason alone.
- Some cell profiles have no nucleus in the plane, although the cell has one.
- Parts of two cells can lie on top of each other within the thickness of the slice.
- The size of a profile is not the size of the cell.

As a rough illustration, treat a cell as a 10 µm sphere and cut 5 µm sections {{tag:teach}}. The cell spans 10 µm in depth, so it must appear in at least two sections, usually three. No single section holds all of it.

A section also removes the third dimension. A tube cut across looks like a ring; cut along, it looks like two parallel walls. {{tag:general}} Stacking many sections can rebuild a volume, but the slices must be aligned and the tissue may have stretched or torn. [Chapter 38](38-alignment-3d.html) covers this.

## Staining and H&E

Unstained thin sections are nearly colourless, so dyes are added. {{tag:general}} The routine stain in pathology is **haematoxylin and eosin**, written [[H&E]], which has been used for at least a century and still underpins cancer diagnosis[@fischer2008][@feldman2014].

| Dye | Colour | What it mainly marks |
| --- | --- | --- |
| Haematoxylin | Blue-purple | Nucleic acids, so mostly nuclei; the chemistry is not fully understood |
| Eosin | Pink | Proteins, without much specificity, so cytoplasm and matrix |

This summary follows a standard protocol article[@fischer2008]. The same article notes finer points: nucleoli take up eosin, cytoplasm packed with ribosomes looks bluish, and the pattern of dense chromatin in a nucleus carries diagnostic information[@fischer2008].

H&E tells you about shape and arrangement. It does not name molecules: two cells that look alike may express very different genes. {{tag:general}} To see one particular protein, pathologists use [[immunohistochemistry]], in which an antibody binds the protein and produces a visible colour or light. {{tag:general}} Antibodies are introduced in [chapter 4](04-molecules.html).

Haematoxylin is incompatible with immunofluorescence, so one workflow stains a neighbouring (**serial**) section with H&E and uses the other for fluorescence[@fischer2008]. Remember that a serial section is a different slice: it holds partly different cells. Whether H&E can be done on the very same section as a molecular assay depends on the assay, so check its protocol. {{tag:general}}

## The pathologist's view

A [[pathologist]] is a doctor who diagnoses disease by examining tissue and cells. A beginner sees pink and purple shapes. A trained eye reads them in layers, roughly from far to near. {{tag:general}}

1. **Whole slide.** Which organ is this? Where are the edges? Are there folds, tears, bubbles or empty areas?
2. **Architecture.** Are glands, layers and ducts arranged as they should be? Has something invaded where it does not belong?
3. **Cells.** What mix of cells is present? Are there clusters of immune cells, which often appear as many small dark nuclei?
4. **Nuclei.** Do size, shape and chromatin vary more than normal? Are many cells dividing?
5. **Damage.** Is there [[necrosis]] (uncontrolled cell death), bleeding or scarring?

For a spatial omics project this view is worth having early. A pathologist can mark tumour, normal tissue and necrotic areas before the experiment, so that the expensive measurement lands on the right region, and can later judge whether a computed "cluster" matches a real structure. {{tag:general}} Annotations are expert judgements: two pathologists may not draw the same line. {{tag:general}}

## Cell types and cell states

A [[cell type]] is a class of cells that share a lasting identity: structure, function, developmental origin and a characteristic pattern of active genes. A liver cell and a neuron are different types. A [[cell state]] is a condition a cell is in that can change, such as dividing, stressed, activated or resting. {{tag:general}}

The line between them is not sharp. One review describes cell types as the basic functional units of an organism, with properties at many levels that make them hard to define and classify, and argues for grounding classification in evolution and development[@zeng2022]. Single-cell measurements allow states and the transitions between them to be described in detail, often pictured as cells moving over a "landscape" of possibilities[@trapnell2015]. The Human Cell Atlas project set out to define all human cell types by their molecular profiles and to connect these with classical descriptions such as location and shape[@regev2017].

In practice, a "cell type" label in a dataset is usually the result of an analysis: cells are grouped by similarity of their measured molecules, and a person or a program names the groups using [[marker gene|marker genes]], genes known to be characteristic of a type. {{tag:general}} Three cautions follow:

- The number of groups depends on settings the analyst chose.
- A label is only as good as the reference and the markers behind it.
- A strong state signal, such as a stress response caused by slow handling, can be mistaken for a separate type. {{tag:general}}

[Chapter 33](33-clustering-typing.html) returns to this.

## Why the neighbourhood matters

Grinding up a tissue and measuring it gives an average. Separating it into single cells keeps the cells apart but throws away where they were. {{tag:general}} Yet position changes what a cell does. Cells receive signals by touching one another, by molecules that diffuse a short way, and by contact with the matrix; they also differ in their access to oxygen and nutrients depending on the distance to a blood vessel. {{tag:general}}

A cell's [[neighbourhood]] is the set of cells and matrix around it. A recurring local mix of cell types is often called a [[niche]]. Published analyses define these in different ways, so always check the definition. Review authors have grouped the computational questions of spatial analysis by length scale, from features inside a cell to comparisons between whole samples[@palla2022].

Two studies show why this is more than description:

- In 41 patients with triple-negative breast cancer, imaging of 36 proteins found tumours where immune and cancer cells were mixed and others where they sat in separate compartments; ordered immune structures at the border were associated with compartmentalisation and linked to survival[@keren2018].
- In colorectal cancer, imaging of 56 proteins in tissue cores from 35 advanced-stage patients identified nine recurring "cellular neighbourhoods". How some of these were arranged and coupled was associated with outcomes[@schurch2020].

Both report associations in specific patient groups. Neither shows that moving cells around would change what happens to a patient.

<details class="deeper"><summary>Go deeper: why sections mislead counting</summary>

Suppose a tissue holds large and small cells in equal numbers per volume. A thin knife is more likely to pass through a large cell than a small one, because the large cell spans more depth. Counting profiles in one section therefore over-represents large cells. {{tag:general}}

A worked case {{tag:teach}}: large cells are 20 µm across, small cells 8 µm, sections 5 µm. Counting any overlap as a profile, the chance that a given cell appears in a section is proportional to its diameter plus the section thickness, so 25 to 13. A true 1 : 1 mixture would look like about 1.9 : 1. Real profiles that barely touch the section may be too faint to detect, which changes the figure.

The field that corrects for this is called stereology. Most spatial omics analyses report counts per section without such a correction, so compare like with like. {{tag:general}}
</details>

## Common confusions

- **A section is not the tissue.** It is one thin plane through it.
- **A nucleus is not a cell.** Methods that start from nuclei have to estimate where each cell ends.
- **Pink and purple are not molecular identities.** H&E shows structure.
- **A cluster is not automatically a cell type.** It is a group produced by an analysis.
- **Neighbouring is not the same as interacting.** Closeness makes signalling possible but does not demonstrate it.

## Check yourself

<details class="answer"><summary>1. Why might a cell in a 5 µm section show no nucleus?</summary>

The knife may have cut a part of the cell that lies above or below its nucleus.
</details>

<details class="answer"><summary>2. In an H&E image, what is mostly blue-purple and what is mostly pink?</summary>

Nuclei and other nucleic-acid-rich material take up haematoxylin and look blue-purple. Cytoplasm and extracellular matrix take up eosin and look pink to varying degrees.
</details>

<details class="answer"><summary>3. Which basic tissue type lines the gut, and which lies just under it?</summary>

Epithelium lines it. Connective tissue, with vessels and immune cells, lies underneath.
</details>

<details class="answer"><summary>4. A study finds a group of immune cells expressing stress genes. Is this a new cell type?</summary>

Not necessarily. It may be a state, possibly caused by handling. You would want to see it in independent samples and with different processing before calling it a type.
</details>

<details class="answer"><summary>5. You have FFPE blocks stored for years and a lab that prefers fresh frozen tissue. What is the trade-off?</summary>

The archive offers many samples with known outcomes and good shape, but molecules may be cross-linked and degraded. Fresh frozen usually preserves RNA better but must be collected and stored cold.
</details>

## What is not covered or not verified here

- Cell sizes, section thicknesses, the description of tissue types and of the pathologist's reading order are standard background and were not checked against a source.
- Sources were checked at abstract level only; the reference list says so for each.
- Special stains, immunohistochemistry protocols, plant, bacterial and fungal tissue, and organoids are not covered.
- The H&E descriptions come from one protocol article; staining varies between laboratories and scanners.

## References

{{references}}
