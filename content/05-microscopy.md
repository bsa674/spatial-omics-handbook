# Microscopy and fluorescence

<p class="lede">Many spatial methods are, at heart, a microscope taking pictures of glowing labels. What the microscope can separate, and what drowns in background, limits what the data can say.</p>

<p class="meta">Chapter 5. Reading time about 12 minutes. Helpful first: probes and antibodies (<a href="04-molecules.html">chapter 4</a>).</p>

## What you will be able to do

- Explain fluorescence and the job of each filter in a fluorescence microscope.
- Estimate the smallest separation an objective can resolve.
- Tell resolution apart from pixel size and from magnification.
- Choose between widefield, confocal and light-sheet imaging for a given sample.
- Name the main sources of background and noise, and what reduces them.

{{include:05-microscopy-scene}}

<p class="meta">The recorded picture in this view is computed from a simplified blur model, not from a real microscope. It shows the direction of each effect, not its true size.</p>

## Light and the objective

Light behaves as a wave. Its **wavelength**, the distance between wave crests, sets its colour. Visible light runs from roughly 400 nm (violet) to 700 nm (red). {{tag:general}} A **nanometre** (nm) is a thousandth of a micrometre.

The most important part of a microscope is the **objective**, the lens nearest the sample. Two numbers are printed on it. {{tag:general}}

- **Magnification**, such as 20x or 60x: how much larger the image is than the object.
- [[numerical aperture|Numerical aperture]] (NA): how wide a cone of light the lens collects. `NA = n x sin(θ)`, where `n` is the [[refractive index]] of the material between lens and sample (how much it slows light) and `θ` is half the angle of the cone.

Air has `n` of 1.0, water about 1.33 and immersion oil about 1.5, so oil objectives can reach NA around 1.4, while dry objectives stay below 1. {{tag:general}} A higher NA gives finer detail and gathers more light. It usually also means a shorter working distance, the gap available between lens and sample. {{tag:general}}

## Resolution and the diffraction limit

Because light is a wave, a lens cannot focus a point to a point. A single tiny fluorescent molecule appears as a blurred spot with faint rings. The shape of that blur is the [[point spread function]]. {{tag:general}} Two molecules much closer than the width of the blur look like one.

[[resolution|Resolution]] is the smallest separation at which two objects can still be told apart. The [[diffraction limit]] is the bound that wave optics places on it. Two common estimates for separation in the plane of the image are: {{tag:general}}

| Estimate | Formula | Comes from |
| --- | --- | --- |
| Abbe | `d = λ / (2 x NA)` | The finest periodic pattern that can be imaged |
| Rayleigh | `d = 0.61 x λ / NA` | Separating two point sources |

`λ` (lambda) is the wavelength. For fluorescence use the wavelength of the emitted light. These are idealised values; real samples usually do worse. {{tag:general}}

### Worked Abbe estimate

Take a far-red dye emitting at about 670 nm and an oil objective with NA 1.4.

`d = 670 / (2 x 1.4) = 670 / 2.8 = 239 nm`

The Rayleigh form gives `0.61 x 670 / 1.4 = 292 nm`. Now swap in a dry objective with NA 0.75, often chosen to cover more area:

`d = 670 / (2 x 0.75) = 447 nm`

Along the direction of the light, the **axial** direction, resolution is worse. One common estimate is `2 x λ x n / NA²`. For the oil objective: `2 x 670 x 1.5 / 1.96 = 1,026 nm`, about 1 µm, roughly four times the in-plane figure. {{tag:general}}

{{include:05-microscopy-resolution}}

What this means for spatial omics: a nucleus several micrometres across is easy to see, but two RNA molecules 100 nm apart merge into one spot. A single isolated molecule can still be **detected**, and its centre located much more precisely than the width of its blur, because you are fitting one known shape. Detecting, locating and resolving are three different things. {{tag:general}}

