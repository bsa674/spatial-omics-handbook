# Region-of-interest methods

<p class="lede">Not every question needs a map of everything. Often you already know which structures matter and want a good molecular profile of each. Region-of-interest methods let you choose a place first, by looking at it, and measure it second.</p>

<p class="meta">Chapter 20. Reading time about 10 minutes. Helpful first: <a href="03-cells-tissues.html">cells, tissues and histology</a>.</p>

## What you will be able to do

- Explain how laser capture microdissection, GeoMx DSP, Tomo-seq and light-based tagging select material.
- Say what each one reports and what spatial information it loses.
- Read a limit-of-detection statement without over-trusting it.
- Plan how many regions and how many subjects a study needs to separate.
- Decide when a region-level method beats a map.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or illustrative numbers.

## The idea

A [[region of interest]] (ROI) is an area you pick on an image: a tumour nest, a kidney glomerulus, one layer of cortex. Everything inside it is measured together. You give up knowing where within the region a molecule was, and you give up everything outside. In return, material from many cells is pooled, and your measurement effort goes exactly where the question is. {{tag:general}}

Compare this with the capture arrays of [chapters 18](18-spot-arrays.html) and [19](19-high-resolution.html), which sample a whole area on a fixed grid that knows nothing about anatomy.

{{include:20-roi-methods-routes}}

## Laser capture microdissection

[[Laser capture microdissection]] (LCM) is the oldest of these and still widely used. {{tag:general}} The original 1996 version laid a thin plastic film over a tissue section on a slide. A pulse from an infrared (carbon dioxide) laser activated the film above the chosen cells, which stuck to it and could be lifted away[@emmertbuck1996]. Other instruments instead use an ultraviolet laser to cut around the target and then collect the freed piece {{tag:general}}.

What you get is a physical sample. Any downstream assay that works with tiny inputs can be used on it. {{tag:general}}

- **RNA.** LCM-seq places fixed captured cells directly into lysis buffer, skipping RNA extraction, and then sequences full-length messenger RNA. The authors showed it on mouse and human post-mortem neurons, down to single captured cells[@nichterwitz2016]. Geo-seq is a published protocol combining LCM with single-cell RNA sequencing methods to profile small numbers of cells; sample to sequence takes about five days[@chen2017geoseq].
- **Protein.** [[Deep Visual Proteomics]] uses image analysis based on artificial intelligence to choose cells or nuclei, cuts them out automatically with a laser, and analyses them by very sensitive mass spectrometry. In archived melanoma tissue it traced protein changes from normal melanocytes to invasive cancer[@mund2022]. [Chapter 25](25-ms-proteomics.html) goes further.

The costs: cutting is slow compared with array capture, tiny samples lose material at every transfer, the heat or light and the time on the microscope stage can damage molecules, and cells above or below the target in the section come along. {{tag:general}}

## GeoMx Digital Spatial Profiler

[[Digital Spatial Profiling]] (DSP) does not cut anything out. Antibodies or RNA [[probe|probes]] are each joined to a DNA tag through a [[photocleavable linker]], a bond that light breaks. The slide is stained with a few fluorescent markers so you can see the tissue. You draw regions, the instrument shines ultraviolet light on one of them, the tags released there are collected and counted[@zimmerman2022], and then it moves to the next. The method works on [[FFPE]] sections[@merritt2020].

The first paper, from the company that developed it, described regions from 1 to about 5,000 cells and profiled up to 44 proteins and 96 genes using a barcode counter, or 1,412 genes using sequencing. RNA detection was feasible down to about 600 individual transcripts in a region[@merritt2020].

A region can be split by marker. For instance, light can be directed only at pixels stained as epithelium, then only at the rest, giving two profiles from the same area. Each lit area is often called an [[area of illumination]]. {{tag:general}} The split is only as clean as the stain and the optics: cells are three-dimensional and interleaved, so some signal crosses over. {{tag:general}}

### Whole transcriptome panels, and reading "detected"

A later paper, also with company authors, extended DSP to probe sets covering most protein-coding genes: 18,815 probes for human, with 139 [[negative control probe|negative control probes]] that target sequences absent from the samples[@zimmerman2022].

A gene was called detected when its count rose above a threshold set from those negative probes (two standard deviations above their geometric mean). In tests on cell line pellets, compared with bulk RNA sequencing of the same lines, sensitivity for expressed genes with the human panel depended strongly on region size[@zimmerman2022]:

| Region diameter | Sensitivity, human panel |
| --- | --- |
| 50 µm | 50% |
| 200 µm | 68% |
| 400 µm | 81% |

The authors reported specificity above 95% at this threshold, and noted that very lowly expressed genes were not well quantified in very small regions[@zimmerman2022]. These are cell pellets, not your tissue. For small regions, an undetected gene is weak evidence of absence.

Why size matters follows from area. A 200 µm circle covers about 31,000 µm². If each cell occupies about 100 µm² of section {{tag:teach}}, that is around 300 cells; a 50 µm circle holds about 20.

## Tomo-seq: position by slicing

[[Tomo-seq]], or RNA tomography, gets position from the order of slices. A sample is cut into thin frozen sections along one axis, each whole section is sequenced with a low-input method, and the profiles are laid out in order. Combining series cut along different axes, from different individuals of the same stage, lets software reconstruct a 3D pattern {{tag:general}}. The method, with mathematical reconstruction, was used to build 3D atlases of zebrafish embryos at three developmental stages[@junker2014].

It needs no special array or instrument beyond a [[cryostat]] and sequencing. {{tag:general}} One series gives a one-dimensional profile: it cannot tell left from right within a slice. The 3D reconstruction is a computed estimate that assumes individuals are alike and can be oriented consistently, which suits embryos far better than tumours. {{tag:general}}

