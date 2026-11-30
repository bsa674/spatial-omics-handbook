# Computing and file formats

<p class="lede">A spatial experiment ends as files: very large pictures, long lists of molecules, tables of counts and a record of how they fit together. This chapter explains those files, what they cost to store and open, and how to run an analysis so that someone else can run it again.</p>

<p class="meta">Chapter 29. Reading time about 12 minutes. Helpful first: [microscopy](05-microscopy.html), [sequencing and barcodes](06-sequencing.html) and [the maths you need](08-maths.html).</p>

## What you will be able to do

- Name the kinds of data in a spatial data set and the files that usually hold them.
- Estimate how large an image or a count table will be.
- Explain sparse storage, chunks and image pyramids.
- Say what a workflow manager and a container are for.
- Avoid common ways of loading data wrongly without noticing.

**Evidence labels.** A numbered superscript points to a source in the reference list, which says how it was checked. {{tag:general}} marks standard background not checked against a source here. {{tag:teach}} marks invented numbers.

## Five kinds of thing to keep

Whatever the instrument, a spatial data set is usually made of a few kinds of object. The SpatialData framework names five[@marconato2025]:

| Element | What it is | Example |
| --- | --- | --- |
| Images | Pictures made of pixels | A stained section, fluorescence channels |
| Labels | Pictures whose pixel values are object numbers | A mask saying which pixel belongs to which cell |
| Points | Single positions | Each detected RNA molecule with its gene |
| Shapes | Outlines or circles | Cell borders, capture spots, drawn regions |
| Tables | Measurements and annotations | Counts of each gene in each cell or spot |

What ties them together is a [[coordinate transformation]]: the shift, rotation and scaling that places each object in one shared frame. The framework stores these with the data[@marconato2025].

{{include:29-computing-elements}}

If the transformations are lost, the parts still open, but they no longer say where anything is relative to anything else. Treat them as data. {{tag:general}}

## Files you will meet

A [[file format]] is the agreed layout of bytes in a file. [[metadata]] is data about the data: pixel size in micrometres, channel names, units, which sample, which software version. {{tag:general}}

| Content | Common formats | Notes |
| --- | --- | --- |
| Raw sequencing reads | FASTQ, usually gzip compressed | Text: sequence and quality per read {{tag:general}} |
| Images | TIFF, OME-TIFF, OME-Zarr, vendor formats | See below |
| Molecule lists | CSV, Parquet | Parquet stores columns separately and compressed {{tag:general}} |
| Count tables | Matrix Market, HDF5, `.h5ad` | Usually sparse {{tag:general}} |
| R objects | RDS | Tied to R and package versions {{tag:general}} |
| Cell outlines and regions | GeoJSON, polygon tables | {{tag:general}} |

**Images.** TIFF is a long-established container for pictures. The Open Microscopy Environment (OME) defined a shared model for microscopy metadata[@goldberg2005], and **OME-TIFF** carries it inside TIFF. **OME-Zarr** is a newer layout built for very large images[@moore2023]. The group developing it presents it as a complement to OME-TIFF and HDF5, not a replacement, and notes that OME-TIFF remains a safe choice where people rely on proprietary viewing software[@moore2021].

**Tables.** In Python, **AnnData** holds a matrix of observations by variables together with annotations of both[@wolf2018], saved as `.h5ad`. In R, **SpatialExperiment** is the Bioconductor container for spatial transcriptomics data[@righelli2022], and Seurat has its own object[@hao2024]. Converting between them can drop fields, so check what arrived. {{tag:general}}

## How big is it?

An uncompressed image takes `width × height × channels × focal planes × bytes per pixel`. A 16-bit pixel is 2 bytes. {{tag:general}}

The OME-NGFF authors built a test image typical of cyclic immunofluorescence: 64,000 by 64,000 pixels with 8 channels, 86 GB in their files[@moore2021]. The arithmetic shows where that comes from: `64,000 × 64,000 × 8 × 2 bytes` is about 66 GB, and storing smaller copies for zooming (below) adds about a third.

Now multiply by rounds and focal planes in an imaging experiment. Raw data can run to terabytes, which is why instruments often process images and discard some raw files. Find out what is discarded before the experiment, not after. {{tag:general}}