[[super-resolution|Super-resolution]] methods get past the classical limit. Three families are STED, structured illumination (SIM) and single-molecule methods such as STORM and PALM[@huang2010]. In outline, STED switches off the outer part of the excitation spot, SIM illuminates with fine patterns, and STORM and PALM make molecules blink so that only a sparse few are seen at a time. {{tag:general}} Another route enlarges the sample itself by [[expansion microscopy]] (used in [chapter 14](14-merfish.html)).

## Fluorescence

A [[fluorophore]] absorbs light of one colour and, a few billionths of a second later, emits light of another[@lichtman2005]. {{tag:general}} The emitted light has less energy per photon, so it normally has a longer wavelength. The gap between the peak of absorption and the peak of emission is the [[Stokes shift]]. A **photon** is one packet of light.

The shift is what makes the method so sensitive: you can block the bright excitation light and keep only the faint emission, giving glowing objects on a dark background. {{tag:general}} Three optical parts do this. {{tag:general}}

1. **Excitation filter** (or a laser of one colour): chooses the light sent to the sample.
2. **Dichroic mirror**: a mirror that reflects short wavelengths and passes longer ones. It sends excitation down to the sample and lets emission up to the detector.
3. **Emission filter**: removes remaining excitation light and unwanted colours before the camera.

{{include:05-microscopy-path}}

Fluorophores wear out. Repeated excitation eventually destroys their ability to emit, which is [[photobleaching]]. It is a nuisance when you want to image the same spot repeatedly and a tool when you want to erase a signal between rounds. {{tag:general}} Strong light can also damage living samples (phototoxicity). {{tag:general}}

## Spectral overlap

Each dye absorbs and emits over a broad range of wavelengths, not one sharp line. When ranges overlap, light from one dye leaks into another's channel. This is [[spectral overlap|bleed-through]], also called crosstalk. Overlap limits how many labels can be told apart at once with ordinary microscopy[@zimmermann2003].

Practical answers are: {{tag:general}}

- choose dyes far apart in colour and filters that are narrow enough;
- image channels one after another rather than together;
- measure single-dye controls to see how much leaks;
- use **spectral unmixing**: record many wavelength bands and solve for the mix of known dye spectra, which extends what can be separated[@zimmermann2003].

Usually only about four or five colours are used per round. {{tag:general}} Spatial methods get more targets by imaging in repeated rounds ([chapter 14](14-merfish.html), [chapter 22](22-cyclic-if.html)).

A worked case {{tag:teach}}: 5% of dye A's signal leaks into channel B. A spot of A with 2,000 counts puts 100 counts into channel B. If a real, dim B spot is 80 counts, the leak is brighter than the signal.

## Widefield, confocal and light sheet

The problem with thick samples is **out-of-focus light**: planes above and below the focus glow too and add haze. Getting an image of one plane only is called [[optical sectioning]]. {{tag:general}}

**Widefield** microscopy lights the whole field and the whole depth, and records it all with a camera. It is fast and efficient with light, but has no optical sectioning of its own. {{tag:general}} Computer methods can reduce the blur afterwards (deconvolution)[@conchello2005].

[[confocal microscopy|Confocal]] microscopy scans a focused spot and places a **pinhole** in front of the detector. Light from other planes is mostly blocked. This removes out-of-focus background and scatter, and can improve resolution over widefield[@conchello2005]. The price is that points are measured one at a time (spinning-disc versions use many pinholes at once), and light from the rejected planes is wasted while still bleaching the dyes there. {{tag:general}} A smaller pinhole gives thinner sections and less signal. {{tag:general}}

[[light-sheet microscopy|Light-sheet]] microscopy illuminates a thin sheet from the side and images it with a second lens at right angles, so only the plane being recorded is lit. An early version imaged samples up to a few millimetres in size with optical sectioning and low light damage[@huisken2004]. It needs a sample that light can cross, often after clearing, and a geometry that lets two objectives get close. {{tag:general}}

