# H01 · Do two annotation exports agree?

**One human temporal cortex fragment from one patient.** This exploratory comparison preserves 86,438 records from [SynAnno](https://github.com/PytorchConnectomics/SynAnno/blob/02968bbe3615b69f0e92d6d9a8f1e5231db068fa/h01/h01_104_materialization.csv). It compares them with 264,090 rows of the [June 2021 proofread_104 table](../contacts/README.md). Both exports describe predictions from H01. Shared source data make agreement an internal consistency check. It cannot validate a synapse, the biological identity of a partner, transmitter, activity or direction of signaling.

## Read the comparison

A **PREDICTED** SynAnno row has a presynaptic location, a postsynaptic location, a center and two source ID fields. A proofread_104 row has all three locations but names only one segment and its role. The comparison requires equal X, Y and Z for all three locations in the supplied order. It never swaps endpoints or adjusts coordinates. Each row belongs to exactly one status. Row numbers in both tables start at 1 after the header.

| Code | SynAnno rows | Meaning | Example |
|---:|---:|---|---|
| 0 | 9,167 | No exact match on all nine coordinates | 9 |
| 1 | 74,994 | One reference row names the same ID in the same role | 1 → 178724 |
| 2 | 2,274 | One reference row names an ID in the opposite role | 16 → 53032 |
| 3 | 2 | One reference row names neither supplied ID | 13574 → 125957 |
| 4 | 1 | Two identical reference rows match the tuple | 23493 → 47450 and 160356 |

All 86,438 ordered coordinate tuples in the SynAnno example are distinct. They have 86,407 distinct centers. The 77,271 SynAnno rows with a tuple match yield 77,272 reference rows because of the duplicate. Both duplicate records name segment 4582188328 in the post role. They remain separately addressable and count only in code 4. A single-position lookup would match 77,317 SynAnno rows. The additional 46 lack full coordinate agreement. For instance, SynAnno row 1419 and reference row 76781 share center and pre coordinates. Their post coordinates are (263696, 154612, 1019) and (263688, 154613, 1020).

SynAnno reports 578 missing pre IDs and 13 missing post IDs as −1. Row 44 lacks a pre ID. All 591 are among the unmatched rows. The 85,847 records with both fields populated still have **GAP** for confirmed partner identity. The 80,496 distinct positive identifiers are a count of values across both columns. They cannot establish how many biological cells are present. In row 16, SynAnno names 3093748739 on the post side while the reference names it on the pre side. Both records are preserved. The data cannot adjudicate either role or distinguish a release change, segmentation difference or extraction issue.

## Source and rights

H01, Lichtman laboratory at Harvard University and Connectomics at Google. Shapson-Coe et al., [Science 384, eadk4858 (2024)](https://doi.org/10.1126/science.adk4858). [Publisher](https://h01-release.storage.googleapis.com/data.html) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The workspace proxy blocked the primary release host. The H01 license follows [Handran's notice for released H01 datasets](https://github.com/shandran/em-stack-generator/blob/82934c7e226e401c3384b74c728efc8d72a0e11a/README.md#L87-L97) and the [reference receipts](../contacts/source.json). Verification covers the secondary files.

* Leander Lauenburg, Jakob Troidl, Adam Gohain, Zudi Lin, Hanspeter Pfister and Donglai Wei. [SynAnno, Interactive Guided Proofreading of Synaptic Annotations](https://doi.org/10.1101/2025.08.09.669342). [Snapshot 02968bb](https://github.com/PytorchConnectomics/SynAnno/tree/02968bbe3615b69f0e92d6d9a8f1e5231db068fa), 7 October 2026. Preserve the [SynAnno Contributors MIT notice](assets/LICENSE-MIT.txt) alongside the H01 attribution.
* The [example workflow](https://github.com/PytorchConnectomics/SynAnno/blob/02968bbe3615b69f0e92d6d9a8f1e5231db068fa/README.md#L440-L463) describes C3 data from 29 July 2021. The [exporter](https://github.com/PytorchConnectomics/SynAnno/blob/02968bbe3615b69f0e92d6d9a8f1e5231db068fa/synanno/backend/materialization_generation.py) documents the CSV fields and missing ID convention. The precise release, extraction date and selection rule for this CSV remain unknown. No upstream code was executed.
* InquilineKea's [pinned table copy](https://github.com/InquilineKea/spine-neck-tortuosity/tree/e861486f08baed8663dcb1c02dab3a841cc199c2/h01_data) supplies the reference. This analysis uses only H01 annotations. Brainwave repacked the SynAnno columns and added the comparison, row links and counts. No endorsement implied.

## Columns and checks

The [index](assets/index.json) names the columns, byte lengths, hashes, source version and terms. Decompress `rows.bin` with gzip. Read 16 contiguous little-endian float64 columns of 86,438 values each. All fields contain exact integers below 2⁵³ in magnitude. The first 11 columns preserve the CSV in order, including IDs larger than 32 bits. For a one-based SynAnno row r and zero-based column c read element `c * 86438 + r - 1`. Columns 11–15 are the first matched reference row, status, alternate row, reference ID and its role (1 pre, 2 post). Zero in a reference field means absent. The nominal H01 grid pitch is 8 × 8 × 33 nm. Display positions may use voxel centers at (index + 0.5) × pitch. The comparison uses integer indices without a physical transform. Spatial registration error is unknown.

The [independent check](audit.py) reconstructs the original 6,731,516-byte CSV with exact line endings and verifies its Git blob ID and SHA-256. It compares all results against a second encoding of the reference from [the tissue archive](../../tissue/README.md), using dictionary lookup in place of the packer's sorted search. Both encodings derive from the same table. [Results](audit.json) include all 1,383,008 numeric fields. The tests include two altered status codes with unchanged totals and updated file hashes, a changed endpoint with identical center, conflicting duplicates and a damaged cache.

Run from this directory. The audit uses the Python standard library. Tests and optional regeneration use Python 3.12 and NumPy 2.3.5. Only the explicit fetch needs network access. [Pinned inputs](pin.json) include the source examples and license notices.

```sh
work=$(mktemp -d)
python3 -B audit.py > "$work/audit.json"
diff -u audit.json "$work/audit.json"
python3 -B test_synanno.py
python3 -B pack.py "$work/input" --fetch --output "$work/assets"
diff -qr assets "$work/assets"
```
