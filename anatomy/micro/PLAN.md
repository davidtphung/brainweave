# Can a simple vessel screen transfer between two microscopy stacks?

Recorded 2026-12-31 UTC after inspecting the first intensity stack and label histogram. The second TIFF intensities and labels have not been downloaded. Both file lists and OME metadata tags have been inspected. The procedures below are a small computational comparison. They cannot establish biological or clinical generalization.

## Material

Use [Teikari, Santos, Poon and Hynynen, 2016](https://arxiv.org/abs/1606.02382), [the authors' dataset](https://github.com/petteriTeikari/vesselNN_dataset/tree/7f965723457ab9f0b3c5d0d041d8eac0a8905430) and the [MIT notice](https://github.com/petteriTeikari/vesselNN_dataset/blob/7f965723457ab9f0b3c5d0d041d8eac0a8905430/LICENSE). Use only the two Poon 2015 mixed-size stacks. The accompanying crop table mentions mouse 2 and mouse 1. Avoid any independence claim beyond distinct image stacks. No images enter a human coordinate system. Document unknown absolute origin, orientation and registration error. Check local physical spacing from the OME Pixels tag, dimensions, bit depth, binary masks and the authors' substack table before display. The XML documents are extracts and may be truncated. Stop on ambiguity about the paired array shape or spacing.

The BM4D-denoised eight-bit fluorescence is **MEASURED** with processing. A published segmentation is a label reference, with uncertain annotation details and no documented individual grader reliability. Use **MODELED** for the mask and displayed surface. Algorithmic screens are **PREDICTED**. Avoid vessel-type, direction, velocity and perfusion claims. Never treat a connected component of the mask as a verified biological path.

## Frozen comparison

Use every pixel of every released plane. No resampling or masking by label for scoring. Optimize an integer threshold from 1 through 255 for pooled foreground Dice on mixedSize1 only. Choose the lowest cutoff among exact ties. Keep three separate prespecified inputs.

1. Reference method uses the denoised eight-bit intensity directly.
2. Smooth each XY plane with a Gaussian of standard deviation one pixel, reflect boundaries and round to nearest even eight-bit intensity.
3. Apply the same smoothing as 2. Subtract 0.35 times the 12-pixel Gaussian of the original plane to attenuate local background, clip to [0,255] and round to nearest even. All convolutions use float32 and SciPy defaults.

Select the better of 2 and 3 by development Dice. Prefer 2 on a tie. Save development scores, choices and code digest before retrieving the second pair. Apply all three frozen screens to mixedSize2. Show all exploratory scores, counts, precision, recall, foreground Dice, and per-plane confusion counts. Decision criteria for an optional default screen are a Dice gain of at least 0.01 for the preselected challenger compared with 1, both precision and recall of at least 0.75, and a drop of at most 0.02 on either of these two metrics. Otherwise retain 1 as the example. The published label is always the comparison reference. No autonomous replacement of a mask, geometry or graph entry.

The sample size is one development stack and one held-out stack. Individual pixels and adjacent planes are correlated, so there will be no voxel-wise p-values or confidence intervals implying independent samples. Report stack-level limitations and describe visible failures. Threshold changes by a visitor are exploratory and reset to the fixed rule. Any later refit requires new independent data for a transfer claim.
