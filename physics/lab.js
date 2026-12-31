import { membrane, dipole, proton, noise } from "./model.js";
const el = (id) => document.getElementById(id);
const experiments = {
  fields: {
    title: "A dipole in tissue",
    question:
      "Move the sensor from 0° to 90°. Watch the potential fall to zero as the magnetic field reaches its maximum.",
    sliders: [
      ["Distance", 10, 80, 1, 50, "mm"],
      ["Angle from +z", 0, 180, 1, 45, "°"],
      ["Dipole moment", 1, 30, 1, 10, "nA·m"],
      ["Conductivity", 0.1, 0.6, 0.01, 0.33, "S/m"],
    ],
    equation: "φ = (p · r̂) / (4πσr²)      B = μ₀ (p × r̂) / (4πr²)",
    limit:
      "Point dipole along +z in an infinite uniform conductor. The dot marks the sensor in the x–z plane. Potential uses infinity as reference. A head model would also need boundaries, volume currents and real sensors. This example cannot localize brain activity.",
    draw: fields,
  },
  membrane: {
    title: "Charging a membrane",
    question:
      "Double the capacitance. The cell takes twice as long to reach the same fraction of its steady response.",
    sliders: [
      ["Input current", -150, 150, 5, 100, "pA"],
      ["Resistance", 50, 150, 5, 100, "MΩ"],
      ["Capacitance", 50, 200, 5, 100, "pF"],
      ["Pulse width", 5, 80, 5, 40, "ms"],
    ],
    equation: "C dV/dt = I − (V − Vᵣ) / R      τ = RC",
    limit:
      "Exact passive response of a single electrical compartment at −70 mV rest. Input starts at 10 ms. The export includes the injected, leak and capacitive currents every 0.25 ms. This model omits ion channel gating and cannot generate action potentials.",
    draw: charge,
  },
  noise: {
    title: "What limits the recorder?",
    question:
      "Add more bits to the converter. Once thermal noise dominates, extra resolution makes little difference.",
    sliders: [
      ["Resistance", 1, 100, 1, 10, "kΩ"],
      ["Bandwidth", 10, 1000, 10, 100, "Hz"],
      ["Input span", 1, 100, 1, 20, "mV p-p"],
      ["Resolution", 8, 24, 1, 16, "bits"],
    ],
    equation: "vᵣ = √(4 kᵦTR Δf)      vₛ = span / (2ᴺ √12)",
    limit:
      "Input-referred RMS voltage at 310 K. We assume a resistive source, an ideal brick-wall bandwidth to Nyquist, no clipping and independent, uniform quantization error. Real electrodes, amplifiers, interference and motion add other errors. This is an illustrative budget for an ideal recorder.",
    draw: budget,
  },
  spin: {
    title: "Where MRI begins",
    question:
      "Increase the static field. A proton has two spin energy levels. The gap between them sets the resonance frequency.",
    sliders: [
      ["Static field", 0, 7, 0.1, 3, "T"],
      ["Temperature", 270, 340, 1, 310, "K"],
    ],
    equation: "ΔE = h f      f = (γₚ / 2π) B₀      P = tanh(ΔE / 2kᵦT)",
    limit:
      "Independent free protons at thermal equilibrium. The population excess is the difference between the two populations per million spins. MRI also requires excitation, relaxation and spatial encoding. This quantum model concerns nuclei in a scanner and makes no inference about cognition.",
    draw: spin,
  },
};
const blue = "#618bff",
  violet = "#997bff",
  grey = "#424250";
const line = (x, y, X, Y, color = grey, w = 1, extra = "") =>
  `<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${color}" stroke-width="${w}" ${extra}/>`;
const label = (x, y, t, align = "middle") =>
  `<text x="${x}" y="${y}" text-anchor="${align}">${t}</text>`;
const dot = (x, y, r, color = "white") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
const path = (points, color, width = 2, fill = "none") =>
  `<polyline points="${points.map(([x, y]) => x.toFixed(2) + "," + y.toFixed(2)).join(" ")}" stroke="${color}" stroke-width="${width}" fill="${fill}" stroke-linejoin="round"/>`;