## Tagging with light

A family of methods uses light to mark chosen cells so that they can be recognised later.

| Method | What light does | Sample | Shown in |
| --- | --- | --- | --- |
| TIVA[@lovatt2014] | Activates a tag that then captures mRNA | Live tissue | Single neurons in culture and in mouse and human tissue |
| NICHE-seq[@medaglia2017] | Switches on a fluorescent reporter | Live tissue from reporter mice | Immune niches in spleen, lymph follicles and tumour |
| ZipSeq[@hu2020] | Uncages DNA so barcodes can be added to cell surfaces | Live cells and tissue sections | Wound healing, lymph node, tumour |
| Light-Seq[@kishi2022] | Crosslinks DNA barcodes onto cDNA in place | Fixed cells and tissue | Mouse retina |

**NICHE-seq** lights up a niche under a two-photon microscope, then profiles the glowing cells by single-cell RNA sequencing[@medaglia2017]. The tissue is dissociated and the marked cells are sorted {{tag:general}}, so you learn which cells were in the niche but not their arrangement inside it.

**ZipSeq** prints barcodes onto living cells in successive patterns of light, so several regions can be marked in turn and then separated computationally after single-cell sequencing. In a tumour it showed a differentiation trajectory of myeloid and T cells from the periphery inward[@hu2020].

**Light-Seq** barcodes chosen cells in fixed tissue and leaves the sample intact. The authors found markers for a very rare retinal neuron type from only four to eight cells per section[@kishi2022].

The live-tissue methods need cells that stay alive during imaging, and NICHE-seq needs genetically engineered animals, so they do not apply to archived human samples. {{tag:general}} Selection followed by dissociation also loses fragile cells. {{tag:general}}

## Comparing the options

| Method | Material | Spatial unit | Genes chosen in advance? | Tissue left for reuse? {{tag:general}} |
| --- | --- | --- | --- | --- |
| LCM[@emmertbuck1996] | Cut pieces | Drawn shape | Depends on the assay | Partly |
| GeoMx DSP[@merritt2020] | Released tags | Lit area | Yes, by probe or antibody panel | Largely |
| Tomo-seq[@junker2014] | Whole slices | Slice | No {{tag:general}} | No |
| Light tagging (table above) | Marked cells | Lit pattern | No {{tag:general}} | Varies |

## When a region is the right choice

Choose a region-level method when {{tag:general}}:

- the structure is known and visible, such as glomeruli, tumour margin or germinal centres;
- you want to compare that structure across many patients;
- samples are archived and many, and mapping every square millimetre would cost too much;
- the readout needs more material than a single cell gives, as proteomics often does.

Choose a map when you do not know which places matter, when the arrangement of individual cells is the question, or when structures cannot be recognised with the stains you have. {{tag:general}}

### Design: count subjects, not regions

Suppose you compare responders with non-responders, with 8 patients per group, 4 regions per patient and 2 segments per region {{tag:teach}}. That makes 128 profiles but only 16 independent subjects. Regions from one patient resemble each other, so treating all 128 as independent makes differences look far more certain than they are. Use a [[mixed model]] with patient as a grouping term, or add the counts up per patient and segment ([[pseudobulk]]) first. {{tag:general}}

Also decide the rules for placing regions before looking at the results, ideally by someone who does not know the patient group. Hand-picked regions can encode the conclusion you hoped for. {{tag:general}}

<details class="deeper"><summary>Go deeper: mixtures inside a region</summary>

A region of 300 cells is a small bulk sample. If group A's regions contain more immune cells than group B's, immune genes will differ even if no cell changed its behaviour {{tag:teach}}. Splitting by marker reduces this, deconvolution against a single-cell reference can estimate what remains, and counting nuclei per region tells you how much material each profile came from. Also check each region's background: counts from negative control probes that rise in some slides but not others can create apparent differences, especially for weakly expressed genes. {{tag:general}}
</details>

## Common confusions

- **"GeoMx gives single-cell data."** It gives one profile per lit area. A very small area can be one cell, but sensitivity falls as areas shrink.
- **"A marker-based segment is a pure cell type."** It is enriched for it.
- **"Not detected means not expressed."** It means not above the background threshold.
- **"Region methods are obsolete now that maps are fine-grained."** They answer a different question and remain practical for large cohorts. {{tag:general}}

## Check yourself

<details class="answer"><summary>1. What does DSP remove from the slide, and what stays?</summary>

The released DNA tags are removed and counted; the tissue stays on the slide.
</details>

<details class="answer"><summary>2. Why can one Tomo-seq series not give a 2D map?</summary>

Each whole slice is pooled, so only the position along the cutting axis is known.
</details>

<details class="answer"><summary>3. You need protein profiles of a few hundred morphologically odd nuclei in archived tissue. Which route fits?</summary>

Image-guided laser microdissection with mass spectrometry, as in Deep Visual Proteomics.
</details>

<details class="answer"><summary>4. A study reports 128 regions from 16 patients. What is the sample size for comparing patient groups?</summary>

16. The regions help estimate each patient's value but are not independent subjects.
</details>

## What is not covered or not verified here

- Apart from the DSP whole-transcriptome paper, whose relevant passages were read, sources were checked at abstract level.
- Current GeoMx products, panel sizes, ownership and vendor specifications were not checked.
- Independent benchmarks comparing DSP with other methods are not reviewed here.
- Descriptions of ultraviolet laser cutting and of segment splitting by marker are background knowledge.

## References

{{references}}
