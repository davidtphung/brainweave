# H01 · geometry, annotations and derived views

**Lichtman laboratory at Harvard University and Connectomics at Google.** H01 human temporal cortex, one fragment from one patient. Shapson-Coe A, Januszewski M, Berger DR, et al. *A petavoxel fragment of human cerebral cortex reconstructed at nanoscale resolution.* Science 384, eadk4858 (2024). https://doi.org/10.1126/science.adk4858

The released data and these derived data use **CC BY 4.0** under the upstream notices. Retain the credits, links and description of changes. No endorsement is implied. The original data page and bucket were inaccessible during this audit. No blog images or article figures are included.

- https://h01-release.storage.googleapis.com/data.html
- https://creativecommons.org/licenses/by/4.0/
- BAI LocalConnectome by BaxterAI. H01 somas.csv, identified as gs://h01-release/data/20210601/c3/tables/somas.csv. Public copy at https://github.com/bairesearch/LocalConnectome/tree/994b386a0b12a95e1cd7dde20d29d2fadfcf8bda/datasetsH01
- Byeongsoo Kang, SYSOFT. *Which H01 is it? Code, saved outputs and supplementary data*, v1.0.0. C3 property file, proofread comparison, post endpoints and classes. https://github.com/shoo99/which-h01/tree/600cf2303faa37dede356845d85d6c8290f754fb
- Byeongsoo Kang. *KBrain Map numbers*, v1.1.0. https://doi.org/10.5281/zenodo.25125914 and https://github.com/shoo99/kbrain-map-numbers/tree/68dc7427f605a7dee16c856c35e7a73c28cb06da . Secondary readings of the paper and gallery. See the whorled-axon card correction dated 2026-12-12.
- InquilineKea. H01 proofread_104 position table and sampled binary segmentation masks in https://github.com/InquilineKea/spine-neck-tortuosity/tree/e861486f08baed8663dcb1c02dab3a841cc199c2 . The secondary extraction is preliminary and AI-assisted. No simulated electrical effects used.
- SynAnno Contributors, PytorchConnectomics. H01 materialization table at https://github.com/PytorchConnectomics/SynAnno/tree/02968bbe3615b69f0e92d6d9a8f1e5231db068fa/h01 . Original H01 upstream release unknown. The materialization may use different inputs from proofread_104.
- Andre Arigony Souto. NeuroAR neuron1.glb at https://github.com/arigony/neuron/tree/863e30ff581d07a4a50b4a388b59eec651596e74 . Local vertex coordinates only. No scene transform, source colors or biological scale used.

Changes by Brainweave include extraction of permitted fields, categorical grouping, physical conversion where documented, neighbor counts, reversible field comparisons, pair grouping, role checks, isolated mask sections, display-only surface simplification and stylized color. Every source has separate identifiers and limitations. These products contain no new anatomical registration.

## Wrapper licenses

The wrapper software of the BAI, NeuroAR and SynAnno repositories uses the MIT License. No upstream analysis code is distributed with the data.

MIT License

Copyright (c) 2021-2023 baxterai
Copyright (c) 2026 ANDRE ARIGONY SOUTO
Copyright (c) 2021 -- 2022 SynAnno Contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
