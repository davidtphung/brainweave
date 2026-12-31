# Human tissue fields · 1.9

Choose Markers to inspect a candidate pair, or open H01 EM, Capillary or Fork to step through physical sections. The sections sample fixed tissue. The depth slider does not represent time. Use Arteries to rotate the reconstructed wall and follow graph paths. Retina compares two independent optical angiograms.

## Examine predictions

Select **Examine predictions** under Markers, H01 EM, Capillary or Fork. Each study retains the underlying camera in the URL. Closing the panel restores the original view. Only the selected study downloads its data.

- [Marker alignment](./#v=1&view=markers&check=synapses&offset=40) compares 81 placements with 16 local shifts each. Arrow keys move one pixel. In the same field, [one tie](./#v=1&view=markers&check=synapses&offset=8) defeats the strict consistency test. [Methods](assets/synapsecheck/README.md)
- [Partner IDs](./#v=1&view=em&check=partners&row=16) inspects 86,438 predictions from SynAnno. These overlap the H01 specimen already shown here. A matching tuple requires all nine pre, post and center indices. Row 16 shows a role disagreement and provides a link to the other export. [Source terms and audit](assets/human19/README.md)
- [Vessel contrast](./#v=1&view=fork&check=vessel&section=2962) compares a predicted border against shifted copies on 48 measured sections. Select a bar to change section. Choose **Inspect weakest pair** to look at a deliberately difficult location. The 1.46% gain fell below the planned 10% criterion. [Analysis](assets/vesselcheck/README.md)

These are consistency checks. All three lack matched, independent expert labels. [Institutional sources and developmental templates](assets/institutes/sources.md) are separate metadata references. They do not localize this tissue.

## Traced endings

[Tips](./#v=1&view=markers&tips=axon) opens a length-ranked index of 1,543 terminal paths from [14 Allen Institute human cortical cell reconstructions](../assets/index.json). This collection has [noncommercial restrictions](../assets/cell/LICENSE-Allen.txt). Donor count is unknown. Each modeled path follows the SWC parents back to the first fork or root. Distances sum 3D steps within each specimen in micrometers. Of 904 axon and 639 dendrite ends, 17 tips belong to disconnected fragments. No path crosses a gap. Bars compare lengths within the current selection. The sorted list is rebuilt from the verified compressed and decompressed SWC files. No new synapse, anatomical registration or donor match follows from an endpoint.

## What the images support

- [Briel et al.](https://doi.org/10.1111/bpa.12914), [AstSyns](assets/puncta/index.json), Apache 2.0. One control human frontal cortex field. Two 16-bit detector planes, 1,024 × 1,024 each. The authors' example assigns vGLUT1 and HOMER1. The image plane samples 49.42 nm per pixel. Sampling and optical resolving power differ. Colors and contrast are display choices. The pixel probe reads the unchanged detector counts.
- [H01](https://doi.org/10.1126/science.adk4858), Lichtman Laboratory at Harvard and Connectomics at Google, CC BY 4.0. All three stacks come from one temporal cortex sample from one surgical patient. [Shawn Handran's export](assets/humanem/index.json) spans digital sections 3737–3773 at nominal 4 nm in plane. [Section Atlas exports](assets/capillary/index.json) sample sections 600–631 and 2930–2977 at 64 nm in plane. V1 is a vessel ID. The 33 nm step is nominal. Image audits cover the published secondary exports. No local registration to the original volume was verified.
- The fork prediction provides 24 slabs at 128 × 128 × 66 nm. A pair of EM planes shares one mask plane. The display mesh smooths the binary boundary and stays open at crop edges. Vary the section to inspect disagreements. Its topology, vessel continuity and function remain unresolved. [Three rows](assets/overlap.json) from the 264,090-row H01 contact table fall inside the nominal bounds. All nine queried center and endpoint positions fall outside the predicted vessel. Proximity does not identify a vessel contact. No expert membrane truth was available for an independent transfer test.
- [OpenNeuro ds003949](https://openneuro.org/datasets/ds003949), Di Noto et al. One human volunteer. [VascGraph](assets/arteries/index.json) distributes an MR angiography example derived using VesselSim. The source data carry CC0, VascGraph MIT and VesselSim CC BY 4.0. Only the masked surface and centerline graph enter Brainwave. Radius and branching are modeled. Dijkstra sums straight edge lengths between quantized nodes in local millimeters. The rendered curve interpolates the route for display. The graph contains 41 components. Missing links stay disconnected. These paths do not measure blood flow.
- [OCT angiography](assets/retina/index.json) shows two separate retinal fields. See the distributor's terms and citations in Evidence. The FOCTAIR example requires noncommercial use and attribution. Upstream Zenodo notices could not be independently read. Each 320 × 320 field nominally spans 3 × 3 mm. Differences between adjacent rows are descriptive.

## Audit

The [analysis plan](PLAN.md) fixes the peak and displacement rules. Of 555 vGLUT1 peaks, 318 clear the boundary margin. The other channel has 266 peaks. At 300 nm, 15 of 318 have a neighbor, compared with a median of 8.5 and a range of 3–17 across 80 translated images. At 150 and 500 nm the observed counts are 7 and 33. [Full shift results](assets/peaks.json) include coordinates. Channel offsets and optical overlap are unknown. These are candidate appositions. A traced axon tip can also be a cut, incomplete tracing or sample boundary. This release assigns no new verified functional nerve endings.

The [release manifest](release.json) pins the source indexes and all field data with SHA-256. Opening a view verifies each required file before display. The site makes no cross-donor registration. Research use only.

## Reproduction from the source checkout

1. Follow the acquisition and independent audit commands under operations/puncta, humanem, capillary and retina. Keep the raw files outside the public build.
2. From operations/field run `python3 -B compare.py`, `python3 -B fork.py` and `python3 -B angiogram.py assets`. The Python analysis uses NumPy, SciPy and VTK.
3. From the project root run `node operations/build_research.mjs` and `node --test tests/human-field.test.mjs`. Serve dist/launch on localhost or HTTPS. WebGL 2 is required for the 3D views. Exercise the running viewer with operations/field/check_browser.py.
4. Preserve attribution, the [Apache notice](assets/puncta/LICENSE.txt), [MIT notice](assets/arteries/LICENSE-MIT.txt), [Three.js license](../three-license.txt) and each source's separate terms.
