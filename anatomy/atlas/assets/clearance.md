# Vessel vertices and the cortical surface

[distances.json](distances.json) records three local distances for each of 93 vessel parts on the packed [anatomy model](../../). Each line runs from a vessel vertex to a closest point on a cortical triangle in the same coordinate frame.

**MODELED human composite.** There is no individual participant or paired scan. These unsigned lengths describe the atlas geometry. They cannot establish which side of a surface a point lies on, contact, intersection, anatomical accuracy or how to reposition a vessel. Vessel triangles can cross a cortical face between sampled vertices. Cortical parcels include all faces assigned to the `surface` layer, with no test for an exposed pial boundary.

## Results on the packed mesh

| Layer | Parts | Stored vertices | Minimum (mm) | Median (mm) | Maximum (mm) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Arteries | 76 | 29,671 | <0.01 | 2.28 | 162.22 |
| Veins and sinuses | 17 | 16,662 | 0.04 | 12.99 | 37.05 |
| Both | 93 | 46,333 | <0.01 | 7.95 | 162.22 |

The longest line starts on the left vertebral artery well below the cortex. The shortest starts at vertex 56 of the left parietal branches of the middle cerebral artery (part 46). Its other endpoint is on triangle 111 of the left supramarginal gyrus (part 330). Its length falls below the packed coordinate increment of 0.01 mm. Treat such values as sub-grid distances. Extra decimal places in the file support numerical checks.

The calculation uses all packed vertices in `arteries` and `veins`, including the ophthalmic arteries. It excludes the 12 parts in the separate `orbital` layer. Repeated coordinates remain linked to their individual indices, yielding 41,069 distinct XYZ positions among 46,333 vertices. A part with more vertices has more influence on the pooled median. No weighting by vessel length or area was applied. Differences between layers can reflect the parts included and mesh density.

## Reading a record

All IDs are zero-based. `parts[].id` and `cortexId` index the complete `anatomy.parts` table in [index.json](../../assets/index.json). `vertex` and `triangle` are local indices in their respective parts. Each `min`, `median` and `max` sample stores the starting `xyz`, the ending `nearest` point and the distance `mm`. These are millimetres in packed Z-Anatomy space after the original glTF metre conversion and [0, −1620, 0] mm origin shift. The calculation adds no transform. Use the original packed mesh for endpoint inspection. A smoothed display can move visible faces.

`median.mm` uses the lower middle rank so the marker always starts at an actual vertex. `medianMm` uses the arithmetic average of the middle pair for even counts. The pooled `summary` uses individual vertices across all eligible parts. The samples rank by distance rounded to nine decimal places and then by vertex index.

## Calculation

1. Verify the compressed mesh, decoded bytes and ordered part metadata. Decode positions and local triangle indices using the viewer layout. Keep all 48,682 nondegenerate cortical triangles in 126 parts.
2. For each vessel vertex, let D be its nearest cortical corner distance. This upper bound allows pruning. Each triangle lies within a ball around its centroid whose radius is the longest centroid-to-corner distance. Any triangle that can match or beat D therefore has a centroid within D plus the largest such radius. Use SciPy spatial trees for both queries. Discard remaining triangles whose bounding boxes lie farther than D. Expand D by 10⁻⁹ mm for rounding.
3. Orthogonally project onto each candidate plane. Keep a projection within the triangle or find the nearest point on its three closed edges. Select the shortest distance in double precision. Break ties within 10⁻¹⁰ mm by packed triangle order.
4. Record the three ranked samples and pooled statistics. Round output distances and projected coordinates to eight decimal places.

## Reproduce offline

Run from this directory. Tested with Python 3.12.14, NumPy 2.3.5, SciPy 1.17.0 and VTK 9.3.1. VTK is only needed for tests.

```sh
python3 -B distances.py
python3 -B -m unittest -v
```

The first command rebuilds in memory and checks the JSON byte for byte. Use `python3 -B distances.py --output candidate.json` to write a new file without overwriting an existing one. The checked report is 51,140 bytes, SHA-256 `2ccc598cab665f70ef6381f70e1520eeb7cfd9a87a0d3303a3acf2864f0813ec`. The source object records compressed and decoded mesh hashes plus the SHA-256 of the ordered parts array serialized by `pack` in distances.py.

The planned checks passed. VTK's independent cell locator agreed across all 46,333 distances, with a maximum absolute difference of 1.78 × 10⁻¹⁴ mm against a 10⁻⁶ mm numerical tolerance. All 279 samples passed endpoint, triangle membership and rank checks. Tests include changed input bytes, altered part metadata, degenerate triangles and a case where the nearest corner belongs to the wrong triangle. Agreement checks the numerical method on this mesh. Anatomical uncertainty remains unknown.

In an exploratory comparison added after the main check, using only cortical corners gave a median of 8.18 mm. It increased 9,981 of 46,333 distances by more than 1 mm. The largest increase was 4.375 mm.

## Attribution

The derived coordinates and distances are shared under [CC BY-SA 4.0](../../assets/anatomy/CC-BY-SA-4.0.txt). Source models are [Z-Anatomy](https://github.com/Z-Anatomy/Models-of-human-anatomy) via [Live Anatomy Atlas at 7a4eb8d](https://github.com/musi27/live-anatomy-atlas/tree/7a4eb8d1d3f7f0f056ba2a036fd5a1dc51598c2a). The cerebral cortex derives from Anderson M. Winkler's [Brain for Blender](https://brainder.org/research/brain-for-blender/) under CC BY-SA 3.0, adapted with the atlas under CC BY-SA 4.0. See the [full credits](../../assets/anatomy/CREDITS.md) and [source manifest](../../sources.json). This calculation selects packed vertices and derives nearest points and summary lengths without modifying source geometry.
