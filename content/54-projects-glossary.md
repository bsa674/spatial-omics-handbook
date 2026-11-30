# Projects and glossary

<p class="lede">Reading about a method is not the same as having used it. These projects reuse the book's own scripts to ask questions of your own, followed by short exercises and every glossary term in one place.</p>

<p class="meta">Chapter 54. Reading time about 6 minutes, not counting the projects or the glossary. Helpful first: <a href="00-setup.html">set up and download</a>.</p>

## What you will be able to do

- Change one setting of an analysis and say what it did.
- Write a result down with its limits.
- Check an analysis against a case where the answer is known, or against chance.
- Do the field's everyday calculations by hand.
- Look up any term used in this book.

**Evidence labels.** {{tag:general}} marks advice and standard background not checked against a source. {{tag:teach}} marks invented numbers.

## How to do a project

{{include:54-projects-glossary-cycle}}

Copy the script before editing it, so that the original stays runnable. Change **one** thing at a time. Write your prediction down first. {{tag:general}} The line numbers of each setting are in the "Run it yourself" section of the chapter named. None of the questions below has an answer printed here: this book draws no conclusions from runs it has not seen.

The scripts write into `examples/output/` and the book reads from it. To keep an earlier result, copy it elsewhere before you rerun.

## Projects

The order goes roughly from lighter to heavier. {{tag:general}}

### 1. How much can error correction rescue?

- **Script:** `01_barcode_decoding.py` (<a href="14-merfish.html">chapter 14</a>). Needs no data.
- **Change:** the two reading error rates `P10` and `P01`, then the number of blank barcodes.
- **Find out:** where decoding stops being useful, and how steady the error estimate is with few blanks.
- **Write down:** a small table of error rate against recovered molecules and estimated false share.

### 2. How many clusters are there?

- **Script:** `04_visium_qc_clustering.py` (<a href="18-spot-arrays.html">chapter 18</a>). One cortex section[@maynard2021].
- **Change:** the resolution list, then the number of highly variable genes.
- **Find out:** whether any setting recovers all the hand-drawn layers, and which boundaries move most.
- **Careful:** picking the resolution that best matches the layers, then reporting that match, uses the answer twice (<a href="53-choosing-reading.html">chapter 53</a>).

### 3. When does smoothness fool a correlation?

- **Script:** `14_spatial_statistics.py` (<a href="35-spatial-statistics.html">chapter 35</a>).
- **Change:** `SMOOTH`, then `N_PERM`.
- **Find out:** how often unrelated patterns look related, and the smallest p-value that a given number of permutations can report.

### 4. Are the niches real?

- **Script:** `16_merfish_niches.py` (<a href="36-domains-niches.html">chapter 36</a>). Cells from one mouse[@moffitt2018].
- **Change:** `K` and `N_NICHES`.
- **Find out:** which niches persist across settings, and which differ from the shuffled labels.
- **Careful:** one animal cannot show how animals differ.

### 5. Does a setting that works for one person work for another?

- **Script:** `15_domains.py` (<a href="36-domains-niches.html">chapter 36</a>). Sections from three people[@maynard2021].
- **Change:** `WEIGHT` from 0 to 1 in steps.
- **Find out:** choose the best value on one person, then report the score it gives on the other two.

### 6. Does the null model change the answer?

- **Script:** `17_communication.py` (<a href="37-communication.html">chapter 37</a>).
- **Change:** `NEIGHBOURS` and `ALPHA`.
- **Find out:** which ligand and receptor pairs pass both nulls, and which pass only one.
- **Careful:** a passing pair is a candidate, not evidence that two cells signalled.

### 7. What happens when a cell type is missing from the reference?

- **Scripts:** `13_deconvolution.py` and `13_deconvolution_rctd.R` (<a href="34-deconvolution.html">chapter 34</a>). Needs Python and R.
- **Change:** `DROPPED`.
- **Find out:** where the missing type's share goes, on mixtures whose make-up is known.
- **Careful:** this is the longest project, and the full run had not been completed when this chapter was written. Start with smaller `N_SPOTS` and `N_REF_PER_TYPE`.

### 8. Capstone: judge a paper

No code needed. Pick one spatial omics paper in a tissue you care about.

1. Write its main claim in one sentence.
2. Fill in the reading table and checklist from <a href="53-choosing-reading.html">chapter 53</a>.
3. Count the biological replicates.
4. Find the raw data and code, and note whether you could rerun one figure.
5. Name the one experiment that would most change your confidence.

