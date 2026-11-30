This runs on real images: a small crop, 140 by 200 pixels, of human breast cancer tissue from an [in situ sequencing](15-in-situ-sequencing.html) study[@ke2013], as distributed for testing the starfish package[@axelrod2021]. There are 4 rounds of 4 colours, one reference image showing all spots, and a list of 31 gene barcodes. The script is `examples/09_register_detect_decode.py`; it is written for teaching and does not reproduce the study's or the package's analysis.

**1. Register.** Each round is compared with the reference image, and the shift that best matches them is found from their cross-correlation.

| Round | Shift down (pixels) | Shift right (pixels) | Correlation with reference before | After |
| --- | --- | --- | --- | --- |
| 1 | -5.7 | +23.0 | 0.03 | 0.79 |
| 2 | -1.7 | +22.3 | 0.02 | 0.77 |
| 3 | +3.4 | +22.2 | 0.02 | 0.61 |
| 4 | +4.5 | +15.0 | -0.01 | 0.69 |

<figure><img src="assets/img/iss-registration.png" alt="Left: reference spots in magenta and round 1 spots in green are displaced from each other. Right: after shifting they overlap and appear white" loading="lazy"><figcaption>Reference spots in magenta, round 1 in green; white where they coincide. Computed from the images of Ke and colleagues.</figcaption></figure>

The offsets are far larger than a spot. After shifting, 18% of the crop is not covered by every round, and spots there are set aside (23 of them).

**2. Remove background and find spots.** A [[top-hat filter]] removes anything wider than a spot, such as the glow of the nuclei. Each image is then divided by its own bright end so the 16 are comparable. Spots are local peaks in a [[Laplacian of Gaussian]] filtered copy of the reference image: 64 spots.

**3. Decode.** For each spot, the brightest colour in each round gives a four-letter word. Here is one spot of middling quality:

| Round | Colour 1 | Colour 2 | Colour 3 | Colour 4 | Brightest | Brightest / sum |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 0.06 | 0.08 | 0.21 | 0.59 | 4 | 0.63 |
| 2 | 0.04 | 0.06 | 0.03 | 0.41 | 4 | 0.76 |
| 3 | 0.03 | 0.11 | 1.03 | 0.04 | 3 | 0.85 |
| 4 | 0.04 | 0.48 | 0.08 | 0.10 | 2 | 0.69 |

Its word is `4-4-3-2`, which the code book gives to **TP53**. Its quality, the worst of the last column, is 0.63.

**4. Count.** Of 64 spots, 57 give a word that belongs to a gene and 7 do not. There are 256 possible words and 31 are used.

<figure><img src="assets/img/iss-spots.png" alt="Left: the reference image with decoded spots marked by quality and by whether the word is a listed gene. Right: histogram of quality in which unused words are concentrated at low values" loading="lazy"><figcaption>Computed from the images of Ke and colleagues. The shaded strip is not covered by every round.</figcaption></figure>

| Quality cut-off | Spots kept | Of which a listed gene | Share |
| --- | --- | --- | --- |
| none | 64 | 57 | 89% |
| 0.4 | 56 | 51 | 91% |
| 0.5 | 40 | 40 | 100% |
| 0.6 | 23 | 23 | 100% |
| 0.7 | 12 | 12 | 100% |

Most frequent genes among spots kept at 0.5: ACTB 14, GAPDH 9, CTSL2 6, EPCAM 3, HER2 2, VEGF 1.

**5. Is this better than chance?** Decoding 2,000 random positions the same way gives a listed gene 18% of the time, and 8% of them pass the 0.5 cut-off. A word chosen blindly would be listed `31 / 256` = 12% of the time. Real spots do far better, so the decoding is reading something.

**6. What each step was worth.** Same 64 positions, one thing changed at a time:

| Version | Listed gene | Spots with quality 0.5 or more | Of those, listed |
| --- | --- | --- | --- |
| As described | 57 of 64 | 40 | 40 |
| No registration | 4 of 64 | 3 | 0 |
| No background removal | 48 of 64 | 0 | 0 |
| Read one pixel, not 3 x 3 | 57 of 64 | 47 | 47 |
| Read 5 x 5 | 53 of 64 | 31 | 30 |

Without registration almost nothing decodes. Without background removal most words still match a gene, but the glow raises every colour and no spot reaches 0.5. Reading a single pixel did better here than the 3 by 3 window, so a wider window is not automatically safer.

**7. The spot threshold is a choice too.**

| Peak threshold | Spots found | Listed gene | Listed with quality 0.5 or more |
| --- | --- | --- | --- |
| 0.02 | 80 | 62 | 42 |
| 0.05 | 64 | 57 | 40 |
| 0.1 | 52 | 48 | 35 |
| 0.2 | 28 | 27 | 21 |

**What this does not show.**

- There is no answer key. A listed word is not proof of a correct call.
- If junk spots landed evenly on all words, 7 unused words would imply about 1 junk spots hiding among the 57 gene calls. Real errors are not even, so treat this as a rough guide.
- No unused word among the spots kept at 0.5 does not mean an error rate of zero: the numbers are small.
- This code book is not error correcting. 22 pairs of barcodes differ in only one round, so one misread there turns one gene into another without any warning.
- It is one tiny crop with shifts only: no rotation, stretching or tile stitching was needed or tried.