| | Widefield | Confocal | Light sheet |
| --- | --- | --- | --- |
| Illumination | Whole depth | Focused spot, scanned | Thin side sheet |
| Optical sectioning | No | Yes, by pinhole | Yes, by illumination |
| Typical strength | Thin sections, speed | Thicker samples | Large, transparent volumes |
| Main cost | Haze in thick samples | Speed, bleaching | Sample mounting, data volume |

The table gives general tendencies, not a ranking. {{tag:general}}

## Pixel size is not resolution

A camera divides the image into **pixels**. The [[pixel size]] that matters is the size each pixel covers in the sample:

`sample pixel size = camera pixel size / total magnification`

With 6.5 µm camera pixels {{tag:teach}}: at 60x each pixel covers 108 nm; at 20x it covers 325 nm.

To keep the detail the optics deliver, sample at least about twice per resolvable distance. This is the [[Nyquist sampling]] rule of thumb. {{tag:general}}

| Setup | Abbe `d` at 670 nm | Largest suitable pixel (about d/2) | Actual pixel | Verdict |
| --- | --- | --- | --- | --- |
| 60x, NA 1.4 | 239 nm | about 120 nm | 108 nm | Adequately sampled |
| 20x, NA 0.75 | 447 nm | about 220 nm | 325 nm | Undersampled: pixels limit detail |

Smaller pixels than needed do not add detail. They spread the same photons over more pixels, so each is noisier, and files grow. Magnification beyond what the NA supports is called empty magnification. {{tag:general}}

There is also a trade-off with area. A 2,048-pixel-wide image at 108 nm per pixel covers about 221 µm; at 325 nm it covers about 666 µm, roughly nine times the area per picture. {{tag:teach}}

## Autofluorescence

Tissue glows without any added label. This [[autofluorescence]] comes from natural molecules, including the cell chemistry cofactors NAD(P)H and flavins, the matrix proteins collagen and elastin, pigments called lipofuscins, and porphyrins[@croce2014]. Aldehyde fixatives such as formaldehyde can create further fluorescent products[@croce2014]. FFPE tissue is therefore often troublesome. {{tag:general}}

Background can be reduced by bleaching it with light before labelling, an approach shown for immunofluorescence on arterial vessels among other uses[@croce2014]. Other ways to cope include far-red dyes where background tends to be lower, chemical quenching, clearing, recording an unlabelled image to subtract, and spectral unmixing. {{tag:general}} Each should be checked on your tissue; a treatment that removes background may also affect the signal or the target. {{tag:general}}

## Signal to noise

**Signal** is the light from your label. **Background** is other light. **Noise** is the random fluctuation that makes repeated measurements differ. The [[signal-to-noise ratio]] (SNR) compares signal with noise. Many things in image acquisition affect how accurate (close to the truth) and precise (repeatable) an intensity measurement is[@waters2009].

Photons arrive at random times. If you expect `N` photons, the spread is about `√N`, called shot noise. With signal `S`, background `B` (both in photons) and camera read noise `r`, a simple model is: {{tag:general}}

`SNR = S / √(S + B + r²)`

| Case {{tag:teach}} | S | B | r | SNR |
| --- | --- | --- | --- | --- |
| Clean sample | 400 | 100 | 2 | 17.8 |
| High background | 400 | 1,600 | 2 | 8.9 |
| High background, 4 times longer exposure | 1,600 | 6,400 | 2 | 17.9 |

Background hurts even if you subtract its average, because its noise stays. Four times the exposure only doubles the SNR, and costs time and bleaching.

Two habits protect your numbers. Avoid [[saturation]], where pixels hit the maximum value and all brighter detail is lost. And keep settings identical for images you intend to compare. {{tag:general}} For a beginner's guide to acquisition pitfalls see North[@north2006], and for a protocol on quantitative confocal imaging see Jonkman and colleagues[@jonkman2020].

## Z-stacks and large areas

