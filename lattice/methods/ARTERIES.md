# Human artery segmentation · public results audit

31 December 2026 UTC. Separate from the reference vessels in Anatomy and two mouse stacks. Before reading either score table, read the [authors' report](https://github.com/risc-mi/cerebral-artery-segmentation/blob/ceccce53fe159e66f571d951d492126c2d527b7e/midl2024/README.md) and [repository license](https://github.com/risc-mi/cerebral-artery-segmentation/blob/ceccce53fe159e66f571d951d492126c2d527b7e/LICENSE) at the same revision. The authors describe a mean Dice of 0.66 across structural sequences in a Circle of Willis region, 0.7 for proton density in five-fold cross validation. They describe transfer of predicted angiographic labels into structural MRI by registration.

## Predeclared questions

1. Are the published full-volume and regional score tables pairable on a unique observation key? Identify units, missing entries, duplicates, numeric ranges and sample counts before comparing. If keys are absent or mismatched, report the limitation. Never pair by row order or assume measurements are independent samples.
2. Compute per-sequence counts and mean Dice in each table and equal-sequence and observation-weighted means across the structural sequences, excluding the angiographic input. Compare rounding with the two numbers stated above. Keep all eligible results, even zeros. Report any alternative denominators separately.
3. For confirmed pairs only, show the distribution of regional minus full-volume scores by sequence. No hypothesis test on correlated scans. If an explicit group key exists, compute a paired group bootstrap with replacement (seed 143, 2,000 samples, central 95% percentile range). Label the unit and nesting. Otherwise omit uncertainty rather than assign an independent subject to each row.
4. These are validation results reported by the authors. Never claim replication of training or inference. Do not infer spatial accuracy, correctness of vessel direction, identification of a nerve ending, diagnosis or microvessel visibility from Dice.

## Access boundary

Use only the public authors' MIDL score tables, report, license and provenance. Retain checksums, schema and derived summaries. Exclude identifiers and raw rows from any bundled release. No scans, clinical records or non-public datasets. Verify counts independently and keep nulls visible. Any finding beyond these questions is exploratory.
