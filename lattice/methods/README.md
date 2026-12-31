# Brainwave Evidence Lattice

[Map](https://brainwave.davidtphung.com/lattice/) · [Gaps](https://brainwave.davidtphung.com/lattice/#view=gaps) · [Dataset receipts](https://brainwave.davidtphung.com/lattice/#view=sources) · [Study index](https://brainwave.davidtphung.com/lattice/#view=studies) · [Benchmarks](https://brainwave.davidtphung.com/lattice/#view=tests) · [Harness log](https://brainwave.davidtphung.com/lattice/#view=harness)

## Browser release 1.3

[Human artery scoring](https://brainwave.davidtphung.com/lattice/#view=tests&id=arteries) adds paired validation results from Sabrowsky-Hirsch et al., MIDL 2024. The [reanalysis](../data/arteries.json) includes separate source hashes and 2,626 matched results. These are aggregate benchmarks. The existing graph and source inventory keep their original denominators. The SQLite release remains version 1.2.

A narrower region changes structural MRI overlap from 0.522890 to 0.664944 on the same 1,957 predictions. The reference labels were themselves predicted from angiography. The blue region is a scoring area on a symmetric MNI 2009b template, separate from participant scans. The two display levels coincide at 590,337 shared centers. [Methods and limits](artery-guide.md) · [Repository license](../credits/LICENSE-arteries.txt)

## Graph and inventory

The browser loads 39,910 addressable entries and 61,838 typed links from the existing graph and three Human Reference Atlas tables. These counts describe this collection. They measure neither anatomical completeness nor the total number of known brain connections. Search by ID or name, restrict a collection, select a relation and follow a branch to inspect its direction, sample, limits and source. The 22 documented gaps apply to this inventory. A search miss is not evidence of biological absence. Candidate name matches remain separate from typed assignments. The unplaced biological terms do not gain anatomy coordinates by navigation.

The source register covers 15 releases. Eight audits examined 2,755 non-signal metadata files in total. Seven additional inventories only established file listings. Three follow-ups come from [the 10:03 UTC public scout](https://github.com/davidtphung/brainweave/actions/runs/52944578061). Their [metadata receipts](../data/admissions.json) include the CC BY 4.0 attributions and revision pairs.

- Cedars-Sinai and Caltech nm000357. Of 2,754 electrode rows, 2,116 have three numeric coordinates. The updated sidecars assign an inferred MNI variant to 29 recordings. The electrode tables stayed unchanged. No coordinates were projected onto another participant or atlas.
- Nancy nm000513. The event tables have 1,945 marked epochs. The source text names 1,949. The 648 electrode rows supply no usable XYZ triples. The count remains unresolved.
- Cincinnati nm001161. The 75 recordings each report 68 derived regional channels with missing unit labels. Keep the modeled streams out of measured scalp-voltage comparisons.

[Architecture](https://brainwave.davidtphung.com/lattice/architecture.svg). The browser requests only two public GitHub logs in the Harness view. A suppressed network response, malformed data or an older timestamp leaves the saved report visible. The timestamp belongs to the upstream run. A scheduled check can discover a candidate. Publishing a new anatomical association still requires a reviewed release. The independent controller replay is a separate experiment. Its cost units count operations on fixed workloads and do not measure elapsed time or frame rate. No new scheduler was installed.

## What was tested on 31 December 2026 UTC

The [first plan](PLAN.md), [follow-up](FOLLOWUP.md) and [Figure 4 protocol](OPM.md) distinguish frozen evaluations from sensitivity analyses. Preserve unsuccessful comparisons. These are measurement and evidence checks for an educational atlas. No clinical performance, diagnosis, subject-specific interpretation or automatic modification of a recording follows.

| Question | Observation | Decision |
| --- | --- | --- |
| Does the spherical electromagnetic model improve measured phantom fit? | One MEGIN phantom, 32 locations, 3,845 accepted trials in published evoked averages. Physical sensor integration agrees with MNE's spherical solver within 1.33 × 10⁻¹⁰ relative error. Median held-out magnetometer normalized errors 0.952 primary and 0.968 sphere. Median paired reduction −0.025, drive bootstrap 95% interval −0.037 to −0.016. Secondary gradiometer transfer 1.124 vs 0.890. | Primary gate failed. Preserve the default. A later fit including a spatially uniform background improved 29/32 magnetometer comparisons. It used the same phantom and a time window. Reproduce on another instrument before changing the model. [Primary](../data/meg.json) · [Follow-up](../data/background.json) |
| Does the detector agree with the expert trial marks? | BCI Competition IV 2a, nine people. The original Fz screen caught 12 of 264 training-session rejections in 2,592 trials. A subsequent nested leave-one-person-out model used the other eight training sessions and tested on each excluded person's separate evaluation session. Across 2,592 evaluation trials it caught 117 of 224 with 183 false positives. | 39.0% precision, 52.2% sensitivity and 7.73% false-positive fraction fail the 80%, 80%, 5% thresholds. Keep as review research only. Trial labels cannot establish whether a cleaned waveform preserves neural detail. Participant intervals fix the fitted model. [Original](../data/graz.json) · [Transfer](../data/transfer.json) |
| Can EEG and fMRI be put on one timeline? | Temple University ds007216 has 186 paired run keys across 24 adults. Among 53,829 trigger marks, sample positions and onset fields agree. Four runs have no marks and two show a gap larger than a sample. The release documents a 20 s GradCPT correction. | Preserve run keys and versions, inspect exceptions and compare image headers before aligning signals. No hemodynamic lag estimate. [Clocks](../data/imaging.json) |
| Can the diffusion directions support a tensor fit? | Union Hospital, Tongji Medical College, ds004910. All 134 tables covering 5,360 entries across 20 people have rank six. The study description suggests 136 runs. The initial stricter rule catches 536 nonzero low-b vectors. Unit or zero is permitted by the linked specification, and none fail the implemented norm test at tolerance 0.01. | Direction tables only. No image header, orientation, motion, tract or anisotropy result. [Gradients](../data/imaging.json) |
| Can a corrected paper be checked numerically? | [Rier, Rhodes et al.](https://doi.org/10.7554/eLife.94561) and [correction](https://doi.org/10.7554/eLife.103993). The first two child-group matrices differ. Aggregate strength from all 3,003 unique pairs per participant reproduces the supplied-sum calculation. Pooled age association r = 0.66437 for 51 participants, bootstrap 95% interval 0.525–0.793. r² = 0.44138, p = 1.062 × 10⁻⁷ vs 0.42 and 2.67 × 10⁻⁷ in the article. | Numerical agreement at reported precision remains open. The underlying cohorts have r = 0.016 (27 children) and 0.058 (24 adults) separately. Cross-sectional pooling can obscure group effects. No within-person developmental trajectory, neuronal wiring or proof about the cause of the discrepancy. [Replay](../data/opm.json) |

## Scope and custody

- [Surgical metadata](../data/contacts.json) covers three CC0 releases. The Swiss verbal-memory dataset ds004752 provides a direct join to [Dimakopoulos et al.](https://doi.org/10.7554/eLife.78677). Of 860 within-participant contact keys, 857 have consistent locations, 598 have anatomy labels and 262 lack usable labels. Preserve the 3,892 inverted cutoff pairs as a metadata warning. Two Bucharest releases include 112 and 35 sessions in local ScanRAS. Seven motor channel rows lack a matched contact. Native coordinates stay native.
- The [seven discovery records](../data/sources.json) are pinned descriptions and inventory receipts. A dataset reference does not count as an ingested scan. The inventory for ds004624 is truncated and species remains unresolved. Subject folders can differ from publication cohorts. The BIDS reader admits specific plain metadata files and scanner events. It rejects subject listings, symlinks and image/signal binaries. It checks Git blob IDs and stores SHA-256 receipts. Only summary metrics are public. No clinical records or raw waveforms in the release.
- [HRA](../data/hra.json) keeps three licensed tables, including vascular and peripheral anatomy beyond the brain. Source-scoped labels, paths, references and marker co-listings survive normalization. [Atlas](../data/atlas.json) retains 52 reference holdings including 22 explicit gaps and 812 coded regions in two species. Its 426 Uberon candidates and 122 human-name leads are search suggestions only. Neither a co-listing nor a common label amounts to a verified relationship. The graph omits individual listening records from the public projection.
- [Journal manifest](../data/papers.json) records an automated screen of 19,815 distinct DOI records, including 6,218 with a Neuroscience heading. It screens one pinned eLife XML repository, with changing publication types and review stages. All 410 notices were handled separately, four targets absent. The [eight readings](../data/studies.json) link section-checked findings to precise evidence, limits and notices. A match on a title, heading or abstract is a lead. Full XML and abstracts are never republished. Citation links indicate references only.
- The Cloud gateway did not allow the requested [Handmer science index](https://science.caseyhandmer.com/). Reviewed the author's [public figure screening methods](https://github.com/CHandmer/figure-screen/blob/41621a7db43d0cafa796b6eaaca912ba65870f22/METHODS.md) separately (SHA-256 `c9cc9659e12b021c126395f5e85b5676d6226356e0d43f2e82531aac1c4d489c`). Here the review unit is an article, its notices and the independent numerical evidence. No claim of screening the inaccessible reading list or reproducing an image-similarity audit. Repeated acquisition tables, a figure correction and a numerical discrepancy have distinct meanings. None establishes misconduct.
- The original Marseille/BTi transfer via OSF remains outside the tested instruments. The DuoLoc repository supplied public reproduction files. No general redistribution license for the phantom recordings was identified. The OPM replay uses public, de-identified result tables under the authors’ reproduction package. The Graz files carry CC BY-ND 4.0. None of those input files is redistributed. See the corresponding receipts for the original links, attribution, methods, versions and hashes.

## Re-run

From this directory, use a fresh private working folder, the repository's locked Node dependencies, Python 3.12 with NumPy and SciPy for the offline tests, Git and GitHub CLI for admissions. The reviewed binary receipts are included. To recreate the offline ZIP, run the first three lines. For source refresh, inspect upstream licenses and follow the pinned revisions. Commands with downloads use temporary space. Do not run refreshes as a public request handler.

```sh
work=$(mktemp -d)
python3 -B test_release.py
python3 -B export.py "$work/Lattice.zip"

python3 -B bids.py "$work" ds007216 ds004910 ds004752 ds005169 ds006519 --fetch
python3 -B imaging.py "$work" "$work/imaging.json"
python3 -B contacts.py "$work" "$work/contacts.json"
python3 -B sources.py "$work/inventory" "$work/sources.json" --fetch
python3 -B admissions.py "$work/admissions" --out "$work/admissions.json" --fetch
python3 -B hra.py "$work/hra" --fetch
python3 -B atlas.py
python3 -B elife.py "$work/screen"
python3 -B bibliography.py "$work/screen"
python3 -B studies.py "$work/studies" --fetch
```

Use an isolated research environment for MNE 1.13.2 and fewer BLAS threads for reproducibility. Versions appear in each report. Supply only the two author-published phantom files declared in phantom.py in the private phantom directory if permitted. Use mat-io 1.0.2, h5py, pandas, NumPy and SciPy for the OPM replay.

```sh
export OPENBLAS_NUM_THREADS=1
python3 -B phantom.py "$work/phantom" "$work/meg.json"
python3 -B background.py "$work/phantom" "$work/background.json"
python3 -B graz.py "$work" "$work/graz.json"
python3 -B transfer.py "$work" "$work/transfer.json"
python3 -B opm.py "$work/rier" --fetch --out "$work/opm.json"
```

Compare scientific fields separately from acquisition time. The transfer routine checks training files against the frozen data/graz.json. The portable reader guide is [PORTABLE.md](PORTABLE.md). The static release uses a positive file list and hashes. New admissions, schema changes, altered terms and physiological claims require human review.


## Browser checks from the repository root

Use Node 24 with the lockfile dependencies and a Chromium executable on PATH. The public build allowlists reviewed static assets. The browser validates byte counts, SHA-256 and decompressed SHA-256 before using an index. The initial connection to the host must itself be trustworthy.

```sh
node --test tests/lattice.test.mjs tests/anatomy.test.mjs
node operations/build_research.mjs
python3 -B -m http.server 8243 --bind 127.0.0.1 --directory dist/launch
```

In a second terminal use `python3 -B operations/evidence/check_browser.py` with Playwright installed. The default run uses local fixtures for the two remote feeds and includes a damaged-file test on loopback. Add `--live --widths 1376` to require fresh responses from the real feeds. Navigation, keyboard control, relationship selection, deep links, sample counts, correction warnings and the sensor selector are exercised. The browser test does not acquire or authenticate human signal data.
