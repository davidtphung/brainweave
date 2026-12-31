# Brainwave Physics Lab

**MODELED · Four independent experiments · No participants.** Each calculation starts from its own inputs. A voltage across one membrane does not determine a population current dipole. The dipole field does not set the MRI scanner field. None of these calculations measures a person's thoughts or supports a quantum theory of consciousness.

## How a membrane charges

A passive, single-compartment membrane stores charge on a capacitor and loses it through a leak resistance. Starting at rest, a constant inward current $I$ produces

$$
V(t)-V_\mathrm{rest}=IR\left(1-e^{-t/\tau}\right),\qquad \tau=RC.
$$

With 100 MΩ and 100 pF, the time constant is 10 ms. A 100 pA step raises the voltage by 6.32 mV after 10 ms and approaches a 10 mV increase. Doubling capacitance doubles the charging time while leaving the final voltage unchanged. This [passive membrane model](https://neuronaldynamics.epfl.ch/online/Ch1.S3.html) omits active ion channels, dendritic geometry and spike generation.

## How a current dipole reaches a sensor

Let $\mathbf q$ be the current dipole moment in A·m and $\mathbf r$ the vector **from source to sensor** in metres. For a homogeneous, isotropic, infinite conductor with conductivity $\sigma$ in S/m, the quasistatic potential relative to infinity and the primary magnetic field are

$$
\phi=\frac{\mathbf q\cdot\mathbf r}{4\pi\sigma |\mathbf r|^3},\qquad
\mathbf B_\mathrm{primary}=\frac{\mu_0}{4\pi}\frac{\mathbf q\times\mathbf r}{|\mathbf r|^3}.
$$

For 10 nA·m at 5 cm, a 45° angle and 0.33 S/m give 0.682 µV and a field magnitude of 283 fT. Doubling distance quarters both values. On the dipole axis the magnetic term vanishes. At 90° the potential vanishes. The point approximation breaks down near the source.

EEG measures voltage differences between electrodes. MEG coils respond to specific field components or gradients. A realistic forward model needs sensor geometry, tissue boundaries and volume currents, as described by [Hämäläinen et al., 1993](https://doi.org/10.1103/RevModPhys.65.413). The primary term alone can substantially misrepresent an external measurement.

## What a static MRI field changes

For ideal, noninteracting spin-½ protons at thermal equilibrium, the Larmor frequency $f$ in Hz and fractional excess $P$ of the lower-energy population obey

$$
f=\frac{|\gamma_p|}{2\pi}B_0,\qquad
P=\frac{N_\mathrm{low}-N_\mathrm{high}}{N_\mathrm{low}+N_\mathrm{high}}=\tanh\left(\frac{hf}{2k_\mathrm B T}\right).
$$

Using the [NIST free-proton frequency ratio](https://physics.nist.gov/cgi-bin/cuu/Value?gammapbar) of approximately 42.57748 MHz/T and [SI constants](https://physics.nist.gov/cuu/Constants/), 3 T at 310 K gives 127.73 MHz and 9.89 excess protons per million. The polarization is a population imbalance. Predicting image intensity would also require proton density, RF excitation, relaxation, gradients, sequence timing and receive sensitivity. See [NIBIB's MRI overview](https://www.nibib.nih.gov/science-education/science-topics/magnetic-resonance-imaging-mri).

## Next validation against a physical source

**Proposed · No measured result yet.** Use the [MNE 4D/BTi phantom protocol](https://github.com/mne-tools/mne-python/blob/main/tutorials/inverse/90_phantom_4DBTi.py), which includes four known dipole locations in a spherical phantom. Verify the data terms and file hashes before ingestion.

1. Fix the source coordinates, their conversion to metres, sensor positions, coil axes and the 70 ms comparison time before scoring.
2. Split sensors into spatially balanced fit and test sets. Estimate the moment from fit sensors alone. Predict the held-out readings with both the primary-only approximation and a spherical volume conductor using identical coil integration.
3. Report held-out normalized RMS error and signed spatial correlation for each location, alongside a zero-field baseline. Bootstrap trials for uncertainty. A smaller error for the sphere would quantify what the simplified model omits. The result would apply to this phantom and instrument.

## When more converter bits stop helping

The thermal voltage of a purely resistive source integrated over an ideal bandwidth Δf is √(4 kᵦ T R Δf). The ADC step is the full input span divided by 2ᴺ. With uncorrelated uniform quantization error, the RMS error is one step divided by √12. The example adds independent noise powers before taking the square root. It integrates the full Nyquist band with no oversampling gain. At 310 K, 10 kΩ, 100 Hz and a 20 mV span, 16 bits give 130.84 nV thermal and 88.10 nV quantization RMS, or 157.74 nV combined. Uniform quantization error is an approximation that can fail on weak or periodic inputs. These values exclude biological noise, amplifier noise, electrode polarization, aliasing, mains and saturation. See [Nyquist, 1928](https://doi.org/10.1103/PhysRev.32.110) and [Analog Devices MT-001](https://www.analog.com/media/en/training-seminars/tutorials/mt-001.pdf).
