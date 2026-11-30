# Registration and decoding

<p class="lede">An imaging experiment ends with thousands of pictures, not a list of genes. To get the list, software has to line the pictures up, find the bright spots and read which gene each spot's pattern stands for. Each step can quietly lose or invent molecules.</p>

<p class="meta">Chapter 30. Reading time about 15 minutes. Helpful first: [microscopy](05-microscopy.html), [MERFISH and error-correcting codes](14-merfish.html) and [in situ sequencing](15-in-situ-sequencing.html).</p>

## What you will be able to do

- List the steps from raw images to a table of molecules.
- Explain why images must be registered and tiles stitched, and how to check both.
- Describe how spots are found and located more finely than one pixel.
- Compare spot-first and pixel-first decoding.
- Judge a decoding result with unused barcodes, quality scores and controls.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:preprint}} marks work not peer reviewed. {{tag:teach}} marks invented numbers.

## From pictures to a list

Methods in [part III](13-smfish.html) image the same tissue many times. In each round and colour, a given RNA molecule is bright or dark, and the pattern across rounds is its [[barcode]]. Recovering the pattern needs the same molecule to be found in every picture. The output is a table with one row per molecule: position, gene and some measure of confidence. {{tag:general}}

{{include:30-decoding-pipeline}}

Commercial instruments usually run these steps themselves and hand over the molecule table. The same questions still apply to what they did. {{tag:general}}

## Cleaning the images

Before anything is compared, images are often corrected {{tag:general}}:

- **Uneven illumination.** The middle of a field is usually brighter than its corners.
- **Background.** Tissue glows by itself, and unbound probe adds a haze. A [[top-hat filter]] removes anything wider than a chosen size, leaving small spots.
- **Blur.** Deconvolution uses a model of the microscope's [[point spread function]] to sharpen the image.
- **Brightness between channels.** Dyes differ, so channels are put on a common scale before they are compared.

## Registration and stitching

[[image registration|Registration]] is finding the transformation that lays one image over another. It is needed twice. {{tag:general}}

- **Between rounds.** The slide or stage moves a little each time liquids are exchanged.
- **Between tiles.** A large section is imaged as overlapping [[tile|tiles]], which are then [[stitching|stitched]]. Stage coordinates alone are not accurate to the pixel[@preibisch2009].

Colour channels can also be displaced from one another by [[chromatic aberration]], measured with beads that show in all channels. {{tag:general}}

### Finding a shift

If two images differ only by a shift, [[phase correlation]] or cross-correlation finds it: every possible shift is scored at once using Fourier transforms, and the highest peak wins. A widely used stitching method computes such shifts between overlapping tiles and then solves for all tile positions together, so that errors do not accumulate from one tile to the next[@preibisch2009]. Shifts can be estimated to a fraction of a pixel[@guizar2008].

**ASHLAR**, built for cyclic immunofluorescence, shows how much care a "simple shift" takes[@muhlich2022]:

- It sharpens edges with a filter before correlating, because smooth structure gives misleading peaks.
- It tests whether each pairwise alignment is better than chance, using non-adjacent tiles as the comparison, and falls back on stage positions where an overlap holds no useful signal.
- It handles translation only. Its authors judged that adequate for stitching on the microscopes they tested; it cannot correct rotation or stretching.

Tissue that swells, shrinks or tears between rounds needs [[affine transformation|affine]] or non-rigid registration. {{tag:general}} BigStitcher aligns very large three-dimensional tiled data and reports alignment quality from place to place[@horl2019].

### Fiducials and checks

Small bright [[fiducial|beads]] stuck to the surface, or a stain imaged in every round such as DNA, give registration something stable to hold. {{tag:general}} Check the result: overlay rounds in two colours, and report the leftover offset in pixels across the whole sample, not just one corner. A mismatch of a few pixels can be larger than a spot. {{tag:general}}

## Finding spots

A single molecule or [[amplicon]] smaller than the microscope can resolve appears as a small blurred dot. A common recipe is to filter with a [[Laplacian of Gaussian]] or a difference of Gaussians, which responds to blobs of a chosen size, then keep local peaks above a threshold. {{tag:general}} FISH-quant is an established tool for counting transcripts this way and by fitting[@mueller2013].