### Chunks and pyramids

You rarely need a whole image at once. Two ideas make that possible. {{tag:general}}

- A [[chunk]] is a small tile stored and read on its own. Opening a region reads only the chunks that touch it.
- An [[image pyramid]] stores the picture again at half the width and height, then half again, so that a zoomed-out view reads a small copy. Each level has a quarter of the pixels of the one before, so all the extras together add about a third.

{{include:29-computing-chunks}}

With chunks of 256 by 256 pixels, as in that benchmark[@moore2021], a window of 1,024 by 1,024 pixels in one channel needs 16 chunks, about 2 MB, if it lines up with the tile edges. One whole channel of the test image is about 8 GB. {{tag:teach}}

In the authors' benchmark, reading chunks from local disk was similar for Zarr and HDF5 and much faster than for plain TIFF. On cloud storage, Zarr was at least ten times faster than HDF5. The cost: their Zarr copy of this image consisted of about 700,000 small files, which are slow to copy from place to place[@moore2021]. The benchmark used uncompressed synthetic data and one Python setup[@moore2021].

[[lazy loading|Lazy loading]] means opening a data set without reading it all: values are fetched when a calculation asks for them. SpatialData uses it for data larger than memory[@marconato2025].

## Count tables are mostly zeros

Most genes are not detected in most cells or spots. A [[sparse matrix]] stores only the non-zero values with their positions. {{tag:general}}

Suppose 500,000 cells and 5,000 genes, with 5% of entries not zero. Written out in full with 4 bytes each, the table takes `500,000 × 5,000 × 4 = 10 GB`. Stored sparsely with 4 bytes for a value and 4 for its position, it takes `125 million × 8 = 1 GB`. {{tag:teach}}

Some operations destroy sparsity. Subtracting each gene's mean turns nearly every zero into a non-zero number, and a table that fitted in memory no longer does. {{tag:general}}

## Worked example: sizes and two traps

{{example:formats}}

### Run it yourself

Environments and data: see [Set up and download](00-setup.html).

In PowerShell, from the project folder:

```powershell
conda run --no-capture-output -n spatial-py python examples/08_formats_and_sizes.py
conda run --no-capture-output -n spatial-py node build.mjs
```

Running the script replaces the results shown above with yours after the rebuild. The results as first published are saved in `examples/output_original/`. Some sentences in the results and elsewhere in the chapter quote the original numbers or settings and will not change by themselves.

- Edit `examples/08_formats_and_sizes.py`.
- This one measures sizes and has no analysis settings. Try pointing it at another table, or adding another file format to compare.

## Software families

- **Python.** The scverse project is a community ecosystem for single-cell data analysis[@virshup2023]. It includes AnnData, Scanpy for single-cell style analysis[@wolf2018], Squidpy for spatial analysis and images[@palla2022squidpy] and SpatialData[@marconato2025].
- **R.** Bioconductor, with SpatialExperiment as a shared container[@righelli2022], and Seurat[@hao2024].
- **Viewers.** napari, QuPath, Fiji and vendor viewers show images with data on top. {{tag:general}}

[Chapter 40](40-software-atlas.html) lists tools by task. Pick the family your colleagues use unless a method you need exists only in the other. {{tag:general}}

## Making an analysis repeatable

### Scripts, not clicks

Write every step as code, keep it under version control, and record random seeds. Manual steps, such as drawing a region or choosing landmarks, should be saved as files and included. {{tag:general}}

### Environments and containers

A [[software environment]] is a recorded set of package versions, made for example with conda. A [[container]] goes further and packages the program together with the system libraries it needs, so it runs the same way elsewhere. Docker is widely used on personal machines {{tag:general}}; Singularity was designed to bring containers to shared scientific computing systems[@kurtzer2017].

### Workflow managers

A pipeline has many steps, each reading the output of earlier ones, often repeated over many fields of view. A [[workflow manager]] works out what depends on what, runs independent steps in parallel, and can restart where it failed. {{tag:general}} Two common ones:

- **Nextflow**, built around processes connected by streams of data, with containers[@ditommaso2017].
- **Snakemake**, built around rules that say which files are made from which, written in a Python-like language[@molder2021].

