**Part 1: find nuclei.** The data are DNA-stained images with every nucleus outlined by experts[@kromp2020]. The authors set aside 37 of the 79 images for testing; those 37, holding 5,086 nuclei, are used here. The script is `examples/10_segment_and_assign.py`. Settings were fixed in advance and nothing was tuned.

Why not the better known 2018 competition images? Cellpose's nucleus model was trained on them[@stringer2021], so scoring it there would partly test its memory. The set used here is not among the sources that paper's methods name for the model. Its reference outlines were started with a machine-learning annotation tool and then corrected by experts[@kromp2020].

Three methods: a brightness threshold; the same followed by watershed to split touching objects; and the pretrained Cellpose `nuclei` model (version 3.1.1.3, size estimated automatically).

A predicted nucleus counts as found if its intersection over union with a true one exceeds 0.5.

| Method | Objects predicted | Precision | Recall | F1 | F1 at overlap 0.8 | Median F1 per image |
| --- | --- | --- | --- | --- | --- | --- |
| Threshold | 3,338 | 0.76 | 0.50 | 0.60 | 0.35 | 0.71 |
| Threshold and watershed | 4,651 | 0.82 | 0.75 | 0.79 | 0.47 | 0.84 |
| Cellpose `nuclei` model | 5,101 | 0.90 | 0.90 | 0.90 | 0.60 | 0.95 |

There are 5,086 true nuclei. By kind of sample (F1 at 0.5):

| Samples | Images | Nuclei | Threshold | Threshold and watershed | Cellpose `nuclei` model |
| --- | --- | --- | --- | --- | --- |
| Tissue sections | 8 | 1,585 | 0.47 | 0.69 | 0.83 |
| Tumour touch imprints and marrow | 6 | 246 | 0.50 | 0.69 | 0.89 |
| Cells (lines and normal) | 23 | 3,255 | 0.67 | 0.84 | 0.93 |

<figure><img src="assets/img/segmentation-methods.png" alt="The same crop of a tissue section four times, with yellow outlines from experts and from three methods" loading="lazy"><figcaption>One tissue section test image (the first in the list, not chosen for its result). Computed from the data of Kromp and colleagues.</figcaption></figure>

Average run time per image on this laptop's processor: Threshold 0.1 s, Threshold and watershed 0.5 s, Cellpose nuclei model 29.5 s. Your times will differ.

**Part 2: assign molecules.** The nuclei of the [chapter 30](30-decoding.html) image were segmented with the same Cellpose model (4 objects), and its 57 gene-labelled spots were assigned while growing the masks.

| Masks grown by | Spots assigned | Nuclei that received any | Share of the picture inside a mask |
| --- | --- | --- | --- |
| nucleus only | 27 of 57 | 2 | 20% |
| 5 pixels | 36 of 57 | 2 | 29% |
| 10 pixels | 38 of 57 | 2 | 39% |
| 20 pixels | 47 of 57 | 3 | 59% |
| 40 pixels | 55 of 57 | 3 | 91% |

<figure><img src="assets/img/segmentation-assign.png" alt="A nuclear stain with mask outlines at three sizes; more decoded spots fall inside the larger masks" loading="lazy"><figcaption>The same spots, three choices of border. Computed from the images of Ke and colleagues[@ke2013].</figcaption></figure>

The number of molecules per cell is set largely by a distance that someone chose. Nothing in these images says which choice is right.

**What this does not show.**

- These are scores for one set of images from one laboratory group, mostly of cells spread or grown on slides; they are not a ranking of methods.
- Threshold and watershed could be tuned for each kind of image and might then do better.
- Newer and larger models, including later Cellpose versions, were not tried.
- Only nuclei were scored, not whole cells.
- Part 2 has no reference at all, and assumes the nuclear image lines up with the spot images.
