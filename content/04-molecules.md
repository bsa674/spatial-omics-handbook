# The molecules

<p class="lede">"Omics" means measuring a whole class of molecules at once. To know what a spatial method can tell you, you need to know which molecule it reads, how it recognises it and how easily that molecule is lost.</p>

<p class="meta">Chapter 4. Reading time about 12 minutes. Helpful first: the parts of a cell (<a href="03-cells-tissues.html">chapter 3</a>).</p>

## What you will be able to do

- Describe DNA, RNA, proteins, metabolites and lipids and what each says about a cell.
- Write the complementary strand of a short sequence and explain hybridization.
- Explain why RNA breaks down easily and how its quality is scored.
- Explain how an antibody recognises a protein and name ways to validate one.
- Match a spatial method to the molecule it measures.

{{include:04-molecules-scene}}

## The big picture

Information in a cell is stored in DNA, copied into RNA and used to build proteins. Proteins and other molecules then run the chemistry that produces and consumes metabolites and lipids.

{{include:04-molecules-dogma}}

Each layer answers a different question. {{tag:general}}

| Layer | Name of the whole set | Roughly answers |
| --- | --- | --- |
| DNA | [[genome]] | What could this cell make, and has its DNA changed? |
| Chromatin marks | [[epigenome]] | Which parts of the DNA are open for use? |
| RNA | [[transcriptome]] | Which genes are being read now? |
| Protein | [[proteome]] | Which machines and structures are present? |
| Metabolites and lipids | [[metabolome]], lipidome | What chemistry is going on? |

## DNA

**DNA** (deoxyribonucleic acid) is a long chain of units called **nucleotides**. Each nucleotide has a sugar, a phosphate group and one of four **bases**: adenine (A), cytosine (C), guanine (G) and thymine (T). The order of bases is the **sequence**. {{tag:general}}

Two chains wind around each other in a double helix. The bases face inwards and pair by a fixed rule: A with T, G with C. This is [[base pairing]]. The two chains run in opposite directions; each has a **5' end** and a **3' end**, named after positions on the sugar. {{tag:general}}

```
5'- A T G G C T C A -3'
    | | | | | | | |
3'- T A C C G A G T -5'
```

Sequences are written 5' to 3' by convention. The partner strand above runs the other way, so to write it 5' to 3' you read the bottom line from right to left: the partner of `ATGGCTCA` is `TGAGCCAT`. This is called the **reverse complement**: complement each base, then reverse the order. {{tag:general}}

The human genome is about 3 billion base pairs per copy, and most cells carry two copies. {{tag:general}} A **gene** is a stretch of DNA that is copied into a functional RNA. Nearly all cells of one person carry essentially the same genome, yet a neuron and a liver cell behave very differently, because they use different genes. {{tag:general}} The main exception to "same genome" in disease is cancer, where cells acquire mutations and gain or lose pieces of DNA. {{tag:general}}

## Chromatin and histone marks

DNA does not lie loose in the nucleus. It is wrapped around proteins called **histones**. About 147 base pairs wound round a core of eight histones make a **nucleosome**, and strings of nucleosomes fold further. {{tag:general}} The whole complex of DNA and protein is [[chromatin]].

Tightly packed chromatin is harder for the reading machinery to reach; open chromatin is more accessible. {{tag:general}} Histone tails can carry small chemical additions such as acetyl or methyl groups. An influential proposal, the "histone code", is that combinations of these marks change which proteins bind and so help switch chromatin between active and silent states[@jenuwein2001]. Individual marks are named by histone, position and group: `H3K27me3` means three methyl groups on the 27th amino acid, a lysine (K), of histone H3. {{tag:general}} DNA itself can also be methylated, mainly at C bases. {{tag:general}}

These layers are called **epigenetic** because they affect how DNA is used without changing its sequence. {{tag:general}}

## RNA