A [[z-stack]] is a series of images taken at different focus depths. A thin section is still thicker than the depth of focus of a high-NA objective, so one plane misses molecules above and below. {{tag:general}} The last two steps of the 3D view at the top of this page show what fine and coarse stacks capture.

How many planes? Using the axial estimate of about 1 µm and sampling about twice per resolution distance suggests steps of about 0.5 µm: 20 planes for a 10 µm section. Many experiments use coarser steps to save time and accept gaps or blur. {{tag:general}}

Data volume adds up quickly {{tag:teach}}. One 2,048 x 2,048 image at 2 bytes per pixel is about 8.4 MB. Twenty planes in 4 colours is about 670 MB for one field. A thousand fields is about 0.67 TB, per imaging round.

Areas bigger than one field are covered by **tiling**: moving the stage and stitching overlapping pictures. Expect uneven brightness across each field and small alignment errors at joins, both of which software must correct. {{tag:general}}

<details class="deeper"><summary>Go deeper: crosstalk as a small system of equations</summary>

With two dyes, measured channels `m1` and `m2` can be modelled as `m1 = a + k21 x b` and `m2 = k12 x a + b`, where `a` and `b` are the true signals and `k12` is the fraction of dye A leaking into channel 2. {{tag:general}}

With `k12 = 0.05`, `k21 = 0` and measurements `m1 = 2,000`, `m2 = 180` {{tag:teach}}: `a = 2,000` and `b = 180 - 0.05 x 2,000 = 80`.

This works when the leak fractions are measured with the same settings and signals add linearly (no saturation). Subtraction removes the average leak, not its noise. With more bands than dyes the same idea is solved by least squares, the basis of linear unmixing[@zimmermann2003].
</details>

{{include:05-microscopy-widget}}

## Common confusions

- **Magnification is not resolution.** Resolution depends on wavelength and NA.
- **Small pixels are not high resolution.** Pixels can only fail to record what the optics deliver, never add to it.
- **Localising precisely is not resolving.** A lone spot can be located to a fraction of its width; two overlapping spots may not be separable.
- **Brighter is not more molecules** unless illumination, exposure, depth and background are controlled.
- **Confocal is not automatically better.** For thin samples, widefield may collect the light more efficiently.

## Check yourself

<details class="answer"><summary>1. Estimate the Abbe limit for 520 nm emission and NA 1.2.</summary>

`520 / (2 x 1.2) = 217 nm`.
</details>

<details class="answer"><summary>2. Camera pixels are 6.5 µm and the objective is 40x. What does one pixel cover, and is it enough for the case in question 1?</summary>

163 nm. Half of 217 nm is about 108 nm, so by the rule of thumb the image is undersampled.
</details>

<details class="answer"><summary>3. What does the dichroic mirror do?</summary>

It reflects the shorter excitation wavelengths towards the sample and lets the longer emission wavelengths pass to the detector.
</details>

<details class="answer"><summary>4. Your tissue glows strongly in the green channel with no label added. What is happening, and what would you try?</summary>

Autofluorescence. Move the target to a longer-wavelength dye if possible, and test quenching or bleaching, keeping an unlabelled control.
</details>

<details class="answer"><summary>5. Signal doubles and background stays zero, with negligible read noise. How does SNR change?</summary>

It rises by `√2`, about 1.4 times.
</details>

## What is not covered or not verified here

- The formulas, refractive indices, wavelength ranges and practical remedies are standard optics, not checked against a source here. The 6.5 µm camera pixel and all worked numbers are teaching examples.
- Sources other than the autofluorescence review were checked at abstract level; passages of that review were checked in the full text.
- The picture in the 3D view uses an invented blur model. Real point spread functions have a different shape along the depth axis, and real confocal pictures are noisier.
- Brightfield imaging of stained slides, two-photon microscopy, camera types and the details of super-resolution methods are not covered.
- No instrument specifications or comparisons between vendors are given.

## References

{{references}}
