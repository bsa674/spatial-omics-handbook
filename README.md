# Spatial Omics Handbook

A free handbook for people new to spatial omics: how molecules are measured in tissue without losing track of where
they were. It has animated 3D scenes, interactive widgets, worked examples in Python and R, pipeline case studies and a
software atlas.

**Read it:** https://bsa674.github.io/spatial-omics-handbook/

> **Please read this first.** The handbook was written with AI assistance and has **not** been reviewed by a subject
> expert. Many sources were checked by abstract only, the pipelines described were not installed or run, and product
> and software facts are dated November 2026. Check the cited sources before relying on or teaching any statement.

## Build it yourself

Needs Node.js 22. Environments for the examples are described in `content/00-setup.md`.

```
npm install
node build.mjs            # complete local copy in site/, using whatever results you have produced
node build.mjs --public   # the published copy in docs/
node check.mjs            # opens every page in installed Chrome and reports problems
```

Some figures are left out of the published copy and the repository, because permission to republish their data is
unclear. Run the chapter's script (it downloads from the original source) and rebuild to see them.

## Layout

| Folder | Contents |
| --- | --- |
| `content/` | chapters in Markdown, glossary |
| `src/` | 3D scenes, widgets, diagrams, styles |
| `examples/` | worked example scripts |
| `research/` | reference records and links |
| `docs/` | the built public site |

## Corrections

Open an issue with the chapter, the sentence and, if you can, a source.

## Licence

Text and drawings CC BY 4.0, code MIT. See `NOTICES.md` for third-party data and software.
