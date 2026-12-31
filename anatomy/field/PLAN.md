# Human field audit · 31 December 2026

This internal plan follows source discovery. The acquisition team has identified one 1,024 by 1,024 image, two 16-bit channels and the authors’ example workflow. No co-occurrence analysis has run. The plan is independent of the authors’ published counting method.

## Do bright marker peaks lie near one another more often than after shifting a channel?

Use one field from the control human frontal cortex example in [AstSyns](https://github.com/nes-b/AstSyns/tree/d392e15c58c3054b2115dd0ac7d5227944e81062). The working assignment follows the authors’ example. Channel one marks vGLUT1 and channel two HOMER1. Only image intensities are measured. Neither an apposition nor the endpoint of a traced neuron identifies a functioning synapse. No connection to H01 or other subjects is assumed.

1. Separately smooth each channel with a Gaussian of sigma 1.5 pixels, reflect boundary, float64. Find 7 × 7 local maxima at or above the 99th percentile of the smoothed channel and strictly above zero. Keep the first pixel in row-major order in each eight-connected plateau. Use zero-based x and y coordinates. Withhold the statistic if either channel has no peaks.
2. For each first-channel peak at least 128 pixels from every image boundary, score presence of any second-channel peak within 300 nm in the image plane. This is an exploratory distance cutoff, unrelated to optical resolution or synaptic cleft width. Peaks may share the same nearest neighbor. Keep all detections visible even if a boundary excludes them from the statistic.
3. Compare the fraction with the median over the 80 nonzero displacements from the Cartesian product of {-96, -72, -48, -24, 0, 24, 48, 72, 96} pixels on each axis, translating only the second channel without wraparound. Report the range, denominator and signed difference. Repeat with 150 and 500 nm as sensitivity checks. No optimization, significance claim or adjustment to the cutoff after seeing the score.
4. Test the nearest distances and shift counts independently by exhaustive distance calculations. Report missing data and failures. A higher fraction than the median indicates local enrichment relative to these shifts in this field only. Blur, alignment error, channel bleed-through, chance and tissue composition can affect the result. No inference about a population, directional wiring or excitatory activity follows.

## Independent membrane benchmark

Do not fit to the H01 images. Only score a frozen fly model on a separately sourced specimen with confirmed, spatially matched membrane annotations and compatible raw inputs. If those requirements fail, log the missing evidence and abstain. The protein image, predicted H01 endpoints, angiogram and fly nerve cord each have their own spatial frame.
