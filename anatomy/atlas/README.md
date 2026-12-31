# Brainwave human atlas

Four separate frames link to source evidence. Navigation changes data sources and never aligns people by eye.

* Vessels measures the distance from selected human model vertices to the closest cortical triangle in the same model. Use the shell and span controls to inspect the exact coordinates. Geometry, pigmentation and lighting are illustrative. See [validation](assets/clearance.md).
* Nerve tips follows parent indices within one Allen SWC. Length is the sum of consecutive Euclidean segments to a soma or fragment root. The profile uses source sample radii with linear interpolation. A traced end cannot establish a bouton. [Noncommercial Allen terms](../assets/cell/LICENSE-Allen.txt).
* Synapses links automated H01 calls to selected predictions in the local inspection crops. Human, one sample from one patient. These are structural candidates. No neurotransmitter or activity is inferred.
* Listening shows aggregate recording coverage for 19 participants from nm000448. Summaries include different counts of documented implants and deposited channel labels. See the [deposition audit](assets/listening.md). No raw recordings or subject identifiers are bundled in this view.
* Signals compares 14 simulated waveform families. The 24 bars show the squared samples summed in successive time bins. The classifier learns separate means for reference and change. Switch to ECoG, set noise to 25% and press Test a timing shift. Compare missed events before and after. Only the linked studies contain human observations. The export contains the selected simulation or the 17 source notes. Follow external links online.

Use the camera reset, drag or touch, plus and minus, or the arrow keys on the focused canvas. Copy link preserves the selected view. The atlas loads pinned files from the anatomy and field releases. See [atlas checksums](release.json), [anatomy index](../assets/index.json) and [field checksums](../field/release.json). Research and education only.
