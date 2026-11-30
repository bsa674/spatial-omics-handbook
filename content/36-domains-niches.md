# Domains and niches

<p class="lede">Tissues have regions and neighbourhoods: layers of cortex, the edge of a tumour, a cluster of immune cells. Finding them means using position as well as molecules, and deciding what you mean by a region before asking software for one.</p>

<p class="meta">Chapter 36. Reading time about 7 minutes. Helpful first: [clustering and cell typing](33-clustering-typing.html) and [spatial statistics](35-spatial-statistics.html).</p>

## What you will be able to do

- Tell a cell type, a niche and a tissue domain apart.
- Describe how methods bring position into grouping.
- Build niches from a neighbourhood graph.
- Judge a grouping when there is no answer key.
- Recognise groups that would appear in any data.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented or simulated numbers.

## Three things that get confused

A [[tissue domain]] is a connected or recurring region with a characteristic molecular make-up. A [[niche]] is the local surroundings of a cell, usually described by which cells are near it. Neither is a cell type. {{tag:general}}

{{include:36-domains-niches-terms}}

## Putting position into grouping

Ordinary clustering treats each spot alone. Spatial methods let neighbours inform each other. {{tag:general}}

| Method | How position enters |
| --- | --- |
| BayesSpace | A Bayesian model that favours neighbouring spots sharing a group; it can also sharpen resolution[@zhao2021] |
| SpaGCN | A graph convolutional network combining expression, location and histology[@hu2021] |
| STAGATE | A graph attention auto-encoder that learns how similar neighbouring spots are[@dong2022] |
| GraphST | Graph self-supervised contrastive learning[@long2023] |
| BANKSY | Describes each cell by its own expression together with that of its neighbourhood, for both cell typing and domains[@singhal2024] |

The strength of the spatial preference is a setting. Too little leaves speckle; too much gives smooth regions that may swallow small structures such as a thin layer or a lone cluster of immune cells. A smooth map is not by itself a more accurate one. {{tag:general}}

## What benchmarks found

A 2024 study compared 13 spatial clustering methods on 34 data sets. It found them complementary rather than one being best, and noted difficulty with domains that are not continuous and with very large data[@yuan2024]. A 2025 study of 19 methods for domains and domain-specific genes likewise found that no method worked best everywhere and that the best choice depended on the data, especially the platform[@kang2025].

## Niches from neighbours

For imaged cells with types already assigned:

1. Link each cell to its nearest neighbours, or to all cells within a distance.
2. Count the types among them. This gives each cell a vector of proportions.
3. Group cells with similar vectors. Each group is a niche. {{tag:general}}

A study of colorectal cancer imaged with protein markers used this kind of analysis and described nine recurring cellular neighbourhoods, some of which related to outcome in its patients[@schurch2020].

{{include:36-domains-niches-scene}}

Two cautions. The result depends on the neighbourhood size and the number of groups. And the grouping step returns groups whether or not the tissue has any, so compare with shuffled labels. Niches built from cell types also inherit every mistake in the typing. {{tag:general}}

## Judging a result

- Compare with anatomy or a pathologist's marks, if they exist and were made independently. {{tag:general}}
- Check that each domain has marker genes that make sense. Testing for them on the same data that made the domains is circular ([chapter 33](33-clustering-typing.html)). {{tag:general}}
- See whether the regions recur across sections and individuals. {{tag:general}}
- Report agreement as the adjusted Rand index only where there is a reference, and say how the number of groups was chosen. Giving a method the true number is a help it would not have on new tissue. {{tag:general}}

## Worked example 1: cortex layers

Three sections of human prefrontal cortex have hand-drawn layers[@maynard2021]. The script groups the spots three ways (expression only, expression with neighbours, and labels smoothed afterwards) and a second script gives the same components to BayesSpace in R. Each is asked for the true number of layers and scored against them.

{{example:domains}}

