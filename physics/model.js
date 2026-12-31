/**
 * Four independent MODELED examples in SI units. Each has its own input
 * parameters. A membrane current alone cannot determine a population dipole,
 * and proton spin populations give no measurement of neural firing.
 *
 * Constants use CODATA 2022, https://physics.nist.gov/cuu/Constants/
 * The gyromagnetic ratio below is gamma/(2 pi), in cycles per second per T.
 */
const MU_0 = 1.25663706127e-6
const PROTON_HZ_PER_T = 42.577478461e6
const PLANCK = 6.62607015e-34
const BOLTZMANN = 1.380649e-23

function finite(x, name) {
  if (!Number.isFinite(x)) throw new RangeError(name + ' must be finite')
  return x
}

function positive(x, name) {
  if (!(finite(x, name) > 0)) throw new RangeError(name + ' must be positive')
  return x
}

function nonnegative(x, name) {
  if (finite(x, name) < 0) throw new RangeError(name + ' must be nonnegative')
  return x
}

/**
 * Single passive compartment at rest, driven by a rectangular current pulse.
 * C dV/dt = I - (V - Vrest)/R. The analytic response is independent of
 * plotting resolution. No active channels, spike threshold or reset.
 * steadyV is the asymptote for a sustained step. peakV is the voltage at
 * pulse offset, a minimum for negative current, even if the trace is cropped.
 * The trace includes both endpoints. Current is on over [onset, offset).
 */
export function membrane({
  resistanceOhm = 100e6,
  capacitanceF = 100e-12,
  currentA = 100e-12,
  restV = -0.07,
  onsetS = 0.01,
  pulseS = 0.04,
  durationS = 0.1,
  steps = 400,
} = {}) {
  positive(resistanceOhm, 'resistanceOhm')
  positive(capacitanceF, 'capacitanceF')
  finite(currentA, 'currentA')
  finite(restV, 'restV')
  nonnegative(onsetS, 'onsetS')
  nonnegative(pulseS, 'pulseS')
  positive(durationS, 'durationS')
  if (!Number.isInteger(steps) || steps < 1 || steps > 100000)
    throw new RangeError('steps must be an integer from 1 to 100000')

  const tauS = positive(resistanceOhm * capacitanceF, 'time constant')
  const offsetS = finite(onsetS + pulseS, 'pulse offset')
  const stepV = finite(currentA * resistanceOhm, 'step response')
  const steadyV = finite(restV + stepV, 'steady voltage')
  // expm1 avoids cancellation for very short pulses.
  const charge = (t) => -stepV * Math.expm1(-t / tauS)
  const responseV = charge(pulseS)
  const peakV = restV + responseV
  const trace = Array.from({ length: steps + 1 }, (_, i) => {
    const timeS = durationS * (i / steps)
    // Avoid an extra sample of current at a boundary like 0.1 + 0.2.
    const reached = (edge) =>
      timeS >= edge || edge - timeS <= 4 * Number.EPSILON * edge
    const off = reached(offsetS)
    const on = !off && reached(onsetS)
    const deltaV = off
      ? responseV * Math.exp(-Math.max(0, timeS - offsetS) / tauS)
      : on
        ? charge(Math.max(0, timeS - onsetS))
        : 0
    const injected = on ? currentA : 0
    const leakA = deltaV / resistanceOhm
    return {
      timeS,
      voltageV: restV + deltaV,
      currentA: injected,
      leakA,
      capacitorA: injected - leakA,
    }
  })
  return { tauS, steadyV, peakV, trace }
}

function xyz(v, name) {
  if (!v || v.length !== 3)
    throw new RangeError(name + ' requires three components')
  return [finite(v[0], name), finite(v[1], name), finite(v[2], name)]
}

