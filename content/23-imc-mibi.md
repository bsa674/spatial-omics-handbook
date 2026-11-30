# IMC and MIBI

<p class="lede">Fluorescent dyes overlap in colour, which limits how many proteins one picture can show. Imaging mass cytometry (IMC) and multiplexed ion beam imaging (MIBI) swap the dyes for metal atoms and tell them apart by weight, so that dozens of antibodies can be read from a single staining.</p>

<p class="meta">Chapter 23. Reading time about 11 minutes. Helpful first: antibodies in [chapter 22](22-cyclic-if.html).</p>

## What you will be able to do

- Explain what a metal tag is and why metals separate better than dyes.
- Describe how a laser (IMC) or an ion beam (MIBI) turns a tissue section into an image.
- Say how time-of-flight analysis sorts ions by mass.
- Estimate how long an area takes to scan.
- Name the sources of false signal and the main limits.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## Metal tags instead of dyes

An atom's mass depends on how many protons and neutrons it holds. Forms of one element that differ in neutrons are called **isotopes**. A mass spectrometer measures the mass of charged particles, called **ions**, more exactly their mass divided by their charge, written `m/z`. {{tag:general}}

A [[metal-isotope tag|metal tag]] is a chemical carrier loaded with one chosen isotope and fixed to an antibody. Each antibody in a panel gets a different isotope. The metals used are mostly **lanthanides**, a family of elements that are rare in biological tissue, so there is little natural background at their masses. {{tag:general}}

The idea comes from mass cytometry, which measures cells one at a time in suspension. The instrument described in 2009 uses a very hot plasma (an ionised gas) to break each cell into atoms and ions, then weighs them, and its authors judged the mass range sufficient for up to 60 distinct elemental tags[@bandura2009].

Compare the two read-outs:

| | Fluorescent dye | Metal isotope |
| --- | --- | --- |
| Identified by | Colour | Mass |
| Overlap between labels | Broad spectra, large | Neighbouring masses, small but not zero |
| Background from tissue itself | Autofluorescence | Very low for rare metals {{tag:general}} |
| Signal fades with light | Yes {{tag:general}} | No {{tag:general}} |
| Signal amplification | Many options | Limited {{tag:general}} |

## Turning a section into an image

A mass spectrometer cannot look at a whole slide at once. It samples one tiny spot, measures what came off it, and moves to the next. Each spot becomes one pixel, with a count for every tag. Reading the metals therefore builds many images at once, perfectly aligned with one another because they come from the same material. {{tag:general}}

{{include:23-imc-mibi-routes}}

{{include:23-imc-mibi-scene}}

### IMC: laser ablation

In **imaging mass cytometry**, a section is stained with all the metal-tagged antibodies and dried. A pulsed laser then vaporises it spot by spot, which is called [[laser ablation]]. A stream of gas carries each small cloud of material into the plasma of a mass cytometer, where it is atomised, ionised and weighed. The spot size, about one micrometre, sets the resolution. {{tag:general}}

The first report coupled antibody staining to high-resolution laser ablation and mass cytometry, imaged 32 proteins and protein modifications at subcellular resolution in human breast cancer samples, and predicted that more than 100 markers would be possible if more isotopes became available[@giesen2014]. That figure was a forecast, not a measurement.

Because the laser destroys the spot it samples, a region can normally be read only once. {{tag:general}}

### MIBI: ion beam

**Multiplexed ion beam imaging** replaces the laser with a focused beam of charged particles, the **primary ion beam**. Where it strikes, it knocks atoms and fragments off the very surface. Those that leave with a charge are **secondary ions**, and the technique of measuring them is [[secondary ion mass spectrometry]] (SIMS). The section sits in a vacuum. {{tag:general}}

The first MIBI paper described a capacity of up to 100 targets over a five-log dynamic range (a 100,000-fold span between weak and strong signals), and showed ten labels on FFPE breast tumour sections[@angelo2014]. A later instrument, **MIBI-TOF**, used brighter ion sources with time-of-flight analysis. Its developers report 36 labelled antibodies imaged together, fields of view up to 800 µm by 800 µm and resolutions down to 260 nm[@keren2019]. The finer settings cost scan time, as the same paper notes[@keren2019].

The beam removes only a thin layer, so a field can be scanned again, either to collect more counts or at a finer spot size. {{tag:general}}