**RNA** (ribonucleic acid) is chemically close to DNA, with three differences: its sugar carries an extra hydroxyl (OH) group, it uses uracil (U) in place of thymine, and it is usually a single chain, which can fold back and pair with itself. {{tag:general}}

Copying a gene into RNA is [[transcription]]. For a protein-coding gene in humans and other animals, the first copy is then processed: a cap is added to the 5' end, internal stretches called **introns** are cut out, the remaining **exons** are joined ([[splicing]]), and a run of A bases, the [[poly(A) tail]], is added to the 3' end. The result is [[messenger RNA]], or mRNA. {{tag:general}} One gene can be spliced in more than one way, giving different versions called **isoforms**. {{tag:general}}

Most of a cell's RNA by mass is not messenger RNA but ribosomal RNA, with transfer RNA also abundant. {{tag:general}} Other RNAs regulate genes. Which RNAs a method captures depends on its chemistry: many grab the poly(A) tail, so they mainly see mRNA and other tailed RNAs. {{tag:general}}

### What makes RNA fragile

Two things work against you.

**Chemistry.** The extra OH group sits next to the backbone and can attack it, breaking the chain. This happens faster in alkaline conditions, at high temperature and in the presence of some metal ions such as magnesium. {{tag:general}}

**Enzymes.** Cells actively destroy RNA, and this is a normal part of control: cells make more RNA than they keep, lifetimes range from long for ribosomal RNA to very short for removed introns, and the lifetime of most mRNAs is closely regulated[@houseley2009]. Enzymes that cut RNA are called [[RNase|RNases]]. They are also on skin and laboratory surfaces, and many are hard to inactivate. {{tag:general}}

So the clock starts when tissue is removed from the body. Delay before freezing or fixing, warm storage and thawing all cost RNA. {{tag:general}}

A common quality score is the [[RIN|RNA integrity number]] (RIN), computed by software from an electrophoresis trace, which separates extracted RNA by size[@schroeder2006]. It runs from 1 to 10, with 10 meaning intact. {{tag:general}} RIN describes the extracted bulk sample, not each spot on a section. Formalin-fixed tissue usually gives fragmented RNA and low RIN values, and other fragment-length measures are often used for it. {{tag:general}}

## Proteins

A [[protein]] is a chain of **amino acids**, of which there are 20 standard kinds. A [[ribosome]] reads mRNA three bases at a time; each triplet, a **codon**, specifies an amino acid or a stop. This is [[translation]]. {{tag:general}}

The chain folds into a three-dimensional shape that determines what it can do. It may then be cut or decorated, for example with phosphate or sugar groups. These changes are **post-translational modifications**, and they can switch a protein on or off. {{tag:general}} Proteins form structures, speed up reactions, carry signals and act as receptors.

### RNA is not a measure of protein

It is tempting to read mRNA levels as protein levels. A review of the question concluded that in many scenarios transcript levels by themselves are not sufficient to predict protein levels. It points to where and when mRNAs are present and to the local supply of the resources needed to make protein as strong influences on the relationship, and discusses how protein concentrations can be buffered against swings in mRNA[@liu2016]. It also covers how the relationship differs between steady state and periods of change. A spatial transcriptomics map is a map of RNA. If your question is about protein, plan to measure protein.

## The central dogma

The usual summary is "DNA makes RNA makes protein". Francis Crick's [[central dogma]], restated in 1970[@crick1970], is more precise: once sequence information has passed into protein it cannot flow back out into nucleic acid or into other proteins. {{tag:general}} Flow from RNA back to DNA does occur, through the enzyme **reverse transcriptase**. Laboratories use it constantly to turn RNA into more stable [[cDNA]] for sequencing ([chapter 6](06-sequencing.html)). {{tag:general}}

## Metabolites and lipids

[[metabolite|Metabolites]] are small molecules taken in, made or broken down by the cell's chemistry: sugars, amino acids, nucleotides and many intermediates. **Lipids** are water-avoiding molecules such as the phospholipids of membranes, cholesterol and stored fats. {{tag:general}}