/**
 * Quasistatic point current dipole p (A m) in an infinite, homogeneous,
 * isotropic conductor. Use right-handed Cartesian coordinates in metres.
 * With r from source to sensor, n = r/|r|, and V(infinity) = 0,
 * V = p·n/(4 pi sigma |r|²), E = -grad V, B = mu0 (p × n)/(4 pi |r|²).
 * A voltage recording requires a reference. Boundaries, head anatomy,
 * frequency dependence, induction and sensor transfer functions are omitted.
 * The point approximation breaks down near the physical source.
 */
export function dipole({
  momentAm = [0, 0, 1e-8],
  sensorM = [0.03, 0, 0.04],
  sourceM = [0, 0, 0],
  conductivitySm = 0.3,
} = {}) {
  positive(conductivitySm, 'conductivitySm')
  const p = xyz(momentAm, 'momentAm')
  const origin = xyz(sourceM, 'sourceM')
  const r = xyz(sensorM, 'sensorM').map((x, i) => x - origin[i])
  const distanceM = positive(Math.hypot(...r), 'source to sensor distance')
  const n = r.map((x) => x / distanceM)
  const projection = p[0] * n[0] + p[1] * n[1] + p[2] * n[2]
  const scale = 1 / (4 * Math.PI * distanceM * distanceM)
  const potentialV = finite((scale * projection) / conductivitySm, 'potential')
  const electricVm = n.map(
    (ni, i) =>
      finite(
        ((3 * projection * ni - p[i]) * scale) / conductivitySm / distanceM,
        'electric field',
      ) + 0,
  )
  const fieldT = [
    p[1] * n[2] - p[2] * n[1],
    p[2] * n[0] - p[0] * n[2],
    p[0] * n[1] - p[1] * n[0],
  ].map((v) => finite(MU_0 * scale * v, 'magnetic field') + 0)
  return {
    distanceM,
    potentialV,
    electricVm,
    fieldT,
    magnitudeT: Math.hypot(...fieldT),
  }
}

/**
 * Independent spin-1/2 protons at thermal equilibrium in a static field.
 * fieldT is the field magnitude. The dimensionless polarization is the
 * population difference divided by total population, not a receiver signal.
 * Free proton approximation without chemical shielding, RF or relaxation.
 */
export function proton({ fieldT = 3, temperatureK = 310 } = {}) {
  nonnegative(fieldT, 'fieldT')
  positive(temperatureK, 'temperatureK')
  const frequencyHz = finite(PROTON_HZ_PER_T * fieldT, 'Larmor frequency')
  const energyJ = PLANCK * frequencyHz
  const polarization = Math.tanh(energyJ / (2 * BOLTZMANN) / temperatureK)
  return { frequencyHz, energyJ, polarization }
}

/**
 * White Johnson noise from a real resistance at equilibrium, using one-sided
 * equivalent noise bandwidth. The ADC spans spanV peak to peak. Full Nyquist
 * bandwidth and independent, uniform, zero-mean quantization error assumed.
 * No clipping, oversampling gain, front-end noise or electrode impedance model.
 */
export function noise({
  resistanceOhm = 1e4,
  bandwidthHz = 100,
  temperatureK = 310,
  spanV = 0.02,
  bits = 16,
} = {}) {
  positive(resistanceOhm, 'resistanceOhm')
  positive(bandwidthHz, 'bandwidthHz')
  positive(temperatureK, 'temperatureK')
  positive(spanV, 'spanV')
  if (!Number.isInteger(bits) || bits < 1 || bits > 52)
    throw new RangeError('bits must be an integer from 1 to 52')
  const thermalV = finite(
    Math.sqrt(4 * BOLTZMANN * temperatureK * resistanceOhm * bandwidthHz),
    'thermal noise',
  )
  const lsbV = spanV / 2 ** bits
  const quantizationV = lsbV / Math.sqrt(12)
  const combinedV = finite(
    Math.hypot(thermalV, quantizationV),
    'combined noise',
  )
  return { thermalV, lsbV, quantizationV, combinedV }
}
