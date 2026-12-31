import test from 'node:test'
import assert from 'node:assert/strict'
import {
  dipole,
  membrane,
  noise,
  proton,
} from './model.js'

function near(actual, expected, tolerance = 1e-12) {
  assert.ok(
    Number.isFinite(actual) &&
      Math.abs(actual - expected) <= tolerance * Math.abs(expected),
    `${actual} differs from ${expected}`,
  )
}

test('a passive 100 MΩ, 100 pF cell reaches 63.2% of the step at 10 ms', () => {
  const { tauS, steadyV, peakV, trace } = membrane()
  near(tauS, 0.01)
  near(steadyV, -0.06)
  assert.equal(trace.length, 401)
  assert.equal(trace[0].voltageV, -0.07)
  assert.equal(trace[40].currentA, 1e-10)
  near(trace[80].voltageV, -0.07 + 0.01 * (1 - 1 / Math.E))
  near(peakV, -0.06018315638888735)
  near(trace[200].voltageV, peakV)
  assert.equal(trace[200].currentA, 0)
  near(trace[240].voltageV, -0.07 + (peakV + 0.07) / Math.E)
  for (const row of trace) {
    near(row.leakA + row.capacitorA, row.currentA)
  }
})

test('negative step, non-grid offset, zero pulse and very short pulse are stable', () => {
  const coarse = membrane({
    onsetS: 0.005,
    pulseS: 0.027,
    steps: 8,
    currentA: -1e-10,
  })
  const fine = membrane({
    onsetS: 0.005,
    pulseS: 0.027,
    steps: 800,
    currentA: -1e-10,
  })
  assert.ok(coarse.peakV < -0.07)
  for (const [i, point] of coarse.trace.entries())
    near(point.voltageV, fine.trace[i * 100].voltageV)
  const exact = membrane({ onsetS: 0.1, pulseS: 0.2, durationS: 1, steps: 10 })
  assert.equal(exact.trace[3].currentA, 0)
  near(exact.trace[3].voltageV, exact.peakV)
  for (const x of membrane({ pulseS: 0 }).trace) {
    assert.equal(x.currentA, 0)
    assert.equal(x.voltageV, -0.07)
  }
  near(membrane({ pulseS: 1e-20, restV: 0 }).peakV, 1e-20)
})

test('on the axis a dipole has electric potential but no magnetic field', () => {
  const front = dipole({ sensorM: [0, 0, 0.05] })
  const rear = dipole({ sensorM: [0, 0, -0.05] })
  near(front.potentialV, 1.061032953945969e-6)
  near(rear.potentialV, -front.potentialV)
  assert.deepEqual(front.fieldT, [0, 0, 0])
  assert.equal(rear.magnitudeT, 0)
  near(front.electricVm[2], (2 * front.potentialV) / 0.05)
})

test('a transverse sensor sees magnetic field with zero scalar potential', () => {
  const { potentialV, fieldT, magnitudeT } = dipole({ sensorM: [0.05, 0, 0] })
  assert.equal(potentialV, 0)
  near(magnitudeT, 400e-15, 1e-8)
  assert.deepEqual(fieldT, [0, magnitudeT, 0])
  const reversed = dipole({ sensorM: [0.05, 0, 0], momentAm: [0, 0, -1e-8] })
  near(reversed.fieldT[1], -magnitudeT)
  const rotated = dipole({ sensorM: [0, 0.05, 0], momentAm: [1e-8, 0, 0] })
  near(rotated.fieldT[2], magnitudeT)
  const zero = dipole({ momentAm: [0, 0, 0] })
  assert.equal(zero.magnitudeT, 0)
  assert.equal(zero.potentialV, 0)
})

test('relocating the origin preserves fields and changing distance scales them', () => {
  const point = dipole()
  near(point.distanceM, 0.05)
  near(point.potentialV, 8.48826363157e-7)
  near(point.fieldT[1], 240e-15, 1e-8)
  const shifted = dipole({ sourceM: [1, 2, 3], sensorM: [1.03, 2, 3.04] })
  near(shifted.potentialV, point.potentialV)
  near(shifted.magnitudeT, point.magnitudeT)
  const far = dipole({ sensorM: [0.06, 0, 0.08] })
  near(far.potentialV, point.potentialV / 4)
  near(far.magnitudeT, point.magnitudeT / 4)
  near(far.electricVm[0], point.electricVm[0] / 8)
  const conductive = dipole({ conductivitySm: 0.6 })
  near(conductive.potentialV, point.potentialV / 2)
  near(conductive.magnitudeT, point.magnitudeT)
})

