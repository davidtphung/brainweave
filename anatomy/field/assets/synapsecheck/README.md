# How marker proximity changes across one human image

In a human frontal cortex image, **15 of 318** eligible vGLUT1 peaks had a HOMER1 peak within 300 nm in the image plane. That count stayed above the median of nearby shifted controls after each of 16 regional omissions. It tied the control median at one of 81 hypothetical channel placements. **The result fell short of the planned consistency rule.**

The check uses the same single donor and image as the earlier marker analysis. No independent donor was available. Nearby fluorescent markers alone cannot identify a synapse, a terminal or a functional connection.

## Changes in the comparison

Each qualifying vGLUT1 peak contributes at most one count, even if several HOMER1 peaks are nearby. A HOMER1 peak can contribute to several counts. Controls move only the HOMER1 coordinates. The median and range describe the resulting counts across translations. They are neither confidence limits nor evidence from separate samples.

| Region and controls | Eligible vGLUT1 peaks | Observed | Median across controls | Range across controls | Difference in percentage points |
| --- | ---: | ---: | ---: | ---: | ---: |
| Inner square, original 80 translations | 318 | 15 (4.72%) | 8.5 | 3–17 | +2.04 |
| Inner square, 16 shorter translations | 318 | 15 (4.72%) | 11 | 5–14 | +1.26 |
| Perimeter band, 16 shorter translations | 48 | 2 (4.17%) | 1 | 0–6 | +2.08 |

The central count stays fixed while the choice of controls changes the size of the difference. Shorter translations sample nearby tissue. They move the second channel along either axis or a diagonal by 16 or 20 pixels per active axis, about 0.79–1.40 µm in total. No translation wraps around the image.

The original count used x and y from 128 through 895. The perimeter band includes peaks 32 through 63 pixel steps from the nearest edge pixel. A 64-pixel gap separates the two regions. Together they account for 366 of 555 vGLUT1 peaks. The other 189 lie in the excluded margins. Both comparisons use all 266 HOMER1 candidates. The perimeter contributed no vGLUT1 peaks to the earlier count, but the detector threshold used the whole image. Two matches in this band provide a limited within-image check.

## Reading the spatial checks

**Hypothetical displacement.** Moving HOMER1 up to four pixels in each direction gave counts of 10–20. Each placement has its own 16 translated controls. In 80 placements the count exceeded the matched median. Moving four pixels right and four up gave **10 against 10**, the only tie. None fell below. The largest diagonal displacement is about 280 nm at the source pitch. This range tests sensitivity only. The actual channel registration error is unknown. No correction was selected.

**Region removed.** Divide the inner square into 16 tiles, each 192 pixels or about 9.49 µm wide. Assign each vGLUT1 location to one tile. Neighbors across tile boundaries still count. The tile starting at (512, 512) contributed 3 matches among 17 peaks. Removing it left 12 among 301 against a newly computed control median of 10. All 16 omissions retained a positive difference, even though some individual tiles had no matches. Each omission shares most of its peaks with the others.

The [analysis plan](PLAN.md) was fixed before these checks in revision `1c97c0a`, after the initial full-field results were known. The strict rule required both regional counts, all 81 placements including zero, and all 16 omissions to exceed their respective control medians. These comparisons are descriptive and correlated. They cannot separate channel bleed-through, blur, chance, shared tissue structure or marker specificity.

## Evidence and source

Briel N, Pratsch K, Roeber S, Arzberger T and Herms J. [Brain Pathology, DOI 10.1111/bpa.12914](https://doi.org/10.1111/bpa.12914). [AstSyns source and ethics statement](https://github.com/nes-b/AstSyns/tree/d392e15c58c3054b2115dd0ac7d5227944e81062) · [Image and channel receipts](https://brainwave.davidtphung.com/anatomy/field/assets/puncta/index.json) · [Apache License 2.0](https://brainwave.davidtphung.com/anatomy/field/assets/puncta/LICENSE.txt) · [Original peak coordinates](https://brainwave.davidtphung.com/anatomy/field/assets/peaks.json). Brainwave calculated the additional spatial comparisons from the published detector planes and the earlier peak estimates. Research use only.

* **MEASURED** covers two 16-bit fluorescence planes from one 1,024 × 1,024 field, sampled at 49.42058556 nm per pixel. The authors’ example assigns the channels to vGLUT1 and HOMER1.
* **PREDICTED** covers candidate marker locations obtained after smoothing, percentile thresholding and local peak selection. The 300 nm distance is a comparison rule. Detector pitch alone cannot establish molecular resolution.
* **GAP** covers channel registration error, an independent donor, partner labels and confirmation of synaptic function. Nothing here joins this sample to H01 or to traced axon endpoints.

In this search, [the human neuron coculture example](https://github.com/Bemarcru/Python_test_repository/tree/41f3d8686ddda1c3d2a3b0f5005da8d502e0a18b) used an artificial synapse formation assay. [DoGNet adaptations](https://github.com/RodrigoSVieira12/DOGNET-Alzheimers/tree/97dbd50c9e0b2cd19809b239a275412f60afd7dd) identified their laboratory images as proprietary. Neither supplied a second eligible donor. Network access to EBI, Figshare and Zenodo was unavailable. Independent replication still requires a separately documented specimen and channel registration controls.

## Output and reproduction

[metrics.json](metrics.json) contains the two regional summaries, their individual control counts in `shifts` order, all 81 `offsets` and the 16 `tiles`. Coordinates are zero-based, with x right and y down. Offsets give the movement of HOMER1. Tile positions are upper left corners. The denominator for `withoutCount` is `central.eligible − tile.eligible`. Recompute the median of the remaining pooled counts for each omission. The output pins SHA-256 hashes of the plan, the uncompressed detector data and the exact original peak table.

Run from `operations/synapsecheck` using Python 3.12, NumPy 2.3.5, SciPy 1.17.0 and Node 24. All input files are in the source checkout. No network access is needed.

```sh
python3 -B sensitivity.py
python3 -B test_sensitivity.py
node --test verify.test.mjs
```

The default command compares the result byte for byte with the stored JSON. Use `--output` with a new path to save a separate result. Python checks repeat peak detection from both planes, test translation direction, exact radius inclusion, empty samples and corrupt input. The independent Node check uses squared integer distances to reproduce the regional, omission and displacement counts and medians.
