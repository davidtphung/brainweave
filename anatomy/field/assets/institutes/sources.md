# Human brain mapping at three research sites and neonatal MRI references

31 December 2026 · [Source revisions, checksums and count definitions](evidence.json)

Three research sites illustrate how brain images are acquired and analyzed. The separate neonatal references show how groups of scans inform age-specific models. We checked public study descriptions, code and imaging protocols. We did not retrieve participant data or reproduce biological results. The sources establish no common anatomical coordinates or participant overlap.

## UC Berkeley · Acquiring diffusion and anatomical MRI

The Bunge Lab’s [NexGen 7T release](https://doi.org/10.18112/openneuro.ds008599.v1.0.0) describes multiband diffusion MRI on Berkeley’s Siemens 7 T scanner with four phase-encoding directions and an MP2RAGE anatomical image. Its [acquisition note](https://github.com/OpenNeuroDatasets/ds008599/blob/adaa09d45652fe17b9e8a0aac7bf455d642db3d9/README) specifies magnitude reconstructions. Phase encoding here describes the scan setup.

We counted **51 matching sets** of gradient strengths, directions and scan metadata in the [Git snapshot](https://github.com/OpenNeuroDatasets/ds008599/tree/adaa09d45652fe17b9e8a0aac7bf455d642db3d9). It lists 12 anatomical image links and no diffusion NIfTI paths. These are file counts. Diffusion images, ages and tract reconstructions remain unverified. The [dataset description](https://github.com/OpenNeuroDatasets/ds008599/blob/adaa09d45652fe17b9e8a0aac7bf455d642db3d9/dataset_description.json) declares CC0 and BIDS 1.9.0.

## Stanford · Comparing white matter across ages

The [Yeatman Lab](https://github.com/yeatmanlab) archives code for Yeatman, Wandell and Mezer, [*Lifespan maturation and degeneration of human brain white matter*](https://github.com/yeatmanlab/lifespan/blob/e6165d7176024d18f4f1c9513aa6d0dd1778672e/README.txt), [Nature Communications, 2014](https://doi.org/10.1038/ncomms5932), also cited by [Mezer’s mrQ project](https://github.com/mezera/mrQ/blob/6acb9c31825dea7ebb7fb567a988385521bfbb9b/README.md). The analysis averages an MRI property along a reconstructed fiber tract, then compares models of how the value varies with age.

The [model selection code](https://github.com/yeatmanlab/lifespan/blob/e6165d7176024d18f4f1c9513aa6d0dd1778672e/nc_ModelSelection.m#L57-L82) defaults to **41 positions** per tract (30–70 inclusive), five curve choices and a bootstrap argument of 500. Its header instead mentions 1–100. We report the executable defaults. The [fitting routine](https://github.com/yeatmanlab/lifespan/blob/e6165d7176024d18f4f1c9513aa6d0dd1778672e/nc_FitAndEvaluateModels.m) describes leave-one-out cross-validation. Settings used for individual published figures remain unverified. The repository describes an unfinished reproduction. Its [GPL v2](https://github.com/yeatmanlab/lifespan/blob/e6165d7176024d18f4f1c9513aa6d0dd1778672e/LICENSE) covers software. Separate data permissions remain unverified.

## Arizona · Barrow Neurological Institute

For [ABIDE II](https://doi.org/10.1038/sdata.2017.10), the FCP-INDI [anatomical protocol](https://github.com/FCP-INDI/indi_bidsification/blob/f45c831f78c58b4525222f8a9d6c0a6b0500792d/ABIDE2/anat_abide2_scan_params.csv) lists BNI 1 as a Philips Ingenia 3 T MPRAGE acquisition with **170 sagittal slices**. It distinguishes 1.1 × 1.1 mm acquisition pixel spacing from 1.05 × 1.05 × 1.2 mm reconstructed voxels. The [resting-state protocol](https://github.com/FCP-INDI/indi_bidsification/blob/f45c831f78c58b4525222f8a9d6c0a6b0500792d/ABIDE2/rest_abide2_scan_params.csv) lists 120 EPI measurements at three-second intervals. We found no BNI row in the [diffusion table](https://github.com/FCP-INDI/indi_bidsification/blob/f45c831f78c58b4525222f8a9d6c0a6b0500792d/ABIDE2/dti_abide2_scan_params.csv). This leaves diffusion availability open.

[Bravo Balsa et al.](https://github.com/laurabravo97/dynamic_functional_connectivity_analysis/blob/18d7b464a95da53e1028b07b5f9f60bb98c66908/README.md) identify the Barrow ABIDE II source in their [2024 functional connectivity study](https://doi.org/10.1002/aur.3117). Functional associations alone cannot establish an anatomical pathway. No redistribution grant for the underlying scans was verified. Consult the provider’s current terms before acquiring or sharing them.

## Neonatal MRI · Developing Human Connectome Project

The two London references below each describe **nine modeled ages, 36–44 weeks postmenstrual**. These ages include gestation. The weekly averages give more weight to scans near the target age, and neighboring weeks share contributors. They cannot show how an individual child developed. The two participant counts may overlap.

* **Volume.** [Schuh et al.](https://doi.org/10.1101/251512) used T1- and T2-weighted MRI from 275 newborns. The [method](https://github.com/templateflow/tpl-dhcpVol/blob/174b41fcbbab79fae3b329be7dcbfe313dee1352/README.md) repeatedly aligns scans and updates each weekly average. The [0.5 mm grid](https://github.com/templateflow/tpl-dhcpVol/blob/174b41fcbbab79fae3b329be7dcbfe313dee1352/template_description.json) has 202 × 274 × 217 voxels. The atlas provides labels and probabilities for 87 structures and nine tissue classes. TemplateFlow reports [CC BY 4.0](https://github.com/templateflow/tpl-dhcpVol/blob/174b41fcbbab79fae3b329be7dcbfe313dee1352/LICENSE) in agreement with the [source release](https://doi.org/10.12751/g-node.d2b353).
* **Cortical surface.** [Bozek et al.](https://doi.org/10.1016/j.neuroimage.2018.06.018) used curvature to match surfaces from 270 infants. The [weekly templates](https://github.com/templateflow/tpl-dhcpAsym/blob/7bbcea034ce0ae86707eac55f473b2a14a933f18/template_description.json) include thickness and 16 cortical regions per hemisphere. TemplateFlow lists [CC BY 4.0](https://github.com/templateflow/tpl-dhcpAsym/blob/7bbcea034ce0ae86707eac55f473b2a14a933f18/LICENSE), but its [license note](https://github.com/templateflow/tpl-dhcpAsym/blob/7bbcea034ce0ae86707eac55f473b2a14a933f18/README.md#license) reports that the original surface authors supplied no explicit license.

We checked the age entries against the weekly folder names and verified only the descriptions, notes and license texts. No MRI volumes, surface geometry or participant records were downloaded.
