This uses one real [capture array](18-spot-arrays.html) section, number 151673 of a human cortex study[@maynard2021]. The script is `examples/08_formats_and_sizes.py`. The sizes below were measured on this table; yours will differ.

**1. The table.** 3,639 spots by 33,538 genes is 122,044,782 possible entries, of which 8,021,506 are not zero: 6.6%.

**2. In memory.** Held with every value written out, as 32-bit numbers, it takes 488.2 MB. Held as a [[sparse matrix]], which records only the non-zero values and where they are, it takes 64.2 MB.

**3. On disk.** The same counts, written in several ways:

| How it was written | File size |
| --- | --- |
| Every value written out (dense, 32-bit) | 488.2 MB |
| Text list of non-zero values (Matrix Market) | 99.2 MB |
| The same text, gzip compressed | 24.0 MB |
| AnnData `.h5ad`, sparse | 66.0 MB |
| AnnData `.h5ad`, sparse, gzip | 19.3 MB |

The largest is 25 times the smallest. The script reads the compressed `.h5ad` back and checks that every count and every barcode is unchanged.

**4. Trap one: matching by order.** The positions of the spots come in a separate file. Both files describe the same 3,639 spots under tissue, but in different orders: matched line by line, 3,639 of 3,639 spots would be given another spot's position. Nothing would raise an error, and the maps would look like noise. Always join on the barcode.

```python
pos = pos.set_index("barcode").loc[adata.obs_names]   # reorder to match the counts
```

**5. Trap two: gene names are not unique.** 24 entries in this table share a gene symbol with an earlier entry. Code that looks a gene up by symbol may take one of them silently, or fail. Keep the stable gene identifier, and make symbols unique before indexing by them.

```python
adata.var_names_make_unique()      # appends -1, -2 to repeats
```
