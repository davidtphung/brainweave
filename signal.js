// Signal Lab: signals on the map, each one labeled as recorded, simulated or live from your own board.
// Recorded data comes from data/signal.json (built by pipelines/build_signals.py). Simulated signals are made in this file
// and never saved. Nothing here decodes thoughts: a prompt only starts made-up sources.
import { GANGLION, canConnect, connect, createDecoder, encodeV3 } from './ganglion.js';

const X = window.__atlas, gl = X.gl, $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k != null)); return e; };
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const bytes = async (name) => { const r = await fetch('data/' + name); if (!r.ok) throw new Error('missing ' + name); return r.arrayBuffer(); };
const fall = (r, r0, len) => Math.exp(-r / len) / (1 + (r / r0) * (r / r0));   // near: one over distance squared. far: exponential.

let S = null, panel = null, mode = 'recorded', raf = 0, open = false;
const L = {};                       // layers this file owns: electrodes, cells, synapses
const rec = { t: 0, playing: false, last: 0, env: null, waves: null };
const sim = { events: [], carry: 14 };
const dev = { link: null, demo: 0, buf: null, at: 0, n: 0, label: '', decode: null, phase: 0 };
const tis = { cells: null, kind: null, picked: -1, near: 0 };

// ------------------------------------------------------------------ layers
function addLayer(id, system, xyz, flag, size, kind) {
  const layer = { id, system, n: xyz.length / 3, xyz, flag, size, kind, scale: 'SIG', t_axis: true, show: 0, nopick: true, label: id };
  X.setupLayer(layer);
  layer.vals = new Uint8Array(layer.n).fill(255);
  return layer;
}
function setVals(layer) { gl.bindBuffer(gl.ARRAY_BUFFER, layer.valBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, layer.vals); X.wake(); }
function setFlag(layer, flag) {
  layer.flag = flag; const c = X.FLAG_RGB[flag], col = new Uint8Array(layer.n * 3);
  for (let i = 0; i < layer.n; i++) { col[i * 3] = c[0] * 255; col[i * 3 + 1] = c[1] * 255; col[i * 3 + 2] = c[2] * 255; }
  gl.bindBuffer(gl.ARRAY_BUFFER, layer.colBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, col); X.wake();
}
function showOnly(...ids) { for (const k of Object.keys(L)) L[k].show = ids.includes(k) ? 1 : 0; X.wake(); }
// While the lab is open the brain behind the signal is turned down, so the signal is what you see.
const QUIET = { 'hmni-voxels': 0.16, 'h01-sample': 1 };
function quiet(system) { for (const layer of X.LAYERS) if (!layer.nopick) { if (layer.system === system) layer.show = QUIET[layer.id] || 0; else delete layer.show; } X.wake(); }
function face(id, yaw, pitch) { const s = X.SYS.get(id); X.visit(id); X.flyTo(s.pos, s.radius * (innerWidth > 820 ? 3 : 4.6), { yaw, pitch }); }

// ------------------------------------------------------------------ recorded
function drawRecorded() {
  const e = S.ecog, f = Math.min(e.frames - 1, Math.floor(rec.t * e.fps)), row = rec.env.subarray(f * e.n, (f + 1) * e.n);
  for (let i = 0; i < e.n; i++) L.electrodes.vals[i] = 34 + ((row[i] * 221) >> 8);
  setVals(L.electrodes);
  $('sg-range').value = rec.t; $('sg-clock').textContent = `${fmt(e.t0 + rec.t)} of 30:00`;
  drawWaves();
}
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function drawWaves() {
  const c = $('sg-wave'), e = S.ecog; if (!c) return;
  const g = sized(c), w = c.width, hgt = c.height, span = 4, t0 = rec.t - span / 2;
  g.clearRect(0, 0, w, hgt);
  const rows = [[0, '#6f94ff', 'Heart (EKG)'], [1, '#6f94ff', `Electrode ${e.waves[1].name}`]];
  rows.forEach(([k, color, label], r) => {
    const mid = (hgt / rows.length) * (r + 0.5), amp = hgt / rows.length * 0.42, base = k * e.wave_len;
    g.strokeStyle = color; g.lineWidth = devicePixelRatio; g.beginPath();
    for (let x = 0; x < w; x++) {
      const i = Math.round((t0 + (x / w) * span) * e.wave_rate);
      if (i < 0 || i >= e.wave_len) continue;
      const y = mid - (rec.waves[base + i] / 30000) * amp;
      x ? g.lineTo(x, y) : g.moveTo(x, y);
    }
    g.stroke();
    g.fillStyle = '#9ba0ae'; g.font = `${11 * devicePixelRatio}px system-ui`; g.fillText(label, 6 * devicePixelRatio, mid - amp + 4 * devicePixelRatio);
  });
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(w / 2, 0, devicePixelRatio, hgt);
}
function sized(c) { const d = devicePixelRatio, w = Math.round(c.clientWidth * d), hh = Math.round(c.clientHeight * d); if (c.width !== w || c.height !== hh) { c.width = w; c.height = hh; } return c.getContext('2d'); }