You are done when someone who has not read the paper can understand your page. {{tag:general}}

## A report template

| Heading | One or two lines on |
| --- | --- |
| Question | what you wanted to know |
| Prediction | what you expected before running |
| Data | source, number of donors, what you removed |
| Change | the one setting, old and new value |
| Result | the number or figure, with its spread over seeds if there is one |
| Check | the comparison with truth, chance or a second method |
| Limits | what this does not show |
| Versions | script, packages, date |

## Exercises

All numbers are invented. {{tag:teach}}

<details class="answer"><summary>1. Square capture features 20 µm wide are placed with 40 µm between centres, on a square grid. What share of the area is covered?</summary>

`20 × 20 / (40 × 40) = 25%`.
</details>

<details class="answer"><summary>2. How many 16-bit words contain exactly four 1s? Why would a design use only about 140 of them?</summary>

`16 choose 4 = 1,820`. Using few, well separated words keeps every pair far enough apart for errors to be detected or corrected.
</details>

<details class="answer"><summary>3. 300 genes, 30 blanks, 900,000 gene calls, 1,800 blank calls. Estimate the false share for a typical gene, and for a gene with 120 calls.</summary>

Per blank `1,800 / 30 = 60`. Per gene on average `900,000 / 300 = 3,000`, so `60 / 3,000 = 2%`. For the rare gene, `60 / 120 = 50%`.
</details>

<details class="answer"><summary>4. A microscope uses 520 nm light and an objective with NA 1.2. About how close can two points be and still be separated?</summary>

`0.61 × 520 / 1.2 = 264 nm`, roughly.
</details>

<details class="answer"><summary>5. One image is 2,048 × 2,048 pixels at 16 bits. An experiment has 1,000 fields, 16 rounds, 4 channels and 10 depths. How much raw data is that?</summary>

One image is `2,048 × 2,048 × 2 bytes`, about 8.4 MB. There are `1,000 × 16 × 4 × 10 = 640,000` images, about 5.4 TB before compression.
</details>

<details class="answer"><summary>6. You test 2,000 genes at p &lt; 0.05 and none truly differs. How many do you expect to pass? Could 999 permutations support a Bonferroni cut for this many tests?</summary>

About 100. The Bonferroni cut is `0.05 / 2,000 = 0.000025`. The smallest p-value from 999 permutations is `1 / 1,000 = 0.001`, so no gene could pass.
</details>

<details class="answer"><summary>7. Three patients per group, 5,000 cells each. With an exact two-sided rank test on one value per patient, what is the smallest possible p-value?</summary>

There are `6 choose 3 = 20` ways to split six patients into two groups of three. The most extreme split and its mirror image give `2 / 20 = 0.1`. The cells do not change this.
</details>

<details class="answer"><summary>8. A gene is high in every spot of the upper half of a section and low in the lower half. Is Moran's I near -1, 0 or +1?</summary>

Towards +1, because most neighbours are alike. It says the gene is patterned, not why.
</details>

## Where to go next

- Try your own question on a public data set (<a href="41-atlases-datasets.html">chapter 41</a>). Check its terms of use.
- Look up tools by task in the <a href="40-software-atlas.html">software atlas</a>.
- Check anything dated, such as product facts and software versions, before relying on it. {{tag:general}}

## Common confusions

- **A script that runs without errors is not a result that is right.**
- **A setting that improves one score may worsen another.**
- **Rerunning with a new seed is not a new biological replicate.**

## Check yourself

<details class="answer"><summary>Why write the prediction down first?</summary>

Afterwards it is easy to believe you expected whatever appeared.
</details>

<details class="answer"><summary>Why change one setting at a time?</summary>

So that a difference can be attributed to that change. Settings can also interact, so a combination needs its own runs.
</details>

<details class="answer"><summary>You tuned a method on the only data you have. What can you still claim?</summary>

That it can be made to fit these data. How it performs on new data is untested.
</details>

<details class="answer"><summary>What makes a project reproducible by someone else?</summary>

The script, the data source, package versions, settings, random seeds and a note of every manual step.
</details>

## What is not covered or not verified here

- None of the projects was run when writing this chapter, so their run times and outcomes are unknown.
- The projects name settings listed in earlier chapters; if you edit a script, line numbers will move.
- Glossary definitions are short working definitions written for this book, not standards.

## Glossary

Terms are listed alphabetically. Use your browser's find command, or the search box.

{{glossary}}

## References

{{references}}