{{example:domains-r}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
# 1. the three groupings; also writes the inputs for step 2
conda run --no-capture-output -n spatial-py python examples/15_domains.py

# 2. BayesSpace on the same components
conda run --no-capture-output -n spatial-r Rscript examples/15_domains_bayesspace.R

# 3. rebuild the book so the results appear
conda run --no-capture-output -n spatial-py node build.mjs
```

| Setting (file and line) | Now | Try changing it to see |
| --- | --- | --- |
| `N_PCS` (Python 36) | 15 | more or fewer components |
| `NEIGHBOURS` (Python 37) | 18 | a wider or narrower neighbourhood |
| `WEIGHT` (Python 38) | 0.8 | from ignoring neighbours (0) to ignoring the spot itself (1) |
| `SEEDS` (Python 39) | 5 | how much results move between runs |
| `nrep` (R 9) | 10,000 | whether BayesSpace changes with more iterations |
| `init` (R 10) | mclust | a different starting point |
| `gamma` (R 11) | 3 | stronger or weaker smoothing |

Check the "Groups used" column from step 2. On my made-up test data, BayesSpace's default `mclust` start put every spot in one group, while a `kmeans` start recovered the planted regions. If that happens on a real section, run:

```powershell
conda run --no-capture-output -n spatial-r Rscript examples/15_domains_bayesspace.R data/dlpfc/domains examples/output 10000 kmeans
```

## Worked example 2: niches among imaged cells

The same mouse hypothalamus cells as in [chapter 33](33-clustering-typing.html)[@moffitt2018] are grouped by the make-up of their 20 nearest cells. The script repeats this after shuffling the class labels, changes the neighbourhood size, and measures which classes sit together more than chance would give.

{{example:merfish-niches}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

```powershell
conda run --no-capture-output -n spatial-py python examples/16_merfish_niches.py
conda run --no-capture-output -n spatial-py node build.mjs
```

| Setting (line) | Now | Try changing it to see |
| --- | --- | --- |
| `K` (28) | 20 | smaller or larger neighbourhoods |
| `OTHER_K` (29) | 10 and 50 | the comparison |
| `N_NICHES` (30) | 8 | fewer or more niches |
| `N_SHUFFLE` (31) | 200 | how steady the ratios are |
| `SHOW_SECTION` (32) | the middle one | another section, by its Bregma value |

Both examples have been tested on made-up data only.

<details class="deeper"><summary>Go deeper: domains without sharp edges</summary>

Many tissues change gradually. A method that must give every location one label will draw a line through a gradient, and the line's position will move with the settings. For gradients, describing a continuous quantity such as distance from a landmark, or reporting how confident each label is, says more than a hard boundary. {{tag:general}}

</details>

To compare niches between groups of patients, see [comparing conditions](55-comparing-conditions.html).

## Common confusions

- **A domain is not a cell type.** One domain usually holds several types.
- **A niche is a description of surroundings, not evidence of interaction.**
- **Smoother is not necessarily more correct.**
- **The number of domains is a choice** unless something independent fixes it.
- **Hand-drawn labels are an expert's reading**, not a measurement.

## Check yourself

<details class="answer"><summary>A method gives beautifully smooth regions but misses a thin layer. Which setting would you suspect?</summary>

Too strong a preference for neighbours, or too large a neighbourhood.

</details>

<details class="answer"><summary>You shuffle cell type labels and still get eight niches. What does that tell you?</summary>

That the grouping step always returns groups. Compare how distinct the real neighbourhoods are with the shuffled ones before reading meaning into them.

</details>

<details class="answer"><summary>Why is it generous to ask each method for exactly seven groups on a cortex section?</summary>

Seven is taken from the answer key. On new tissue the number is unknown and choosing it is part of the problem.

</details>

<details class="answer"><summary>Two cell types make up one niche. Do they communicate?</summary>

Not shown. Being near is compatible with communication and does not demonstrate it.

</details>

## What is not covered or not verified here

- The definitions, the steps for building niches, the cautions and the advice on judging results are standard knowledge not checked against a source.
- The method, benchmark and neighbourhood papers were checked by abstract only.
- SpaGCN, STAGATE, GraphST and BANKSY were not run. The example's "with neighbours" grouping is a much simplified idea of my own, not BANKSY.
- The examples' results are not reported in this text: the scripts are given for you to run.

## References

{{references}}