### Time of flight

[[Time-of-flight]] (TOF) analysis is a way of weighing ions by racing them. A pulse of electric field gives ions the same kick. They then drift down a tube of fixed length. Lighter ions of the same charge move faster and arrive first. The arrival time therefore gives `m/z`, and a detector counts how many arrive at each time. {{tag:general}}

<details class="deeper"><summary>Go deeper: why arrival time scales with the square root of mass</summary>

An ion of charge `q` accelerated through voltage `V` gains energy `qV`. That energy becomes motion, `qV = ½ m v²`, so `v = √(2qV / m)`. For a tube of length `L` the flight time is `t = L × √(m / (2qV))`. {{tag:general}}

So time grows with the square root of mass over charge. Compare two singly charged ions of mass 150 and 151: the ratio of flight times is `√(151/150) = 1.0033`, a difference of 0.33%. {{tag:teach}} Separating neighbouring isotopes means timing arrivals more finely than that. Real instruments add reflectors and other corrections for ions that start with slightly different energies.

</details>

## How long does an area take?

Point-by-point reading means time grows with area. Suppose pixels are 1 µm and the instrument reads 200 pixels per second. A region of 1 mm by 1 mm holds `1,000 × 1,000 = 1,000,000` pixels, which takes `1,000,000 / 200 = 5,000` seconds, about 83 minutes. A whole section of 15 mm by 10 mm is 150 times larger, about 208 hours or nearly nine days. {{tag:teach}} Real rates differ between instruments, but the proportionality holds, and so studies usually image selected regions or [[tissue microarray|tissue microarrays]]. {{tag:general}}

Choosing regions is therefore part of the experiment. Regions picked by eye can favour what looked interesting. Decide the rule before imaging, record it, and treat patients, not regions or cells, as the replicates (see [chapter 12](12-study-design.html)). {{tag:general}}

## What has been done with them

Two breast cancer studies show the kind of question that suits these methods: a moderate number of proteins, many patients.

- A study used IMC to measure 35 biomarkers in tumour tissue from 352 patients with breast cancer, 281 of them with long-term survival data, giving 720 images. It related cell types and their arrangement to subgroups with different outcomes[@jackson2020].
- A study used MIBI-TOF to measure 36 proteins in 41 patients with triple-negative breast cancer. It described tumours where immune and tumour cells were mixed and others where they sat in separate compartments, and linked ordered immune structures at the tumour border to survival[@keren2018].

These are associations in particular patient groups. They do not show that the arrangement causes the outcome.

## From counts to cells

The raw result is a stack of count images, one per mass. A typical path is these steps. {{tag:general}}

1. Remove hot pixels and background.
2. Correct spill-over between channels.
3. Segment cells, using a DNA label and often membrane markers.
4. Summarise each marker per cell.
5. Group cells into types and test which types are neighbours.

A published protocol describes such an end-to-end workflow for multiplexed images, using the napari-imc viewer for raw IMC data, the steinbock toolkit for preprocessing, segmentation and feature extraction, and R packages including imcRtools for spatial analysis[@windhager2023].

Counts differ from fluorescence intensities in one useful way: at low signal they are small whole numbers, so a single pixel is noisy. Averaging over a cell helps. {{tag:general}} If a cell covers 80 pixels and a marker gives on average 0.5 counts per pixel, the cell total is about 40. Under simple counting noise the uncertainty is about `√40 ≈ 6`, or 16%. {{tag:teach}}

## Where false signal comes from

Metal channels are much cleaner than colour channels, but not perfectly clean. A study of mass cytometry spill-over names three sources[@chevrier2018]:

- **Abundance sensitivity**: a very strong peak leaks into the neighbouring mass.
- **Isotopic impurity**: a tag labelled as one isotope contains a little of another.
- **Oxidation**: a metal ion picks up an oxygen atom and appears 16 mass units higher.

In that study's measurements, total spill-over from a single channel ranged from none to over 8%, depending on the isotope, and oxide formation was systematically lower in IMC than in suspension mass cytometry[@chevrier2018]. The authors provide a bead-based method to measure and correct spill-over[@chevrier2018]. These percentages belong to their reagents and instrument.