Neither is encoded directly by a gene sequence, so you cannot design a matching DNA probe for them. {{tag:general}} Their main spatial tool is [[mass spectrometry imaging]], which scans a surface and records the mass-to-charge ratio of the ions released at each position. It can image thousands of molecules, including metabolites, lipids, peptides, proteins and glycans, in one experiment without labels[@buchberger2018].

Preservation matters here too. Samples are typically flash-frozen to halt enzyme activity, which limits both degradation and the movement of molecules across the tissue. Formalin fixation makes most molecular species unavailable for this technique by cross-linking them, although some lipids remain analysable and newer methods have made many fixed, paraffin-embedded samples more accessible[@buchberger2018]. Metabolites can change within a short time of tissue removal and some wash out in liquids, so the handling rules differ from those for RNA. {{tag:general}}

A mass is also not a name: different molecules can share the same or nearly the same mass, so identification needs care. {{tag:general}}

## Recognising a molecule

Many spatial methods need a way to pick out one kind of molecule among very many. Two tools do much of that work: a nucleic acid strand that matches a sequence, and an antibody that matches a shape. {{tag:general}}

{{include:04-molecules-recognise}}

### Hybridization

[[Hybridization]] is the pairing of two complementary nucleic acid strands. A short designed DNA strand, a [[probe]], will find and bind its partner sequence in a fixed tissue, and a label on the probe shows where.

Specificity comes from length. A particular 20-base sequence is one of `4^20`, about 1.1 million million, possibilities, far more than the roughly 3 billion positions in one copy of the human genome. {{tag:general}} Real sequences are not random, though: related genes and repeats share stretches, so probe designers check each candidate against all known sequences. {{tag:general}}

The pairing is reversible. The **melting temperature** is the temperature at which half the duplexes have come apart. It rises with length and usually with the share of G and C, and depends on salt and on chemicals such as formamide that weaken pairing. {{tag:general}} A standard way to estimate stability adds up contributions from each pair of neighbouring bases, the nearest-neighbour model[@santalucia1998]. Conditions that tolerate only near-perfect matches are called **stringent**.

### Antibodies

An [[antibody]] is a Y-shaped protein made by the immune system. The tips of the Y bind a particular small patch, the [[epitope]], on a target called the antigen. {{tag:general}} Researchers attach a dye, an enzyme, a metal atom or a DNA tag to antibodies to mark where a protein is.

Binding is by shape and chemistry, not by a simple pairing rule, so you cannot predict it from sequence in the way you can for a probe. {{tag:general}} An antibody may bind other things, and one that works on one kind of preparation may fail on another because proteins are folded or exposed differently.

An international working group noted that proteins are near their native form in some assays, such as flow cytometry, and wholly or partly unfolded in others, including staining of tissue (immunohistochemistry). It therefore proposed that an antibody be validated for each application by at least one of five strategies[@uhlen2016]:

| Strategy | The question it asks |
| --- | --- |
| Genetic | Does the signal fall when the target gene is removed or turned down? |
| Orthogonal | Does the signal agree, across samples, with a method that uses no antibody? |
| Independent antibody | Do two antibodies against different parts of the target agree? |
| Tagged protein | Does the signal match that of a tag added to the target? |
| Capture and mass spectrometry | Is the target what the antibody actually pulls out? |

Not every strategy fits every sample. The group notes, for example, that the genetic strategy cannot be used on human tissue samples, and that the last strategy suits applications that pull proteins out of solution[@uhlen2016].

## Which method reads which