**Finer than a pixel.** The centre of a blur can be estimated far more precisely than its width. A classic analysis found that precision about ten times better than the microscope's resolution is possible, improving as more photons are collected, and suggested that pixels about the size of the blur's standard deviation are usually best[@thompson2002]. Precision of position is not resolution: two overlapping dots are still hard to separate. {{tag:general}}

**RS-FISH** locates each centre from the directions of the intensity gradients around it[@bahry2022]. On simulated images it detected spots about as well as the best tools it was compared with, and ran several times faster on real worm images; its authors note that very dense spots remain difficult for every method[@bahry2022].

**Learned detectors.** deepBlink[@eichenberger2021], Spotiflow[@dominguez2025] and the Polaris pipeline[@laubscher2024] use neural networks, aiming to replace hand-tuned thresholds. Their authors report gains on their own benchmarks. A learned detector can still fail on images unlike those it was trained on. {{tag:general}}

How much the choice matters depends on image quality. In a 2010 comparison of nine detectors, not including today's neural networks, machine-learning methods did best at very low signal-to-noise, and differences became negligible when the signal was strong[@smal2010].

## Decoding

Decoding turns the brightness of a location, across rounds and channels, into a gene. {{tag:general}}

{{include:30-decoding-approaches}}

**Spot first.** Detect spots, link each across rounds, then read the pattern. The first MERFISH paper worked this way[@chen2015].

**Pixel first.** Treat every pixel as a vector of brightness values, compare it with every barcode, and merge neighbouring pixels that agree. Later MERFISH work did this[@xia2019]. It does not depend on finding a spot first, but it is sensitive to misalignment, since one pixel must mean one place in every image. {{tag:general}}

Within either, there are rules of increasing sophistication:

| Rule | Idea | Note |
| --- | --- | --- |
| Brightest channel per round | Read a word, look it up | Simple; used in the example below {{tag:general}} |
| Nearest barcode | Choose the closest listed word, if close enough | Can correct errors only if the [[code book|code]] allows ([chapter 14](14-merfish.html)) {{tag:general}} |
| Probabilistic | Model the noise and give each call a probability | PoSTcode {{tag:preprint}}[@gataric2021], Polaris[@laubscher2024] |
| Demixing | Model the image as a sum of overlapping spots | BarDensr, aimed at crowded data[@chen2021bardensr] |

The PoSTcode preprint reports up to 50% more confidently decoded molecules with less mislabelling than the methods it compared[@gataric2021]. That is its authors' result, on in situ sequencing data.

**Quality scores.** One score used for in situ sequencing divides the brightest channel by the sum of all channels[@gyllborg2020]. A later pipeline from the same laboratory preferred to filter on the worst cycle, normally at 0.5[@lee2024iss].

**Tools.** starfish is a library of steps for building such pipelines[@axelrod2021], and PIPEFISH is a pipeline built on it for MERFISH, seqFISH and in situ sequencing[@cisar2023]. See [chapter 40](40-software-atlas.html) for more.

## Worked example: real images to gene names