MIBI has its own version. Secondary ions include molecular fragments, hydrides and oxides that can land on a tag's mass. The MIBI-TOF developers added an energy filter to reduce them, and in their tests the yield of such elemental adducts rarely exceeded 10% of the parent signal[@keren2019].

Practical consequence: put a dim marker on a mass that receives little spill-over, and do not place it 1 or 16 units above a very abundant one. {{tag:general}}

## How reproducible?

One validation study stained and imaged a dozen serial sections of a tissue microarray with 21 samples over 12 days by MIBI-TOF, and compared them with single-marker immunohistochemistry. Across 16 targets, it reports pixel-level concordance of staining intensity with `R² = 0.94 ± 0.04`, and `0.85 ± 0.08` against single-marker immunohistochemistry on adjacent sections[@liu2022]. (`R²` near 1 means two measurements rise and fall together closely.) The authors stress that this was with well-vetted reagents and automated analysis[@liu2022], and it comes from the group that develops the method.

## Strengths and limits

| Strength | Limit |
| --- | --- |
| Dozens of proteins from one staining and one read | Panel chosen in advance; only antibodies you have |
| Little channel overlap, very little tissue background {{tag:general}} | Spill-over and adducts still need checking |
| No cycle-to-cycle registration | Slow for large areas {{tag:general}} |
| Works on archival FFPE tissue[@angelo2014][@keren2019] | Little signal amplification, so rare proteins are hard {{tag:general}} |
| Stained slides can be stored before reading {{tag:general}} | Specialised, costly instruments {{tag:general}} |

Compared with [cyclic immunofluorescence](22-cyclic-if.html), the trade is roughly this. Cyclic methods can use ordinary microscopes and cover large areas faster, at the price of repeated chemistry and registration. Metal methods avoid cycles but read slowly and need a dedicated machine. {{tag:general}} No head-to-head comparison is cited here, so neither is called better.

Both depend entirely on the antibodies. Attaching a metal carrier can change how an antibody behaves, so validation must be done on the tagged version (see the pillars in [chapter 22](22-cyclic-if.html)). {{tag:general}}

Metal tags are also different from [mass spectrometry imaging](24-mass-spec-imaging.html) without labels, where the instrument detects the tissue's own molecules.

## Common confusions

- **"These methods measure proteins by mass spectrometry."** They weigh the metal tag, not the protein. Identity comes from the antibody.
- **"No spectral overlap means no cross-talk."** Impurity, neighbouring-mass leakage and oxides remain.
- **"IMC and mass cytometry are the same."** Mass cytometry measures suspended cells and loses their positions; IMC samples a section point by point.
- **"One hundred targets are routine."** The figure of 100 was a stated capacity or forecast. The studies cited above used about 10 to 40.
- **"A thousand cells is a thousand samples."** Cells from one patient are not independent replicates.

## Check yourself

<details class="answer"><summary>Why do metal tags allow more labels than dyes?</summary>

A mass spectrometer separates neighbouring isotopes far more cleanly than optical filters separate broad dye spectra.

</details>

<details class="answer"><summary>What is the key physical difference between IMC and MIBI?</summary>

IMC vaporises material with a laser and ionises it in a plasma. MIBI strikes the surface with an ion beam and collects the secondary ions.

</details>

<details class="answer"><summary>At 1 µm pixels and 200 pixels per second, how long does 0.5 mm by 0.5 mm take?</summary>

250,000 pixels, so 1,250 seconds, about 21 minutes. These are teaching numbers.

</details>

<details class="answer"><summary>Channel at mass 159 shows signal in the same cells as a very bright marker at mass 143. What would you suspect?</summary>

Oxidation: 143 plus 16 is 159. Check with single-stain controls or a spill-over matrix.

</details>

<details class="answer"><summary>Why can a heavier ion be told apart in a time-of-flight tube?</summary>

With the same energy it moves more slowly, so it arrives later.

</details>

## What is not covered or not verified here

- The mechanics of laser ablation, ion sputtering, tag chemistry and typical throughput are background knowledge not checked against a source.
- Current commercial instruments, their names, speeds and prices are not covered.
- No 3D protein viewer has been built; [chapter 22](22-cyclic-if.html) has a flat 2D map of real antibody imaging data.
- Several sources were checked by abstract only, as marked.
- Use of metal-tagged nucleic acid probes to detect RNA, and three-dimensional reconstruction, are not covered.

## References

{{references}}
