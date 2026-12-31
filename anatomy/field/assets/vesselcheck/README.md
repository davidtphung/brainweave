# A local contrast check on a possible cortical vessel fork

**The predicted outline had 1.46% more contrast than translated copies.** It won on 19 of 24 paired sections but missed the [planned](PLAN.md) 10% minimum. The criterion for a concentration of edges required both a gain of at least 10% and 18 slab wins. Keep this layer labeled **PREDICTED**. The contrast result does not settle the presence of a branch or the accuracy of the mask.

The [field](https://brainwave.davidtphung.com/anatomy/field/#v=1&view=fork&mode=1&z=2962&overlay=1) is a selected crop of one person's H01 temporal cortex. Every EM section contributes a contrast estimate. Two neighboring sections share one 66 nm mask slab. All 24 slabs are correlated. This is a new comparison on previously inspected data. It has no independent specimen or expert outlines.

## Reading the comparison

Across 48 sections we identified 76,396 adjacent pixel pairs with unlike predicted labels. We kept 72,596 pairs after requiring a 17-pixel margin for every comparison. Each pair contributes the absolute difference between its measured 8-bit grayscale values. The controls repeat that subtraction on the same image, moving both endpoints together by eight different offsets. Each axis moves by −8, 0 or 8 image pixels, excluding the unmoved case. One pixel spans a nominal 64 nm. We use identical pair support with no wraparound.

| Translation step | Probe separation | Edge | Eight-shift mean | Gain | Slabs with higher contrast |
| --- | ---: | ---: | ---: | ---: | ---: |
| **8 px, primary** | 1 px | 26.4723 | 26.0908 | +1.46% | 19 / 24 |
| 4 px | 1 px | 26.4723 | 26.2135 | +0.99% | 12 / 24 |
| 16 px | 1 px | 26.4723 | 25.4697 | +3.94% | 21 / 24 |
| 8 px | 3 px | 39.7147 | 39.4423 | +0.69% | 13 / 24 |

Each section receives equal weight in its slab. The overall gain divides the difference in equally weighted slab means by the control mean. The primary estimate was positive on 33 of 48 sections. In the uncertain interval 2943–2957, 13 of 15 sections favored the supplied location, averaging 27.1584 versus 26.6125. The change in win count under smaller shifts illustrates dependence on control distance. Section 2969 had the largest positive difference (+1.6869 intensity levels) and 2962 the most negative (−1.0604).

**Failure case.** In section 2962, the predicted boundary between image coordinates (81, 116) and (82, 116) has a difference of 7 levels. Its displaced copies average 65.5. This was deliberately selected as the weakest pair on that section. Other membranes, contents, image texture and averaging affect these values. A local gradient can fall inside a wall or outside a profile. Neither a high nor a low score can identify an individual label error. No changes were made to the prediction.

## Sources and limits

The [verified H01 inputs](../capillary/README.md) use Shapson-Coe et al., [Science 2024](https://doi.org/10.1126/science.adk4858), Lichtman laboratory at Harvard University and Connectomics at Google. [Section Atlas](https://github.com/adriandarian/3D-histological-reconstruction/blob/93486a6f9447569c9c77909c120589518183635d/docs/H01_VASCULAR_FORK.md) supplied the grayscale crops and processed prediction under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Our derived file adds contrast statistics, offsets and selected example coordinates. The mask includes enclosed cell contents. The display mesh is excluded.

[Expert-corrected V1 lumen references](https://www.ebi.ac.uk/biostudies/bioimages/studies/S-BIAD3187) pertain to a different crop. The [authors’ repository](https://github.com/timvanderleest/Vessel-Ultrastructure-Analysis/tree/f873001e5e1f87622b7f0996a7c58ba0eda556c4) supplies code. The [secondary V1 report](https://github.com/adriandarian/3D-histological-reconstruction/blob/93486a6f9447569c9c77909c120589518183635d/docs/H01_CAPILLARY.md) lists no individual data license for that annotation set. Direct archive checks were unavailable. We did not reuse those labels. Access to [BvEM](https://huggingface.co/datasets/pytc/BvEM) was also unavailable, leaving grid correspondence and use terms unverified. Matched, independently traced sections remain necessary to test boundary error and branching.

## Reproduce

Use Python 3.12 and NumPy 2.3.5 from this directory. Run offline on the checked-in inputs.

```sh
python3 -B contrast.py
python3 -B test_contrast.py -v
```

The default check compares the entire [output](results.json) byte for byte. Supply `--output` with an unused path to save a new copy. The tests independently rebuild all comparisons from coarse mask transitions, check all eight primary shifts and weak examples, and exercise aligned and translated synthetic squares. They reject flat controls, unsupported grids, invalid masks and a modified input. The first test run found a tuple-versus-array difference in the in-memory representation of offsets. Normalizing tuples to arrays fixed the check with no change to published bytes.