**nf-core** is a community collection of Nextflow pipelines with shared standards and review[@ewels2020]. Several [case studies](43-iss-nf.html) in this handbook use these tools.

A workflow manager makes a run repeatable. It does not make the analysis correct. {{tag:general}}

## Where the computing happens

| Place | Suits | Watch for |
| --- | --- | --- |
| Laptop or workstation | Processed tables, one or a few samples | Memory; large images need chunked reading |
| Shared cluster | Image processing, alignment of reads, many samples | Queues, storage quotas, no administrator rights |
| Cloud | Bursts of work, shared public data | Cost of storage and downloads; rules on human data |

{{tag:general}}

Before starting, estimate: size of raw data, size of intermediate files (often larger than the raw), peak memory of the hungriest step, and time for one sample multiplied by the number of samples. Test on a small crop first. {{tag:teach}}

## Keeping and sharing data

The **FAIR** principles ask that data be findable, accessible, interoperable and reusable, by machines as well as people[@wilkinson2016]. In practice: deposit data in a public archive, with metadata, processed files and code. {{tag:general}} Sequencing data commonly go to archives such as GEO, and images can go to the BioImage Archive, which accepts bioimaging data linked to publications in any format[@hartley2022]. Human data may need controlled access. {{tag:general}} See [atlases and datasets](41-atlases-datasets.html).

A [[checksum]] is a short fingerprint of a file. Compare it after every transfer, so that a half-copied file does not enter the analysis. {{tag:general}}

<details class="deeper"><summary>Go deeper: rows, columns and why access speed differs</summary>

A sparse table can be stored row by row (CSR) or column by column (CSC). With cells as rows, CSR gets one cell quickly, but getting one gene means scanning everything. CSC is the reverse. Plotting many genes from a large CSR table can be slow for this reason alone. {{tag:general}}

Chunk shape is the same trade for images. Flat tiles suit viewing one plane; cube-shaped chunks suit looking along depth or time. The benchmark above used square tiles for the large flat image and cubes for the volume[@moore2021].

Number type matters too. Raw counts are whole numbers. Normalised values are not, and storing them over the raw counts loses information that many later methods need. Keep both. {{tag:general}}

</details>

## Common confusions

- **"The file opened, so it is right."** Order, units and coordinate direction can be wrong with no error.
- **"Compressed size is memory needed."** A small file can expand many times when loaded.
- **"Coordinates are in micrometres."** They may be in pixels of one of several images, or the y axis may point downwards.
- **"Converting formats is harmless."** Channel names, pixel size or annotations can be dropped.
- **"A container makes results correct."** It makes them repeatable.

## Check yourself

<details class="answer"><summary>How large is one 16-bit channel of 20,000 by 20,000 pixels, uncompressed?</summary>

`20,000 × 20,000 × 2 bytes = 800 MB`. Four channels take 3.2 GB.

</details>

<details class="answer"><summary>Why does an image pyramid add only about a third to the size?</summary>

Each level has a quarter of the pixels of the one before: 1/4 + 1/16 + 1/64 and so on adds up to 1/3.

</details>

<details class="answer"><summary>When is a sparse matrix a poor choice?</summary>

When few entries are zero. Storing positions as well as values then takes more space than writing everything out.

</details>

<details class="answer"><summary>Two files list the same spots. Is it safe to paste their columns side by side?</summary>

No. The order may differ. Join them on the spot barcode and check that every barcode matched.

</details>

<details class="answer"><summary>What does a workflow manager add over running scripts by hand?</summary>

It tracks dependencies, parallelises independent steps, records what ran and can resume after a failure.

</details>

## What is not covered or not verified here

- File descriptions, storage arithmetic, computing choices and most practical advice are standard knowledge not checked against a source.
- The Scanpy, Squidpy, SpatialExperiment, Seurat, scverse, Singularity, Snakemake, FAIR, BioImage Archive and OME-Zarr papers were checked by abstract only; the Nextflow and nf-core letters have no abstract and were checked by their title and record only.
- Vendor output formats are not described here; see the [commercial platforms](c1-visium.html) chapters.
- No timing or memory benchmark of the analysis packages is cited, and the worked example measured one small table.
- Cloud providers, costs and graphics processors are not covered.

## References

{{references}}
