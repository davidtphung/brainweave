# Brainwave · MRI artery evaluation

[Explore the scoring area](https://brainwave.davidtphung.com/lattice/#view=tests&id=arteries) · [Native optic tract example](https://brainwave.davidtphung.com/lattice/#view=tests&id=arteries&series=PD&grid=detail&pos=185%2C267%2C111) · [Summary and source hashes](../data/arteries.json)

**The same predictions scored higher when the authors evaluated a smaller area.** Across 1,957 structural MRI sequence observations, the average Dice overlap is 0.522890 across each full image and 0.664944 inside a template region around the Circle of Willis. The comparison changes the area being scored. It supplies no evidence of a training improvement.

## Sources and scope

Sabrowsky-Hirsch B, AlShenoudy A, Thumfart S, Giretzlehner M, Scharinger J. [Brain Artery Segmentation for Structural MRI](https://openreview.net/forum?id=KXmiNZYuBR), MIDL 2024. This reanalysis uses the [authors’ methods and score tables](https://github.com/risc-mi/cerebral-artery-segmentation/tree/ceccce53fe159e66f571d951d492126c2d527b7e/midl2024) at the named revision, retrieved 31 December 2026. The paper is a bibliographic link. Methods and reported numerical claims were checked against the authors' repository.

- Read the [repository license](../credits/LICENSE-arteries.txt) and both descriptions before admitting the results. The repository materials are under Apache 2.0. Our changes compute paired aggregates and convert the evaluation region to two display levels. Each original input has a revision, URL, size and SHA-256 in the summary. No raw result rows or participant identifiers ship here.
- [IXI](https://brain-development.org/ixi-dataset/) and [TubeTK](https://public.kitware.com/Wiki/TubeTK/Data) are underlying cohorts. We did not ingest their scans, the authors' trained weights or individual vessel masks. The IXI provider's site was unavailable here. Separate conditions apply to the [older annotation work](https://github.com/risc-mi/cerebral-artery-annotation). No permission for these resources is inferred from the MIDL repository.
- The authors generated **PREDICTED** reference labels on angiography, registered structural sequences to those images and scored predictions against the transferred labels. Dice is twice the intersection divided by the sum of both mask sizes. This study recomputes averages from the published Dice values, without rerunning registration, segmentation or training. Correlated prediction and registration errors can affect both sides. The scores cannot validate a surgeon's anatomy or measure flow, nerve endings, capillary visibility or connectivity.

## Paired audit

[Plan recorded before the tables were inspected](ARTERIES.md), commit `b04a6eb`. Each table supplied 2,626 unique (scan key, sequence) pairs. All keys matched. Both tables contained only finite Dice values within [0, 1]. No zeros, missing fields, duplicates or unmatched keys occurred. The 669 distinct stems are the strings left after removing the sequence suffix. Multiple sequences share stems. Neither unique participant counts nor fold assignments were established from these rows. Independent CSV and SQL joins agreed on every sequence mean within 1e-12.

| Sequence | Paired rows | Full | Region | Mean difference | Middle 95% of resampled differences | Higher / lower |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| PD | 569 | 0.574586 | 0.700270 | 0.125683 | 0.12183 to 0.12948 | 566 / 3 |
| T2 | 666 | 0.527615 | 0.669057 | 0.141442 | 0.13812 to 0.14458 | 664 / 2 |
| T1 | 569 | 0.492287 | 0.644008 | 0.151721 | 0.14822 to 0.15518 | 567 / 2 |
| MPR | 64 | 0.458284 | 0.609461 | 0.151176 | 0.13760 to 0.16365 | 63 / 1 |
| FL | 89 | 0.399132 | 0.582059 | 0.182927 | 0.17415 to 0.19138 | 89 / 0 |
| Structural, per scan | 1,957 | 0.522890 | 0.664944 | 0.142054 | 0.13914 to 0.14474 | 1,949 / 8 |
| Structural, equal sequence weights | 1,957 | 0.490381 | 0.640971 | 0.150590 | 0.14626 to 0.15495 | 1,949 / 8 |
| MRA, separate angiographic reference | 669 | 0.910734 | 0.935202 | 0.024469 | 0.02298 to 0.02604 | 655 / 14 |

Differences use unrounded means. The per-scan regional result rounds to 0.66, and PD rounds to 0.7 as reported by the authors for five-fold cross-validation. Equal weights give a different result because sequences have unequal counts. Several sequences appear in only one cohort, so a comparison mixes acquisition and cohort effects. The FL and MPR labels retain their original codes. Ranges are descriptive paired group bootstraps conditional on the released rows. For each subset, sort distinct stems, draw as many stems as present with replacement 2,000 times using PCG64 seed 143, keep all their paired rows and calculate the linear 2.5th and 97.5th percentiles. No claim about a new patient or a test of statistical significance follows.

## Where the boundary falls

[Exploratory spatial plan](FRAME.md), commit `c241ea0`. The **MODELED** display combines the authors' template evaluation region with [Cell Locator](https://github.com/BICCN/cell-locator/releases/tag/0.3.0-2022-07-25) components. The symmetric MNI 2009b MRI template has 152 contributors. The human reference labels form a separate parcellation. See [template terms](../credits/LICENSE-MNI.txt), [Allen Institute license](../credits/LICENSE-CellLocator.txt) and [input records](../data/arteries.json). These references are separate from the two validation cohorts.

All native grids are 394 × 466 × 378. To obtain right, anterior, superior coordinates in mm, negate the first two world coordinates of the mask's LPS header. This yields (−98 + 0.5i, −134 + 0.5j, −72 + 0.5k) at zero-based voxel centers. The MRI and label grids have the same transform. Exact grid agreement says nothing about per-scan alignment error. The mask is the authors' published evaluation region, with a Slicer editing status of “inprogress”. The mask is **not a segmentation of blood vessels**.

The stored positive label is 2. Its actual inclusive extent is [112,187,35] through [284,338,143]. The 1,630,889 positive voxels cover 203,861.125 mm³ of template space. Two counting methods found intersections with 86 atlas labels. Of the positive voxels, 604,500 have no atlas label. Overlap includes tissue and background and cannot establish arterial supply. The viewer starts inside the optic tract at RAS (−6, 0, −16) mm. Each region jump selects the in-mask labeled point closest to the centroid of those points. The whole view samples even voxel centers. The native crop contains every positive voxel and uses all 0.5 mm centers in its bounds. Intensity, label and mask values agree at all 590,337 shared centers. The full native grid supplies all counts, independent of display resolution.

## Reproduction

Run inside this directory with Python 3.12, NumPy 2.3.5 and GitHub CLI for the public API. The default offline tests use only released summaries and voxel data. The acquisition command reads the six checksum-pinned source files into memory. It makes no GitHub changes. No model download, scan or patient record is needed.

```sh
python3 -B test_audit.py
python3 -B audit.py --fetch --verify
# Or use a private directory arranged like the pinned upstream revision.
python3 -B audit.py --inputs "$PRIVATE_SCORE_DIRECTORY" --verify
```

Omit `--verify` only to regenerate the released files. From the repository root, rebuild with `node operations/build_research.mjs`. Serve `dist/launch` on loopback at port 8243 and run `python3 -B operations/evidence/check_browser.py` with Playwright and Chromium installed. The checks move the crosshair, inspect the optic tract and pons, restore pixel-identical sections from a link, change the sequence, test touch selection, corrupt a volume, recover it and validate four screen widths.