{{example:iss}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-py python examples/09_register_detect_decode.py
conda run --no-capture-output -n spatial-py node build.mjs
```

Running the script replaces the results shown above with yours after the rebuild. The results as first published are saved in `examples/output_original/`. Some sentences in the results and elsewhere in the chapter quote the original numbers or settings and will not change by themselves.

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| disk radius `r` in `tophat` (70) | 5 | how background removal treats larger spots |
| filter width `1.5` (108) | 1.5 | which spot sizes are detected |
| `window` in `decode` (125) | 3 | reading one pixel or a neighbourhood |
| `THRESHOLD` (135) | 0.05 | more spots against more junk |
| quality `0.5` (148 and 172) | 0.5 | how strict to be before accepting a call |

- Edit `examples/09_register_detect_decode.py`.
- This script also writes `data/iss/decoded.csv`, which the segmentation example in chapter 31 reads.

## Judging the result

- **Unused barcodes.** Words or [[blank barcode|blanks]] that no probe should produce show how often junk passes. [Chapter 14](14-merfish.html) explains why the blank fraction is not the error rate.
- **Share decoded.** A very low share of spots matching any barcode points to a problem upstream, often registration. {{tag:general}}
- **Per round and channel.** One weak round or dim channel shows up as one position in the word going wrong more than the others. {{tag:general}}
- **Spatial pattern.** Plot quality and counts over the whole section; tile edges and out-of-focus regions stand out. {{tag:general}}
- **Outside evidence.** Compare with bulk or single-cell RNA data, or with [single-molecule FISH](13-smfish.html) for a few genes. {{tag:general}}
- **Look at the pictures.** Open some calls in the raw images, including rejected ones. {{tag:general}}

Report the software and version, thresholds, code book and how the error rate was estimated. {{tag:general}}

<details class="deeper"><summary>Go deeper: why phase correlation works, and tuning without fooling yourself</summary>

Shifting an image leaves the strength of every spatial frequency unchanged and alters only its phase, by an amount proportional to the shift. Multiplying one image's Fourier transform by the conjugate of the other's therefore isolates the phase difference, and transforming back gives a peak at the shift. Phase correlation also divides out the strengths, which sharpens the peak; plain cross-correlation keeps them. {{tag:general}} The worked example uses cross-correlation after background removal.

Images wrap around in this arithmetic, so a shift near half the image width is ambiguous. Search ranges should be limited to what the hardware could plausibly do. {{tag:general}}

Choosing thresholds to maximise decoded molecules also admits more junk. Choosing them to minimise unused words uses up the unused words as an independent test. One answer is to keep some blanks aside: tune on one set and report the error rate on the other. {{tag:general}}

</details>

## Common confusions

- **"Registered" means exact.** There is always leftover error; the question is how large compared with a spot.
- **A decoded spot is a correct spot.** With many of the possible words in use, junk often matches a gene.
- **More decoded molecules is better.** Only if the error rate does not rise with them.
- **A quality score is a probability.** The brightest-over-sum score is not the chance that a call is right.
- **Sub-pixel precision separates close molecules.** Locating one dot well is a different problem from splitting two.

## Check yourself

<details class="answer"><summary>One round is shifted by 20 pixels and not corrected. What happens to decoding?</summary>

Spots are read at the wrong place in that round, so most words are wrong or random and few match a gene. In the example above, skipping registration left 4 of 64 spots matching.

</details>

<details class="answer"><summary>A code uses 200 of 256 possible words. Why is that risky?</summary>

A random word matches a gene `200 / 256`, about 78%, of the time, so junk mostly passes and few unused words remain to reveal it.

</details>

<details class="answer"><summary>Why remove background before reading channel brightness?</summary>

A glow adds to every channel, so the brightest channel stands out less and quality scores fall.

</details>

<details class="answer"><summary>When might pixel-based decoding be preferred, and what does it demand?</summary>

When spots are hard to detect one by one, for example because they are dim or close together. It demands very good registration and comparable brightness across images.

</details>

<details class="answer"><summary>Why does a translation-only method fail on tissue that swelled between rounds?</summary>

Swelling moves different parts by different amounts. No single shift fits all of them, so an affine or non-rigid transformation is needed.

</details>

## What is not covered or not verified here

- Image correction, filtering, fiducial practice, the quality checklist and much of the explanation are standard knowledge not checked against a source.
- The papers on subpixel registration, BigStitcher, localisation precision, the 2010 detector comparison, deepBlink, Spotiflow, Polaris, BarDensr and MERFISH decoding in later work were checked by abstract only; FISH-quant by title and record only; the starfish paper by its record only.
- PoSTcode was read as a preprint abstract; no journal version was found by a PubMed search.
- No independent benchmark comparing current decoders on the same data was found or run here, so none is ranked.
- Deconvolution, three-dimensional detection, tile stitching and non-rigid registration were not demonstrated.
- The worked example is a very small crop with no known answer.

## References

{{references}}