| Molecule | Recognised by | Example spatial method | Covered in |
| --- | --- | --- | --- |
| Chosen RNAs | Hybridization probes, imaged | MERFISH[@chen2015] | [Chapter 14](14-merfish.html) |
| Polyadenylated RNA, genome wide | Capture on barcoded surface, then sequencing | Spatial transcriptomics arrays[@stahl2016] | [Chapter 18](18-spot-arrays.html) |
| DNA (copy number and clones) | Capture and sequencing | slide-DNA-seq[@zhao2022] | [Chapter 27](27-genomics.html) |
| Histone marks | Antibody guides an enzyme that tags nearby DNA, then sequencing | spatial-CUT&Tag[@deng2022cuttag] | [Chapter 26](26-epigenomics.html) |
| Chosen proteins, fluorescence | DNA-tagged antibodies read in cycles | CODEX[@goltsev2018] | [Chapter 22](22-cyclic-if.html) |
| Chosen proteins, mass | Metal-tagged antibodies, mass cytometry | Imaging mass cytometry[@giesen2014] | [Chapter 23](23-imc-mibi.html) |
| Metabolites, lipids, peptides, glycans | Their own mass, no label | Mass spectrometry imaging[@buchberger2018] | [Chapter 24](24-mass-spec-imaging.html) |

Two patterns run through the table. **Targeted** methods measure a list you choose in advance, using a probe or antibody for each item. **Untargeted** methods record whatever their chemistry captures, which is broader but never everything. {{tag:general}}

<details class="deeper"><summary>Go deeper: why a G-C-rich probe is not simply a better probe</summary>

The simplest estimate for very short DNA strands, sometimes called the Wallace rule, is `Tm = 2 x (A + T) + 4 x (G + C)` in degrees Celsius. {{tag:general}} For `ATGGCTCA` there are 4 A or T and 4 G or C, giving `2 x 4 + 4 x 4 = 24`.

It ignores the order of bases, salt and concentration, so do not use it for real probe design. The nearest-neighbour model accounts for order[@santalucia1998].

A probe set must also behave well together. All probes see the same temperature and buffer, so designers aim for similar melting temperatures. A very G-C-rich probe may stay stuck to imperfect matches under conditions that are right for the others, and strands that pair with themselves or with each other are unavailable for the target. {{tag:general}}
</details>

## Common confusions

- **Gene expression is not protein activity.** An mRNA count is neither a protein count nor a measure of whether the protein is switched on.
- **The same DNA does not mean the same cell.** Cells differ mainly in which genes they use.
- **A detected signal is not proof of identity.** Probes can bind related sequences and antibodies can bind other proteins.
- **"Whole transcriptome" does not mean every molecule.** It describes which genes can be captured, not the fraction of molecules recovered.
- **A zero is not proof of absence.** The molecule may have been degraded, hidden or missed.

## Check yourself

<details class="answer"><summary>1. Write the reverse complement of 5'-GGATC-3'.</summary>

5'-GATCC-3'. Pair each base (CCTAG, reading 3' to 5'), then write it 5' to 3'.
</details>

<details class="answer"><summary>2. Why does RNA break more easily than DNA?</summary>

Its sugar has an extra hydroxyl group that can attack the backbone, and enzymes that destroy RNA are widespread.
</details>

<details class="answer"><summary>3. A probe set targets an mRNA, and the protein is absent by antibody staining. Is one result necessarily wrong?</summary>

No. mRNA and protein levels can differ. Either measurement could also have failed, so check controls.
</details>

<details class="answer"><summary>4. Which class of method would you consider for mapping an unknown lipid change?</summary>

Mass spectrometry imaging, since it needs no probe or antibody chosen in advance. Identification of the detected mass then needs further work.
</details>

<details class="answer"><summary>5. Why is an antibody validated for western blots not automatically good on tissue sections?</summary>

The protein is prepared differently, so the epitope may be hidden or changed, and the mix of other proteins available for off-target binding differs.
</details>

## What is not covered or not verified here

- The molecular biology background is textbook material and is marked as general knowledge rather than checked here.
- The 1970 central dogma article has no abstract in PubMed; only its record was checked, and the statement of the dogma is given from general knowledge.
- Most other sources were checked at abstract level; the reference list states this for each.
- Methods in the table are single examples. Their sensitivity, resolution and sample requirements are not compared here.
- Small regulatory RNAs, glycans beyond a mention, and RNA modifications are not covered.

## References

{{references}}