const seq = (length, fn) => Array.from({ length }, (_, i) => fn(i));
function fields([mm, degrees, moment, sigma]) {
  const theta = (degrees * Math.PI) / 180;
  const unit = (x) => (Math.abs(x) < 1e-12 ? 0 : x);
  const x = mm * unit(Math.sin(theta)),
    z = mm * unit(Math.cos(theta));
  const input = {
    momentAm: [0, 0, moment * 1e-9],
    sensorM: [x / 1000, 0, z / 1000],
    conductivitySm: sigma,
  };
  const out = dipole(input);
  const scale = 1.94,
    sx = 280 + x * scale,
    sy = 180 - z * scale;
  // At a fixed potential, r² is proportional to cos(theta). Display signed
  // contours only where the point approximation has a finite radius.
  let graph = line(40, 180, 520, 180) + line(280, 0, 280, 360);
  for (const sign of [1, -1]) {
    const color = sign === 1 ? blue : violet;
    for (let i = 0; i < 17; i++) {
      const level = 0.04 * 1.45 ** i;
      const radius =
        scale *
        1000 *
        Math.sqrt((moment * 1e-9) / (4 * Math.PI * sigma * level * 1e-6));
      const points = seq(181, (j) => {
        const angle = ((j - 90) * Math.PI) / 180,
          r = radius * Math.sqrt(Math.cos(angle));
        return [280 + r * Math.sin(angle), 180 - sign * r * Math.cos(angle)];
      });
      graph += path(points, color, 1.15, color + "0d");
    }
  }
  const clip = "url(#plane)";
  graph =
    '<defs><clipPath id="plane"><rect x="35" y="8" width="490" height="344" rx="15"/></clipPath></defs><g clip-path="' +
    clip +
    '">' +
    graph +
    "</g>";
  graph += line(280, 180, sx, sy, "white", 1.3, 'stroke-dasharray="4 4"');
  graph +=
    dot(280, 180, 9, "#050507") +
    line(280, 186, 280, 174, "white", 2) +
    path(
      [
        [276, 178],
        [280, 174],
        [284, 178],
      ],
      "white",
    );
  graph +=
    dot(sx, sy, 15, "#ffffff25") +
    dot(sx, sy, 7, "white") +
    dot(sx, sy, 3, blue);
  graph += label(24, 28, "+φ") + label(24, 340, "−φ") + label(540, 184, "+x");
  graph +=
    line(470, 335, 470 + 20 * scale, 335, "white", 2) +
    label(490, 324, "20 mm");
  return {
    input,
    out,
    graph,
    caption:
      "Equal-potential contours · Positive above, negative below · +z up",
    values: [
      ["Potential", (out.potentialV * 1e6).toFixed(3) + " µV"],
      [
        "Electric field",
        (Math.hypot(...out.electricVm) * 1e6).toFixed(2) + " µV/m",
      ],
      ["Primary magnetic field", (out.magnitudeT * 1e15).toFixed(1) + " fT"],
    ],
  };
}
function charge([pA, mohm, pF, width]) {
  const input = {
    currentA: pA * 1e-12,
    resistanceOhm: mohm * 1e6,
    capacitanceF: pF * 1e-12,
    pulseS: width / 1000,
    restV: -0.07,
    onsetS: 0.01,
    durationS: 0.1,
    steps: 400,
  };
  const out = membrane(input);
  const X = (ms) => 60 + ms * 4.68,
    Y = (mv) => 188 - (mv + 70) * 5;
  let graph =
    '<rect x="' +
    X(10) +
    '" y="73" width="' +
    width * 4.68 +
    '" height="240" fill="#6c4cf114"/>';
  for (let mv = -90; mv <= -50; mv += 10)
    graph += line(60, Y(mv), 528, Y(mv)) + label(45, Y(mv) + 5, mv, "end");
  for (let ms = 0; ms <= 100; ms += 20) graph += label(X(ms), 338, ms);
  const h = 40 - pA * 0.15;
  graph += path(
    [
      [60, 40],
      [X(10), 40],
      [X(10), h],
      [X(10 + width), h],
      [X(10 + width), 40],
      [528, 40],
    ],
    violet,
  );
  graph += path(
    out.trace.map((d) => [X(d.timeS * 1000), Y(d.voltageV * 1000)]),
    blue,
    3,
  );
  graph += dot(X(10 + width), Y(out.peakV * 1000), 5);
  return {
    input,
    out,
    graph,
    caption: "Current pulse above · Membrane voltage (mV) over time (ms)",
    values: [
      ["Time constant", (out.tauS * 1e3).toFixed(2) + " ms"],
      ["At pulse end", (out.peakV * 1000).toFixed(2) + " mV"],
      ["Sustained limit", (out.steadyV * 1000).toFixed(2) + " mV"],
    ],
  };
}
function budget([kOhm, hz, mV, bits]) {
  const input = {
    resistanceOhm: kOhm * 1000,
    bandwidthHz: hz,
    temperatureK: 310,
    spanV: mV * 0.001,
    bits,
  };
  const out = noise(input);
  const Y = (v) => 253 - 36 * Math.log10(v * 1e9);
  let graph = "";
  for (let i = 0; i <= 5; i++) {
    graph +=
      line(54, 253 - 36 * i, 518, 253 - 36 * i) +
      label(
        46,
        258 - 36 * i,
        ["1", "10", "100", "1k", "10k", "100k"][i],
        "end",
      );
  }
  const levels = seq(17, (i) => noise({ ...input, bits: 8 + i }));
  const U = (n) => 54 + (n - 8) * 29;
  graph += line(
    U(bits),
    36,
    U(bits),
    292,
    "#a9a9b5",
    1,
    'stroke-dasharray="4 5"',
  );
  graph += line(U(8), Y(out.thermalV), U(24), Y(out.thermalV), violet, 2);
  graph += path(
    levels.map((d, i) => [U(i + 8), Y(d.combinedV)]),
    blue,
    3,
  );
  for (let i = 8; i <= 24; i += 2) graph += label(U(i), 317, i);
  graph +=
    dot(U(bits), Y(out.combinedV), 6) +
    label(54, 26, "Noise (nV RMS)", "start") +
    label(518, 347, "Bits", "end");
  const rms = (v) =>
    (v * 1e9).toLocaleString("en-US", { maximumFractionDigits: 2 }) + " nV";
  return {
    input,
    out: { ...out, sweep: levels.map((d, i) => ({ bits: i + 8, ...d })) },
    graph,
    caption:
      "Blue · Combined noise     /     Violet · Thermal floor     /     Log scale",
    values: [
      ["Thermal RMS", rms(out.thermalV)],
      ["Quantization RMS", rms(out.quantizationV)],
      ["Combined RMS", rms(out.combinedV)],
    ],
  };
}
function spin([fieldT, temperatureK]) {
  const input = { fieldT, temperatureK };
  const out = proton(input);
  const x = 70 + 60 * fieldT,
    split = fieldT * 17;
  let graph =
    line(70, 180, 490, 180) +
    line(70, 180, 490, 61, blue, 2) +
    line(70, 180, 490, 299, violet, 2);
  graph += line(
    x,
    180 - split,
    x,
    180 + split,
    "white",
    2,
    'stroke-dasharray="4 4"',
  );
  graph += dot(x, 180 - split, 6) + dot(x, 180 + split, 6);
  graph +=
    label(70, 30, "Energy", "start") +
    label(490, 33, "Higher · −½", "end") +
    label(490, 282, "Lower · +½", "end");
  for (let i = 0; i <= 7; i++) graph += label(70 + i * 60, 334, i + " T");
  return {
    input,
    out,
    graph,
    caption:
      "Proton energy levels relative to their midpoint · Static field (T)",
    values: [
      ["Resonance", (out.frequencyHz / 1e6).toFixed(3) + " MHz"],
      ["Energy gap", out.energyJ.toExponential(3) + " J"],
      ["Population excess", (out.polarization * 1e6).toFixed(3) + " ppm"],
    ],
  };
}
let snapshot;
function mount() {
  const key = location.hash.slice(1);
  const name = Object.hasOwn(experiments, key) ? key : "fields";
  const exp = experiments[name];
  for (const link of document.querySelectorAll(".tabs a")) {
    if (link.hash === "#" + name) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  for (const [id, value] of Object.entries({
    experiment: exp.title,
    question: exp.question,
    equation: exp.equation,
    limit: exp.limit,
  }))
    el(id).textContent = value;
  el("controls").innerHTML = exp.sliders
    .map(
      ([label, min, max, step, value], i) =>
        `<div><label for="p${i}">${label}<output id="o${i}" for="p${i}"></output></label><input type="range" min="${min}" max="${max}" step="${step}" value="${value}" id="p${i}"></div>`,
    )
    .join("");
  function update() {
    const args = exp.sliders.map((s, i) => {
      const slider = el("p" + i);
      const display = slider.value + " " + s[5];
      el("o" + i).textContent = display;
      slider.setAttribute("aria-valuetext", display);
      return slider.valueAsNumber;
    });
    const { input, out, graph, caption, values } = exp.draw(args);
    snapshot = {
      version: 1,
      experiment: name,
      flag: "MODELED",
      participants: 0,
      source: "https://brainwave.davidtphung.com/physics/model.js",
      equation: exp.equation,
      assumptions: exp.limit,
      input,
      output: out,
    };
    el("plot").innerHTML = graph;
    el("caption").textContent = caption;
    el("values").innerHTML = values
      .map(([k, v]) => `<div><small>${k}</small><strong>${v}</strong></div>`)
      .join("");
  }
  el("controls").oninput = update;
  update();
}
el("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json" }),
  );
  a.download = "brainwave-" + snapshot.experiment + ".json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
el("reset").onclick = mount;
window.addEventListener("hashchange", mount);
mount();
