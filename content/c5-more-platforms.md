# More platforms and newcomers

<p class="lede">Several other companies sell or have announced spatial instruments. The evidence behind them ranges from peer-reviewed papers to a single product page, and this chapter says which is which.</p>

<p class="meta">Chapter C5. Reading time about 7 minutes. Helpful first: <a href="09-history.html">the family tree</a>.</p>

{{include:c5-more-platforms-ladder}}

## What you will be able to do

- Place each product in one of the families of methods.
- Judge how much is actually known about a new product.
- Tell shipping products from announced ones.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:vendor}} marks company statements, read on 25 November 2026. {{tag:general}} marks background not checked against a source here. Products change quickly: treat every specification as a snapshot.

## MERSCOPE (Vizgen): imaging

MERSCOPE is the commercial form of [MERFISH](14-merfish.html), which identifies RNAs by error-correcting barcodes read over many rounds[@chen2015]. Vizgen's pages state[@vizgenpage] {{tag:vendor}}: up to 1,000 RNA targets with "MERFISH 2.0"; up to 9 proteins by direct immunofluorescence; fresh frozen, fixed frozen, FFPE and cultured cells; and mapping of tissue up to 100 µm thick, offered through early access.

## Stereo-seq (STOmics): capture

Stereo-seq builds its capture array from DNA nanoballs in a regular pattern and was used to map mouse organ formation across whole embryo sections[@chen2022stereo]. The product page states[@stomicspage] {{tag:vendor}}: capture spots at 500 nm; chips of 0.5 × 0.5 cm or 1 × 1 cm, and up to 2 × 3 cm in a large-chip format; whole transcriptome with no gene list; fresh frozen workflow; sequencing on DNBSEQ instruments. A separate FFPE version has its own page, which was not read.

In the four-platform benchmark, Stereo-seq v1.3 on fresh frozen tissue had lower sensitivity and specificity than Visium HD on FFPE tissue from the same tumours[@ren2025]. Preservation differed too.

## StrataMap (Illumina): capture

Announced on 8 June 2026 as a sequencing-based system. The release states[@illumina2026] {{tag:vendor}}: a 7.5 cm² capture area that can hold serial sections; single-cell resolution; fresh frozen tissue, with an FFPE version in development and first customers targeted for 2027; any species; more than 2,000 samples a year; and sequencing in as few as 22 hours on NovaSeq or NextSeq. No independent evaluation was found.

## G4X (Singular Genomics): imaging and sequencing

The company page states[@g4xpage] {{tag:vendor}}: 500-gene RNA and 18-protein panels from the same FFPE section; 40 cm² imaging area and up to 128 samples per run. The same page carries the line "Product in Development", so treat it as not yet generally available.

## AVITI24 (Element Biosciences)

The product page states an imaging area of up to 20 cm². Its spatial profiling product, Panos, is marked "coming soon"[@aviti24page] {{tag:vendor}}.

## Pyxa (Stellaromics): 3D imaging

Launched in February 2026 through an early access programme, for hundreds of targets in intact tissue up to 100 µm thick[@stellaromics2026] {{tag:vendor}}.

## How much is known?

| Product | Strongest evidence found | Status stated |
| --- | --- | --- |
| MERSCOPE | Peer-reviewed method and benchmarks | Sold |
| Stereo-seq | Peer-reviewed method and benchmarks | Sold |
| StrataMap | Company release | Orders from June 2026 |
| G4X | Company page | In development |
| AVITI24 spatial (Panos) | Company page | Coming soon |
| Pyxa | Company release | Early access |

"Strongest evidence found" reflects the searches made for this handbook, which were not exhaustive.

## Reading a launch announcement

1. Is it shipping, in early access, or planned?
2. Which sample types work today?
3. Is "resolution" the spacing of features, or something measured in tissue?
4. Is the comparison against a named product, with data you can see?
5. Who produced the figures? {{tag:general}}

## Common confusions

- **A feature size is not an effective resolution.**
- **A large capture area does not say how many molecules are caught in it.**
- **No independent study found is not the same as a poor product.** It means you cannot yet judge.

## Check yourself

<details class="answer"><summary>1. A release says "single-cell resolution" with no feature size or independent data. What can you conclude?</summary>

Only that the company claims it. Ask for data from your tissue type.
</details>

<details class="answer"><summary>2. Which of these products would you not yet plan an FFPE study around, going by the pages read?</summary>

StrataMap, whose FFPE version is targeted for 2027, and the products still in development or marked coming soon.
</details>

## What is not covered or not verified here

- Takara Bio's spatial products (Seeker, Trekker) are not described, because its pages refused automated access.
- Pages were read on one date through an automated tool; the Illumina figures come from its summary of the release.
- Prices, and several other companies and protein-only platforms, are not covered. See chapters <a href="22-cyclic-if.html">22</a> and <a href="23-imc-mibi.html">23</a> for protein methods.

## References

{{references}}
