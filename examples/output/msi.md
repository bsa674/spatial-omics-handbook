This was run on a small public data set: part of a mouse kidney section, measured by MALDI imaging at 150 µm pixels over m/z 1220 to 1625, with one control spot of a known peptide, bombesin, placed beside the tissue[@moritz2018msi]. The section had been formalin fixed and digested with trypsin, so these are **peptides, not metabolites**. The steps are the same for metabolites. The script is `examples/06_msi_ion_images.py`.

**1. Load.** 1,581 pixels on a 31 × 51 grid, each a spectrum of 9,013 values. All pixels share one m/z axis.

**2. Find peaks.** The spectra are averaged and peaks picked: 79 stand out by at least 1% of the tallest.

<figure><img src="assets/img/msi-spectrum.png" alt="The average spectrum with its largest peaks labelled, and four ion images of the strongest peaks showing different patterns across the slide" loading="lazy"><figcaption>Average spectrum and four ion images, each shown as a share of the pixel's total signal. Computed from the Zenodo test data set (MIT licence).</figcaption></figure>

**3. Make an ion image.** Sum a narrow m/z window in every pixel and put each value back at its position.

```python
def window(centre, tol=0.25):
    return spectra[:, (mz >= centre - tol) & (mz <= centre + tol)].sum(axis=1)

image[y, x] = window(m) / spectra.sum(axis=1)   # divided by the pixel's total
```

**4. Group pixels.** Each pixel's 60 strongest peaks, divided by its total and square-root transformed, were grouped by k-means. With two groups, a round patch of 212 pixels at the lower left separates from everything else. From its shape and its signals we take it to be the control spot {{tag:general}}; the data file does not label it.

**5. Check against what should be there.** The record says reference peptides were mixed into the matrix, and that the section and spot were treated with trypsin. Trypsin cuts after arginine, and bombesin has one, so the spot should hold a shorter **fragment**, often carrying sodium or potassium instead of a proton. Expected masses are computed from standard values {{tag:general}}.

| Peptide | Expected m/z | Observed | Difference (ppm) | Mean signal in the round patch | Mean elsewhere |
| --- | --- | --- | --- | --- | --- |
| angiotensin I | 1296.685 | 1296.635 | -39 | 188 | 256 |
| substance P | 1347.735 | 1347.708 | -20 | 82 | 739 |
| [Glu]-fibrinopeptide B | 1570.677 | 1570.617 | -38 | 67 | 49 |
| intact bombesin | 1619.822 | 1619.754 | -42 | 9 | 57 |
| fragment, sodium form | 1246.613 | 1246.506 | -86 | 28 | 9 |
| fragment, potassium form | 1262.586 | 1262.497 | -71 | 46 | 9 |

<figure><img src="assets/img/msi-images.png" alt="Total signal, a reference peptide seen across the slide, the bombesin fragment bright only in the round patch, the intact bombesin mass bright outside the patch, pixel groupings with two, three and four groups, and one raw ion image" loading="lazy"><figcaption>Top: total signal, a reference peptide, the bombesin fragment and the mass of intact bombesin. Bottom: pixels grouped by their whole peak pattern, and one image without division by the total.</figcaption></figure>

Two lessons:

- **The fragment is where it should be.** The potassium form averages 46.4 in the round patch against 9.0 elsewhere.
- **A matching mass is not an identification.** There is a peak at the mass of intact bombesin, but it averages 57 outside the patch and only 9 inside it. Most likely it is mostly something else with nearly the same mass. Likewise the peak at substance P's mass, the strongest in the data, is far stronger outside the patch (739) than inside (82), more than a sprayed reference peptide alone would explain.

The observed masses sit below the expected ones by tens of parts per million, which is why the window is as wide as ±0.25. Matches at this accuracy are consistent with the named peptide, not proof of it.

**6. Choices that change pictures.** The number of pixel groups is yours to choose, and k-means returns that many whether or not the tissue has them. Dividing by the total signal is common; for the six strongest peaks, the correlation between raw and divided images ran from 0.64 to 0.81, so the picture depends on that choice.
