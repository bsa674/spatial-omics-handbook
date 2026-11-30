"""Worked example 8: what a count table costs in memory and on disk, and two ways to load it wrongly.

Data: Maynard et al. 2021, Nature Neuroscience, human cortex section 151673 (the files used by
04_visium_qc_clustering.py, in data/dlpfc/). They stay on this machine.

Needs: scanpy, anndata, h5py.   Run:  python examples/08_formats_and_sizes.py
It writes formats.md (the text shown in chapter 29) to examples/output/.
"""
import gzip
import tempfile
from pathlib import Path

import anndata as ad
import numpy as np
import pandas as pd
import scanpy as sc
from scipy import io, sparse

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data" / "dlpfc"
OUT = ROOT / "examples" / "output"

a = sc.read_10x_h5(DATA / "151673_filtered_feature_bc_matrix.h5")
X = sparse.csr_matrix(a.X)
n_spots, n_genes = X.shape
nonzero = X.nnz
density = nonzero / (n_spots * n_genes)
dense_bytes = n_spots * n_genes * 4                       # 32-bit numbers
sparse_bytes = X.data.nbytes + X.indices.nbytes + X.indptr.nbytes
duplicated = int(a.var_names.duplicated().sum())

# the same counts written four ways
sizes = {}
with tempfile.TemporaryDirectory() as tmp:
    tmp = Path(tmp)
    plain = ad.AnnData(X=X.copy(), obs=pd.DataFrame(index=a.obs_names), var=pd.DataFrame(index=a.var_names))
    np.save(tmp / "dense.npy", X.toarray().astype(np.float32))
    sizes["Every value written out (dense, 32-bit)"] = (tmp / "dense.npy").stat().st_size
    io.mmwrite(tmp / "m.mtx", X.astype(np.int32))
    text = (tmp / "m.mtx").read_bytes()
    sizes["Text list of non-zero values (Matrix Market)"] = len(text)
    sizes["The same text, gzip compressed"] = len(gzip.compress(text))
    for label, compression in [("AnnData `.h5ad`, sparse", None), ("AnnData `.h5ad`, sparse, gzip", "gzip")]:
        plain.write_h5ad(tmp / "x.h5ad", compression=compression)
        sizes[label] = (tmp / "x.h5ad").stat().st_size
    back = ad.read_h5ad(tmp / "x.h5ad")
    assert (back.X != X).nnz == 0 and list(back.obs_names) == list(a.obs_names)

# trap 1: the position file lists spots in its own order
pos = pd.read_csv(DATA / "tissue_positions_list.txt", header=None,
                  names=["barcode", "in_tissue", "row", "col", "y", "x"])
tissue = pos[pos["in_tissue"] == 1]
assert set(a.obs_names) <= set(tissue["barcode"])
tissue = tissue[tissue["barcode"].isin(a.obs_names)]
misplaced = int((tissue["barcode"].to_numpy() != a.obs_names.to_numpy()).sum())

mb = lambda b: f"{b / 1e6:,.1f} MB"
rows = "\n".join(f"| {k} | {mb(v)} |" for k, v in sizes.items())
ratio = sizes["Every value written out (dense, 32-bit)"] / sizes["AnnData `.h5ad`, sparse, gzip"]

(OUT / "formats.md").write_text(f"""This uses one real [capture array](18-spot-arrays.html) section, number 151673 of a human cortex study[@maynard2021]. The script is `examples/08_formats_and_sizes.py`. The sizes below were measured on this table; yours will differ.

**1. The table.** {n_spots:,} spots by {n_genes:,} genes is {n_spots * n_genes:,} possible entries, of which {nonzero:,} are not zero: {100 * density:.1f}%.

**2. In memory.** Held with every value written out, as 32-bit numbers, it takes {mb(dense_bytes)}. Held as a [[sparse matrix]], which records only the non-zero values and where they are, it takes {mb(sparse_bytes)}.

**3. On disk.** The same counts, written in several ways:

| How it was written | File size |
| --- | --- |
{rows}

The largest is {ratio:.0f} times the smallest. The script reads the compressed `.h5ad` back and checks that every count and every barcode is unchanged.

**4. Trap one: matching by order.** The positions of the spots come in a separate file. Both files describe the same {n_spots:,} spots under tissue, but in different orders: matched line by line, {misplaced:,} of {n_spots:,} spots would be given another spot's position. Nothing would raise an error, and the maps would look like noise. Always join on the barcode.

```python
pos = pos.set_index("barcode").loc[adata.obs_names]   # reorder to match the counts
```

**5. Trap two: gene names are not unique.** {duplicated:,} entries in this table share a gene symbol with an earlier entry. Code that looks a gene up by symbol may take one of them silently, or fail. Keep the stable gene identifier, and make symbols unique before indexing by them.

```python
adata.var_names_make_unique()      # appends -1, -2 to repeats
```
""", encoding="utf-8", newline="\n")
print(n_spots, n_genes, nonzero, f"{density:.4f}", dense_bytes, sparse_bytes, sizes, misplaced, duplicated)
