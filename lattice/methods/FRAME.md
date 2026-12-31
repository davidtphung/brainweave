# Displaying the evaluation region

Exploratory display plan, 31 December 2026. The score plan predates reading either score table. This separate display check follows inspection of the tables, the authors' region mask and its positive extent. It precedes computing Allen label overlaps.

The 2024 group provides a template-space evaluation mask. Their report states that they resampled the region into each scan. It marks the **area where overlap was scored**, including background. Positive values do not trace an artery. The published instruction and mask header identify a symmetric ICBM 2009b reference. The header contains a Slicer work status of `inprogress`. We cannot verify the actual per-scan resampling, registration errors or evaluation against each scan.

1. Recheck versioned source bytes and the NRRD header. Convert the LPS world axes to RAS millimetres and require all grid centers to coincide with the Cell Locator MNI152NLin2009bSym reference. No brain-to-brain fit. Stop if the shape, spacing or orientation disagrees.
2. Use every positive voxel, including disjoint components. Use the binary data for the bounding box, never Slicer's cached editing extent. Verify volume and per-label counts independently. Keep label zero as unassigned. A shared location is a spatial intersection and implies no blood supply, cell identity or functional association.
3. Preserve 0.5 mm sampling for a crop containing the entire positive extent. For context offer the whole template at even centers (1 mm). Compare all common centers in both resolutions. Always report overlap counts from the full grid.
4. Keep the 152-contributor population MRI template, the anatomical parcellation and the held-out segmentation scores distinct. Show coordinates in each direct link. Do not use this region to register the separate 3D model, H01, an individual or the mouse stacks.
