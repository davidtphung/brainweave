# Brainwave · Evidence Lattice 1.2

This ZIP is a frozen research index. Open **Lattice.sqlite** read-only in SQLite 3.38 or later. The two SQL files document the schema in order of application. Verify the unpacked files with `sha256sum -c SHA256SUMS`. No network, browser, API key, device, recording or SQL extension is required.

## Three questions you can ask

```sql
-- What actually touches the body of the hippocampus on the template?
SELECT n.label AS neighbor, e.species, e.state, e.frame, e.scope, e.pointer
FROM edges e JOIN nodes n ON n.id = CASE WHEN e.a='DHBA:12173' THEN e.b ELSE e.a END
WHERE 'DHBA:12173' IN (e.a,e.b) AND e.kind='shares_voxel_face';

-- Which human atlas rows mention a hippocampal structure or cell?
SELECT source_term, kind, neighbor, source_table, ending_line, url, citation
FROM evidence_trail
WHERE source_term LIKE '%hippocamp%' OR neighbor LIKE '%hippocamp%' LIMIT 20;

-- Which selected study can be followed to a public surgical dataset?
SELECT p.title, p.doi, r.n, r.unit, r.finding, r.limitation, d.id, d.url,
       json_extract(d.receipt,'$.matchedChannelRows') AS matched_rows
FROM readings r JOIN papers p ON p.id=r.paper JOIN datasets d ON d.id=r.dataset;
```

## Interpret the tables

- **nodes, edges, coverage, transforms, genes** come from the pinned Brainwave graph. See credits/NOTICE.md, sources, inputs and the registry row named atlas. Each object and edge inherits its holding's scope, sample, species, frame and evidence status. A face shared by two labels means adjacency on a particular grid. Only the fly sample supplies directed partner counts. H01 predicted endpoints come from two releases of one tissue sample from one patient. Do not pool them. Molecular positions remain in the molecule's own frame. GAP means no supported mapping here. Templates, names and tissue samples cannot be layered without a verified transform.
- **coverage** describes original holdings, including the listening study for attribution. This edition omits that session, its contacts, time series and descriptive pair. The recordings table is deliberately empty. The original schema's example field may therefore refer outside this export.
- **concepts, co_lists, witnesses, hra_rows, hra_refs, row_evidence, evidence_trail** preserve the three human HuBMAP ASCT+B tables with source-scoped concepts. IDs are zero-based within the frozen export. A listed marker or cell type is a row association. Order in a table cannot establish anatomical containment, active expression, wiring, or blood flow. Candidates and unverified_leads are outside graph edges. A name match is not a registration or homology.
- **papers, notices, open_notices, cites** describe the pinned eLife snapshot. Citations indicate references. Status candidate means machine-screened only. Four target IDs lack a local article. Check each publication, applicable correction and status before using a result. **readings** contains eight section-level reviews. Preserve species, study units and caveats. **datasets** covers 12 OpenNeuro sources and three NEMAR releases at two depths. **study_links** connects the Keles movie-memory depth-electrode and MRI branches by explicit release citation, without individual joins, temporal synchronization or registration. The sidecar audits neither validate scans nor establish signal quality.
- **registry** contains JSON receipts for original versions, input hashes, measurements of pipeline outputs and aggregate experiment results. Use `SELECT json_extract(receipt,'$.results.mag') FROM registry WHERE name='meg'`. See methods for preregistered contrasts. Experimental variants are exploratory. No observed field uniquely determines brain activity here.

## Attribution and use

Keep credits and registry with the data. Source-specific licenses apply separately. See credits/NOTICE.md and the sources table, hra_tables with versioned CSV links (HuBMAP, CC BY 4.0), datasets with CC0 OpenNeuro descriptors and CC BY 4.0 NEMAR summaries (see receipt.attribution, upstream and citationLinks for required credits), and papers with article-specific credits. For any eLife item, follow `https://doi.org/` plus its doi for full authorship and current status. The papers receipt names the journal XML revision and license links. Only bibliographic fields, screening tags, derived links and original research summaries are included. No paper full text, identifying data or raw source recordings are distributed. No clinical, operative or diagnostic use.