test('electric field agrees with the negative finite-difference voltage gradient', () => {
  const sensorM = [0.04, 0.035, -0.012]
  const momentAm = [1e-8, -2e-9, 1.2e-9]
  const { electricVm, fieldT, magnitudeT } = dipole({ sensorM, momentAm })
  const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0)
  for (const v of [sensorM, momentAm]) {
    assert.ok(Math.abs(dot(fieldT, v)) < 1e-14 * magnitudeT * Math.hypot(...v))
  }
  for (let axis = 0; axis < 3; axis++) {
    const delta = 1e-7
    const voltage = (dx) =>
      dipole({
        momentAm,
        sensorM: sensorM.map((v, i) => (i === axis ? v + dx : v)),
      }).potentialV
    near(
      electricVm[axis],
      (voltage(-delta) - voltage(delta)) / (2 * delta),
      1e-8,
    )
  }
})

test('free proton Larmor frequency uses cycles per second, and spin splitting uses h', () => {
  const low = proton({ fieldT: 50e-6, temperatureK: 310 })
  near(low.frequencyHz, 2128.87392305)
  near(low.energyJ, 1.4106067954635e-30)
  near(low.polarization, low.energyJ / (2 * 1.380649e-23 * 310))
  const high = proton()
  near(high.frequencyHz, 127.732435383e6)
  near(high.polarization, 9.887403318324e-6)
  assert.equal(proton({ temperatureK: 1e-8 }).polarization, 1)
  assert.ok(proton({ temperatureK: 350 }).polarization < high.polarization)
  assert.deepEqual(proton({ fieldT: 0 }), {
    frequencyHz: 0,
    energyJ: 0,
    polarization: 0,
  })
})

test('reject invalid domains instead of substituting silent defaults or infinities', () => {
  for (const params of [
    { steps: 0 },
    { steps: 1.1 },
    { steps: 1e9 },
    { onsetS: -1 },
    { capacitanceF: 0 },
    { resistanceOhm: NaN },
    { pulseS: -1 },
    { currentA: Infinity },
  ])
    assert.throws(() => membrane(params), RangeError)
  for (const params of [
    { conductivitySm: 0 },
    { momentAm: [1, 2] },
    { sensorM: [0, 0, 0] },
    { sourceM: [0, Infinity, 1] },
    { momentAm: [1, , 3] },
  ])
    assert.throws(() => dipole(params), RangeError)
  for (const params of [
    { fieldT: -1 },
    { temperatureK: 0 },
    { temperatureK: NaN },
  ])
    assert.throws(() => proton(params), RangeError)
})

test('Johnson and full Nyquist ideal ADC noise add in variance', () => {
  const a = noise()
  near(a.thermalV, 130.84359976705e-9)
  near(a.lsbV, 305.17578125e-9)
  near(a.quantizationV, 88.096659727421e-9)
  near(a.combinedV, 157.737341980677e-9)
  near(a.combinedV ** 2, a.thermalV ** 2 + a.quantizationV ** 2)
  near(noise({ bandwidthHz: 400 }).thermalV, 2 * a.thermalV)
  near(noise({ resistanceOhm: 40000 }).thermalV, 2 * a.thermalV)
  near(noise({ bits: 17 }).quantizationV, a.quantizationV / 2)
  near(noise({ spanV: 0.04 }).lsbV, 2 * a.lsbV)
  near(noise({ bits: 17 }).thermalV, a.thermalV)
  for (const params of [
    { bits: 1.5 },
    { bits: 0 },
    { bits: 53 },
    { spanV: -1 },
    { temperatureK: 0 },
    { resistanceOhm: -1 },
    { bandwidthHz: NaN },
  ])
    assert.throws(() => noise(params), RangeError)
})
