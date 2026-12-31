# Sampling coverage during Mandarin story listening

## Analysis design

31 December 2026 UTC. The source descriptions, published totals, timing warning and coordinate definitions were known before this check. The following choices precede inspection of regional counts. Treat this as a descriptive audit of a public release.

**Question.** Where do the deposited contact tables sample the MNI152Lin reference, and how much of the apparent coverage comes from more than one person? A high count can reflect intensive sampling in a few people. Report both coordinate rows and distinct contributing tables. Do not interpret frequency or location as evidence of language responses.

**Fixed source.** [Jie et al., NEMAR nm000448](https://doi.org/10.82901/nemar.nm000448), release 1.0.2 at [Git revision 3e9a979](https://github.com/nemarDatasets/nm000448/tree/3e9a9794d78eeacc87bdcd0e9d34c500ad592b1f), ScienceDB V1. Check the license, consent statement and metadata against the pinned project record before the tables. One MNI table, coordinate definition, task recording sidecar, channel table and event table per participant. The original audit excluded demographics, native coordinates, recordings, medical images, speech features, response estimates and other releases. The follow-up below uses two count fields, their dictionary and a provider timing report at the same revision.

**Spatial checks.** Keep all MNI rows. Use the redistribution's coarse AAL3 lookup, separating missing labels from named regions. Report left, right and other by the sign of x in reference millimeters. Keep the deposit's own hemisphere column distinct and report discrepancies without assigning a correction. Report named regions with at least three contributing participants. Combine smaller groups. For each named region and side with at least three contributing people and ten finite coordinate rows, average positions within each participant and then average those means equally. Round the resulting map location to a 5 mm grid. No per-person arrays, coordinates, contact names or participant keys enter the result. The threshold is a display and minimization choice. It establishes no formal privacy guarantee.

**Recording checks.** Compare the distribution of sidecar sample rates with the release notes. Count input channel types and check whether timing markers extend beyond declared recording duration when onset and duration are available. Keep recording duration separate from story exposure. Record ambiguous or missing metadata. Do not infer samples from a file size or correct rates. Treat the documented cohort overlap as a reason to withhold an independent evaluation.

**Verification.** Reject unexpected source revisions, incomplete file families, unverified bytes, coordinate-frame mismatches and inconsistent totals. Cross-check aggregate counts independently and use fabricated edge cases to test exclusions and handling of missing or invalid rows. No significance test, ranking of functional responses or clinical interpretation.

## Results

**The map summarizes sampling locations from one public study of 19 people.** All 2,934 coordinate rows match a unique SEEG channel name within the same participant's table. This verifies a label match only. Seven rows repeat a position already present in the same table. They retain distinct channel names. We kept all rows.

**Follow-up count check.** The [provider’s dictionary](https://github.com/nemarDatasets/nm000448/blob/3e9a9794d78eeacc87bdcd0e9d34c500ad592b1f/participants.json) distinguishes `n_implanted_contacts` from `n_contacts_in_coords_table`. Summing those two columns across the 19 participant records gives **2,882 reported implanted contacts** and **2,934 coordinate entries**. The second count exceeded the first in 18 records and equaled it in one. The distribution of table sizes also agrees with the independently counted MNI tables. The difference of 52 remains unexplained. Seven repeated positions cannot account for it.

Among the 2,934 matched SEEG rows, the provider marked 2,695 good and 239 bad. All 1,828 SEEG rows without an MNI match were marked bad. These flags describe channels. They cannot establish the number of physical implants or explain why a table lists more locations than reported implants.

| Summary | Result |
| --- | ---: |
| Coordinate rows on the negative x side (left) | 1,496 |
| Coordinate rows on the positive x side (right) | 1,438 |
| Source hemisphere labels agreeing with x sign | 2,756 of 2,756 supplied |
| Missing source hemisphere labels | 178 |
| Rows contributing to map locations | 2,894 of 2,934 |
| Rounded regional positions | 16 left, 17 right |
| Largest AAL3 group, lateral temporal cortex | 690 rows from 18 people |

**MODELED** positions use the source MNI152Lin coordinates. For each retained region and side, calculate the mean position for each contributing person, average those means with equal participant weights and round each component to the nearest multiple of five millimeters, ties to even. A marker can lie outside its named region. The area of a marker describes the number of coordinate rows, while its position balances contributions across people. These are summaries of the electrode placement pattern. There is no verified transformation to the other readers, and no independent check of the original registration.

The provider added the coarse AAL3 codes during redistribution. Display names are our plain-language interpretations of those codes. These differ from the original contact labels, whose atlas was unspecified. **40 rows stay in the totals without map locations.** Seventeen have no coarse AAL3 code. Three belong to a sparse group. Eight left amygdala rows and twelve basal ganglia rows across both sides have fewer than ten rows per side. People contributing to multiple regions or sides count in each. Participant counts cannot be summed across categories.

## Acquisition timing and evidence gaps

The 19 sidecars declare **29.74 hours**, including intervals outside the story. The 5,244 channel rows consist of 4,762 SEEG, 465 miscellaneous and 17 ECG inputs. All reported channel rates agree with their own recording sidecar. These totals include unused and auxiliary inputs. We did not read any EDF headers or signal samples directly.

| Source | 2,048 Hz | Higher rate |
| --- | ---: | --- |
| Paper as summarized by the NEMAR README | 17 people | 2 at 16,384 Hz |
| Deposited recording sidecars | 18 files | 1 at 16,385.048643 Hz |

**Follow-up timing check.** The [provider’s timing report](https://github.com/nemarDatasets/nm000448/blob/3e9a9794d78eeacc87bdcd0e9d34c500ad592b1f/README.md#task-and-recording) describes an earlier inspection of V1 EDF headers and checksums. We used the report included in version 1.0.2. We compared the distribution of pairs of rates and lengths across files, preserving duplicates and using no participant identifiers. For each header, the sample count per channel is records × samples per record. In all 19 cases that distribution matches the sidecar rate paired with `RecordingDuration × SamplingFrequency + 1` to within 0.00001 sample. This is consistent with a duration measured between first and last sample centers. It does not verify the acquisition clock.

The high-rate header lists 64 samples per 0.003906 seconds. Their ratio is approximately 16,385.05 Hz. Truncating 1/256 second to six decimal places could explain the fractional rate. It cannot explain why only one high-rate file appears. We kept the deposited rates and left the acquisition reference unspecified.

The 146 story block rows cover 14, 19, 19, 19, 19, 19, 18 and 19 files respectively for blocks 1 through 8. The rows are ordered without overlap within each file. Decimal arithmetic places **one endpoint exactly one nominal sample** past the declared duration. None extend farther. The release JSON counts that endpoint under `endsAfterDuration`.

Two final blocks end within one second of the recording boundary. Even allowing one extra sample, both recordings have less than 379.71 seconds available after the start of that block, the last phoneme offset in the provider’s report. The report counts **192 character offsets beyond the recordings** across the two cases. We summed its counts without opening annotations. The other 17 final blocks have a median duration of 380.02 seconds. An event row alone cannot establish complete stimulus exposure.

## Decision on independent human evaluation

**GAP · Hold evaluation.** The provider reports 18 people overlap with the 128 Hz processed release nm000605 and that identifiers differ. Treat the two releases as overlapping. We did not retrieve or link the processed data. This map cannot establish language responses, neural activity, clinical effects or individual connectivity.

Before selecting a test cohort, obtain the acquisition log or a provider correction for the high-rate file count and clock, a contact inventory accounting for the 52-row difference, and the original reference and synchronization method. Verify usable block boundaries against the recording and stimulus clocks. Exclude incomplete spans until verified. Require a documented independent cohort or a provider-confirmed grouping that keeps each person and every derivative in one split. Freeze that split and the exclusion rules before fitting or scoring.

## Attribution and reuse

Jie Z, Zou J, Wu D, Chen D, Ma Y, Zhang X, Ding N, Wolpert M, Wang K (2026). *An sEEG dataset of natural Mandarin narrative comprehension*. Science Data Bank, V1. [Source DOI](https://doi.org/10.57760/sciencedb.43127) · [Study](https://doi.org/10.1038/s41597-026-08918-1) · [NEMAR README](https://github.com/nemarDatasets/nm000448/blob/3e9a9794d78eeacc87bdcd0e9d34c500ad592b1f/README.md) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

The release reports approval by the First Affiliated Hospital, School of Medicine, Zhejiang University, reference 2017-326, and written informed consent for public release of anonymized data. These statements come from provider documentation. Brainwave checked the five metadata families, compared table entries and created rounded group positions and counts. Use for research and education. No endorsement is implied.

## Reproduction from the source checkout

Run from `operations/listening` using Python 3.12 and GitHub CLI. Use a new private temporary directory outside the repository. Only `coverage.json` and this guide are intended for the public reader. The private temporary metadata cache contains participant-level table entries and must stay out of publications and backups.

```sh
cache=$(mktemp -d)
python3 -B source.py "$cache"
python3 -B summarize.py "$cache"
python3 -B test_listening.py "$cache"
python3 -B test_reconcile.py "$cache"
```

The follow-up test accesses three additional pinned public GitHub objects. It reads the participant table in memory, selects only the two numerical counts and retains no participant rows or identifiers. It also verifies the count dictionary and the timing report. Run `python3 -B reconcile.py "$cache"` to print just the aggregate results. Running `test_reconcile.py` without a cache uses fabricated cases only.

To generate a new file, pass `--output` with an unused path to the second command. Running `test_listening.py` without a cache runs six release and synthetic checks and skips the two source-dependent checks. Cached reruns of `summarize.py` and `test_listening.py` need no network access.

The four release documents are checked against `operations/institutes/nemar-nm000448.json`. This earlier discovery note describes the original documentation-only pass. The new audit checks 95 file instances across the five families, including 19 identical frame declarations. Each Git object is checked for length and Git blob digest. The downloader pins a combined digest of the five file descriptors per participant, ordered by source folder, with the folder names omitted. Each public receipt uses the SHA-256 of the sorted, concatenated 32-byte file digests for that family, retaining repetitions. All five families and all 33 displayed points were recalculated from independently reacquired metadata. A separate in-memory SQLite aggregation checked the group positions, name matches, rates, region counts and event boundaries.