// ------------------------------------------------------------------ simulated
function hash(s) { let v = 2166136261; for (let i = 0; i < s.length; i++) { v ^= s.charCodeAt(i); v = Math.imul(v, 16777619); } return v >>> 0; }
function prompt(text) {
  const words = text.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0, 40), e = S.ecog, now = performance.now();
  sim.events = words.map((w, k) => { const v = hash(w), at = v % e.n; return { at, x: e.mni_mm[at * 3], y: e.mni_mm[at * 3 + 1], z: e.mni_mm[at * 3 + 2], start: now + k * 320, word: w }; });
  $('sg-said').textContent = words.length ? `${words.length} made-up source${words.length > 1 ? 's' : ''}, one for each word. The same word always lands in the same place.` : 'Type a few words first.';
  loop();
}
function drawSimulated(now) {
  const e = S.ecog, v = L.electrodes.vals, m = e.mni_mm; let live = false;
  v.fill(20);
  for (const ev of sim.events) {
    const age = (now - ev.start) / 1000; if (age < 0) { live = true; continue; } if (age > 1.6) continue; live = true;
    const amp = Math.min(1, age / 0.06) * Math.exp(-age / 0.42);
    for (let i = 0; i < e.n; i++) {
      const d = Math.hypot(m[i * 3] - ev.x, m[i * 3 + 1] - ev.y, m[i * 3 + 2] - ev.z);
      v[i] = Math.min(255, v[i] + 225 * amp * fall(d, 6, sim.carry));
    }
  }
  setVals(L.electrodes);
  return live;
}
function drawFalloff() {
  const c = $('sg-fall'); if (!c) return; const g = sized(c), w = c.width, hgt = c.height, d = devicePixelRatio, max = 60;
  g.clearRect(0, 0, w, hgt); g.strokeStyle = '#c9ccd6'; g.lineWidth = 1.5 * d; g.beginPath();
  for (let x = 0; x < w; x++) { const y = hgt - 4 * d - fall((x / w) * max, 6, sim.carry) * (hgt - 18 * d); x ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke(); g.fillStyle = '#9ba0ae'; g.font = `${11 * d}px system-ui`; g.fillText('strength', 6 * d, 12 * d); g.fillText(`${max} mm`, w - 40 * d, hgt - 6 * d);
}

// ------------------------------------------------------------------ your board
function feed(samples) {
  for (const s of samples) { for (let c = 0; c < 4; c++) dev.buf[c][dev.at] = s[c]; dev.at = (dev.at + 1) % dev.buf[0].length; dev.n++; }
}
function drawDevice() {
  const c = $('sg-dev'); if (!c || !dev.buf) return; const g = sized(c), w = c.width, hgt = c.height, d = devicePixelRatio, len = dev.buf[0].length;
  g.clearRect(0, 0, w, hgt);
  const color = dev.link ? '#6f94ff' : '#c9ccd6', out = [];
  for (let ch = 0; ch < 4; ch++) {
    const b = dev.buf[ch], mid = (hgt / 4) * (ch + 0.5); let mean = 0; for (let i = 0; i < len; i++) mean += b[i]; mean /= len;
    let sq = 0; for (let i = 0; i < len; i++) sq += (b[i] - mean) ** 2; const rms = Math.sqrt(sq / len), gain = (hgt / 4) * 0.4 / Math.max(20, rms * 3);
    g.strokeStyle = color; g.lineWidth = d; g.beginPath();
    for (let x = 0; x < w; x++) { const y = mid - (b[(dev.at + Math.floor((x / w) * len)) % len] - mean) * gain; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.fillStyle = '#9ba0ae'; g.font = `${11 * d}px system-ui`; g.fillText(`Channel ${ch + 1}`, 6 * d, mid - (hgt / 8) + 12 * d);
    out.push(`${ch + 1}: ${rms < 10 ? rms.toFixed(1) : Math.round(rms)} µV`);
  }
  $('sg-rms').textContent = dev.n ? `Size of each signal over the last 5 seconds. ${out.join('  ')}` : '';
}
function stopDevice() { if (dev.link) { dev.link.stop(); dev.link = null; } clearInterval(dev.demo); dev.demo = 0; }
function startDemo() {
  stopDevice(); dev.decode = createDecoder(3); dev.n = 0; let id = 0, t = 0;
  const one = () => { t += 1 / GANGLION.rate; const beat = (t * 1.1) % 1; return [18 * Math.sin(2 * Math.PI * 10 * t) + 6 * (Math.random() - 0.5), 12 * Math.sin(2 * Math.PI * 10 * t + 1) + 6 * (Math.random() - 0.5), (beat < 0.03 ? 220 : beat < 0.06 ? -60 : 0) + 4 * (Math.random() - 0.5), 5 * (Math.random() - 0.5)]; };
  dev.demo = setInterval(() => { feed(dev.decode(encodeV3(id++ % 100, one(), one()))); }, 10);
  status('A made-up signal, sent through the same decoder a real board would use.', 'MODELED'); loop();
}
async function startBoard() {
  stopDevice(); dev.n = 0;
  try {
    dev.link = await connect(feed, (msg) => { status(msg, msg === 'Disconnected' ? 'GAP' : 'MEASURED'); if (msg === 'Disconnected') dev.link = null; });
    loop();
  } catch (e) { dev.link = null; status(e.name === 'NotFoundError' ? 'No board was chosen.' : `Could not connect: ${e.message}`, 'GAP'); }
}
function status(text, flag) { const s = $('sg-status'); if (!s) return; s.textContent = text; s.className = 'sg-status ' + flag; $('sg-devtag').textContent = flag === 'MEASURED' ? 'Measured, live' : flag === 'MODELED' ? 'Simulated' : 'Not connected'; $('sg-devtag').className = 'tag flag ' + (flag === 'GAP' ? 'MODELED' : flag); }

// ------------------------------------------------------------------ tissue
function placeElectrode() {
  const h = S.h01, sys = X.SYS.get('h01'), k = sys.display_units_per_unit, n = h.cells.n, p = tis.cells, q = h.quant;
  let i; do { i = Math.floor(Math.random() * n); } while (tis.kind[i] !== 0);
  tis.picked = i; const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; let near = 0;
  for (let j = 0; j < n; j++) {
    const um = Math.hypot(p[j * 3] - x, p[j * 3 + 1] - y, p[j * 3 + 2] - z) / q / k, neuron = tis.kind[j] === 0;
    if (neuron && um <= 100) near++;
    L.cells.vals[j] = neuron ? Math.max(14, Math.round(255 * fall(um, 20, 50))) : 6;
  }
  L.cells.vals[i] = 255; tis.near = near; setVals(L.cells); L.synapses.show = 0.1; L.cells.base = 1;
  X.flyTo([x / q + sys.pos[0], y / q + sys.pos[1], z / q + sys.pos[2]], 1.5, { dur: REDUCED ? 0 : 1400 });
  $('sg-near').textContent = `${near} neuron cell bod${near === 1 ? 'y lies' : 'ies lie'} within 100 micrometers of this spot, counting the one it sits on. Brightness shows how much of each one a simulated electrode here would pick up.`;
}
function resetTissue() {
  for (let j = 0; j < S.h01.cells.n; j++) L.cells.vals[j] = tis.kind[j] === 0 ? 255 : tis.kind[j] === 1 ? 56 : 30;
  setVals(L.cells); L.synapses.show = 0.6; L.cells.base = 0.3; tis.picked = -1; if ($('sg-near')) $('sg-near').textContent = '';
}
function drawHistogram() {
  const c = $('sg-hist'); if (!c) return; const g = sized(c), w = c.width, hgt = c.height, d = devicePixelRatio, v = S.h01.voxels;
  const bins = new Array(12).fill(0); for (const n of v.neurons) if (n) bins[Math.min(11, Math.floor(n / 5))]++;
  const top = Math.max(...bins); g.clearRect(0, 0, w, hgt);
  bins.forEach((b, i) => { const bh = (b / top) * (hgt - 22 * d); g.fillStyle = i === 8 ? '#c9ccd6' : '#6f94ff'; g.fillRect((i / 12) * w + d, hgt - 16 * d - bh, w / 12 - 2 * d, bh); });
  g.fillStyle = '#9ba0ae'; g.font = `${11 * d}px system-ui`; g.fillText('0', 2 * d, hgt - 3 * d); g.fillText('40', (8 / 12) * w, hgt - 3 * d); g.fillText('55+', w - 26 * d, hgt - 3 * d);
}

// ------------------------------------------------------------------ loop
function loop() { if (!raf && open) raf = requestAnimationFrame(tick); }
function tick(now) {
  raf = 0; if (!open) return; let again = false;
  if (mode === 'recorded') {
    if (rec.playing) { rec.t += Math.min(0.1, (now - rec.last) / 1000); if (rec.t >= S.ecog.seconds) rec.t = 0; again = true; }
    rec.last = now; drawRecorded();
  } else if (mode === 'simulated') again = drawSimulated(now);
  else if (mode === 'device') { drawDevice(); again = !!(dev.link || dev.demo); }
  if (again) raf = requestAnimationFrame(tick);
}

// ------------------------------------------------------------------ panel
const tag = (flag, text) => el('span', { className: 'tag flag ' + flag }, text);
const src = (list) => el('details', { className: 'sg-src' }, el('summary', {}, 'Sources'), el('ul', {}, ...list.map((s) => el('li', {}, el('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.what || s.url), ` · ${Math.round(s.bytes / 1024)} KB · fetched ${s.retrieved_at.slice(0, 10)}`))));
const VIEWS = {
  recorded() {
    const e = S.ecog;
    return [
      el('div', { className: 'tags' }, tag('MEASURED', 'Measured'), el('span', { className: 'tag' }, 'human'), el('span', { className: 'tag' }, 'one person')),
      el('p', { className: 'sg-lead' }, `${e.n} electrodes on one listener's brain, over 60 seconds of a story they were hearing. A brighter dot means more fast activity under that electrode.`),
      el('div', { className: 'sg-play' },
        el('button', { id: 'sg-toggle', type: 'button', className: 'sg-round', ariaLabel: 'Play the recording', onclick: togglePlay }, '▶'),
        el('div', { className: 'sg-grow' }, el('input', { id: 'sg-range', type: 'range', min: 0, max: e.seconds, step: 1 / e.fps, value: 0, ariaLabel: 'Time in the recording', oninput: (ev) => { rec.t = +ev.target.value; drawRecorded(); } }), el('span', { id: 'sg-clock', className: 'num dim' }))),
      el('canvas', { id: 'sg-wave', className: 'sg-canvas tall', role: 'img', ariaLabel: 'Heart and one electrode, four seconds around the playhead' }),
      el('p', { className: 'dim' }, `The heart trace is in the same file. A simple detector finds ${e.heart.beats.length} beats in this minute, about ${Math.round(e.heart.per_minute)} a minute. That is a count, not a medical reading.`),
      el('h3', {}, 'What to keep in mind'),
      el('p', { className: 'dim' }, `${e.uncertainty} ${e.position_note}`),
      el('p', { className: 'dim' }, `${e.dataset}, ${e.license}. ${e.method}`),
      src(e.sources),
    ];
  },
  simulated() {
    return [
      el('div', { className: 'tags' }, tag('MODELED', 'Simulated'), el('span', { className: 'tag' }, 'not a recording')),
      el('p', { className: 'sg-lead' }, 'Type anything. Each word starts a made-up source on the same electrodes, and the light fades with distance.'),
      el('form', { className: 'sg-form', onsubmit: (ev) => { ev.preventDefault(); prompt($('sg-prompt').value); } },
        el('input', { id: 'sg-prompt', type: 'text', placeholder: 'Type a sentence', autocomplete: 'off', maxLength: 240, ariaLabel: 'Words to turn into simulated signals' }),
        el('button', { type: 'submit', className: 'cta' }, 'Light it up')),
      el('p', { id: 'sg-said', className: 'dim', ariaLive: 'polite' }),
      el('h3', {}, 'How far a signal carries'),
      el('canvas', { id: 'sg-fall', className: 'sg-canvas', role: 'img', ariaLabel: 'Signal strength against distance' }),
      el('input', { type: 'range', min: 4, max: 40, step: 1, value: sim.carry, ariaLabel: 'How far a signal carries, in millimeters', oninput: (ev) => { sim.carry = +ev.target.value; drawFalloff(); } }),
      el('p', { className: 'dim' }, 'Close to a source the strength drops with the square of distance, then it dies away exponentially. That shape is how DJ Seo describes it in the interview this page is built around. The numbers here are display settings, not measurements.'),
      el('h3', {}, 'What this is not'),
      el('p', { className: 'dim' }, 'It does not read the meaning of your words, and no brain did this. A word picks its electrode by arithmetic on its letters.'),
      el('p', { className: 'dim' }, el('a', { href: S.physics.clip.url, target: '_blank', rel: 'noopener noreferrer' }, S.physics.clip.title), '. An interview, not a primary source.'),
    ];
  },
  device() {
    const can = canConnect();
    return [
      el('div', { className: 'tags' }, el('span', { id: 'sg-devtag', className: 'tag flag MODELED' }, 'Not connected'), el('span', { className: 'tag' }, 'OpenBCI Ganglion, 4 channels')),
      el('p', { className: 'sg-lead' }, 'Connect your own board and watch its four channels. The signal goes from the board to this page and nowhere else.'),
      el('div', { className: 'row sg-row' },
        el('button', { type: 'button', className: 'cta', disabled: !can, onclick: startBoard }, 'Connect board'),
        el('button', { type: 'button', className: 'text', onclick: startDemo }, 'Made-up signal'),
        el('button', { type: 'button', className: 'text', onclick: () => { stopDevice(); status('Stopped.', 'GAP'); } }, 'Stop')),
      el('p', { id: 'sg-status', className: 'sg-status GAP', ariaLive: 'polite' }, can ? 'Switch the board on, then press Connect and pick it from the list.' : 'This browser cannot talk to Bluetooth devices. Chrome or Edge on a computer can.'),
      el('canvas', { id: 'sg-dev', className: 'sg-canvas tall4', role: 'img', ariaLabel: 'Four channels, last five seconds' }),
      el('p', { id: 'sg-rms', className: 'dim num' }),
      el('h3', {}, 'What to keep in mind'),
      el('p', { className: 'dim' }, 'Your signal is drawn as traces, not on the brain, because this page does not know where your electrodes sit. Scalp signals are tiny, and blinks, jaw muscles and mains hum are usually larger than brain activity.'),
      el('p', { className: 'dim' }, 'Use the computer\'s own Bluetooth. The USB dongle in the kit is for the OpenBCI app and is not needed here. This has not been tested on a real board yet. OpenBCI boards are not medical devices, and nothing here is a diagnosis.'),
    ];
  },
  tissue() {
    const h = S.h01, v = h.voxels.stats;
    return [
      el('div', { className: 'tags' }, tag('MEASURED', 'Measured'), el('span', { className: 'tag' }, 'human'), el('span', { className: 'tag' }, 'one patient')),
      el('p', { className: 'sg-lead' }, `Every cell body in one sliver of human cortex: ${h.cells.n.toLocaleString('en-US')} of them, ${h.cells.neurons.toLocaleString('en-US')} neurons. Bright dots are neurons, dim ones are support cells.`),
      el('div', { className: 'row sg-row' }, el('button', { type: 'button', className: 'cta', onclick: placeElectrode }, 'Place an electrode'), el('button', { type: 'button', className: 'text', onclick: () => { resetTissue(); face('h01', 0.2, 0.3); } }, 'Show all')),
      el('p', { id: 'sg-near', className: 'sg-note', ariaLive: 'polite' }),
      el('h3', {}, 'Neurons in a 100 micrometer cube'),
      el('canvas', { id: 'sg-hist', className: 'sg-canvas', role: 'img', ariaLabel: 'How many cubes hold how many neurons' }),
      el('p', { className: 'dim' }, `The interview says a cube this size holds roughly 40 neurons. Counted here, a cube that holds any neuron holds ${Math.round(v.median)} at the middle of the range, ${Math.round(v.p90)} near the top and ${v.max} at most. ${h.voxels.note}`),
      el('h3', {}, 'Connections'),
      el('p', { className: 'dim' }, `The amber dots are ${h.synapses.n.toLocaleString('en-US')} synapses, a small subsample found by a machine. The full list is 159 GB and is not copied here, so this is not a wiring diagram. No whole human brain has been mapped at this level.`),
      el('p', { className: 'dim' }, `${h.sample} ${h.license}. ${h.cells.method}`),
      src([...h.cells.sources, ...h.synapses.sources]),
    ];
  },
};
function togglePlay() { rec.playing = !rec.playing; rec.last = performance.now(); const b = $('sg-toggle'); b.textContent = rec.playing ? '❚❚' : '▶'; b.ariaLabel = rec.playing ? 'Pause the recording' : 'Play the recording'; loop(); }
function setMode(m, andOpen) {
  if (andOpen && !open) { mode = m; return openPanel(); }
  if (mode === 'device' && m !== 'device') stopDevice();
  mode = m; rec.playing = false; sim.events = [];
  for (const b of panel.querySelectorAll('.seg button')) { const on = b.dataset.m === m; b.classList.toggle('on', on); b.ariaPressed = String(on); }
  $('sg-body').replaceChildren(...VIEWS[m]());
  if (m === 'tissue') { showOnly('cells', 'synapses'); quiet('h01'); resetTissue(); face('h01', 0.2, 0.3); drawHistogram(); }
  else if (m === 'device') { showOnly(); quiet('hmni'); face('hmni', -1.25, 0.18); drawDevice(); }
  else { setFlag(L.electrodes, m === 'recorded' ? 'MEASURED' : 'MODELED'); showOnly('electrodes'); quiet('hmni'); face('hmni', -1.25, 0.18); if (m === 'recorded') { drawRecorded(); if (!REDUCED) togglePlay(); } else { L.electrodes.vals.fill(20); setVals(L.electrodes); drawFalloff(); } }
  loop();
}
function openPanel() { X.closeAll(); X.deselect(); $('evidence').hidden = true; open = true; panel.hidden = false; $('btn-signals').setAttribute('aria-expanded', 'true'); document.body.classList.add('signals'); setMode(mode); }
function closePanel() { open = false; stopDevice(); rec.playing = false; showOnly(); quiet(null); panel.hidden = true; $('btn-signals').setAttribute('aria-expanded', 'false'); document.body.classList.remove('signals'); }

async function start() {
  S = await (await fetch('data/signal.json')).json();
  const [env, wave, cells, kind, syn] = await Promise.all(['signal_env.u8', 'signal_wave.i16', 'h01_cells.i16', 'h01_cells.u8', 'h01_syn.i16'].map(bytes));
  rec.env = new Uint8Array(env); rec.waves = new Int16Array(wave); tis.cells = new Int16Array(cells); tis.kind = new Uint8Array(kind);
  const local = (a) => Array.from(a, (v) => v / S.h01.quant);
  L.electrodes = addLayer('signal-electrodes', 'hmni', S.ecog.xyz, 'MEASURED', 9, 'cell'); L.electrodes.base = 1;
  L.cells = addLayer('signal-h01-cells', 'h01', local(tis.cells), 'MEASURED', 1.3, 'cell'); L.cells.base = 0.3;
  L.synapses = addLayer('signal-h01-synapses', 'h01', local(new Int16Array(syn)), 'PREDICTED', 1.0, 'synapse');
  L.synapses.vals.fill(110); setVals(L.synapses);
  dev.buf = [0, 1, 2, 3].map(() => new Float32Array(GANGLION.rate * 5));
  panel = $('signal');
  const modes = [['recorded', 'Recorded'], ['simulated', 'Simulated'], ['device', 'Your board'], ['tissue', 'Tissue']];
  panel.append(
    el('button', { className: 'close', type: 'button', ariaLabel: 'Close Signal Lab', onclick: closePanel }, '×'),
    el('h2', {}, 'Signal Lab'),
    el('div', { className: 'seg sg-seg', role: 'group', ariaLabel: 'Which signal to show' }, ...modes.map(([m, name]) => { const b = el('button', { type: 'button', onclick: () => setMode(m) }, name); b.dataset.m = m; return b; })),
    el('div', { id: 'sg-body' }));
  const btn = $('btn-signals'); btn.hidden = false;
  btn.addEventListener('click', () => (open ? closePanel() : openPanel()));
  addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && open && !ev.defaultPrevented) closePanel(); });
  addEventListener('resize', () => { if (open) { drawWaves(); drawFalloff(); drawHistogram(); drawDevice(); } });
  window.__signal = { S, L, open: openPanel, close: closePanel, setMode, prompt, rec, dev, tis };
  if (new URLSearchParams(location.search).get('signals')) { document.getElementById('intro-skip')?.click(); const m = new URLSearchParams(location.search).get('signals'); if (VIEWS[m]) mode = m; openPanel(); }
}
start().catch((e) => console.warn('Signal Lab did not load:', e.message));
