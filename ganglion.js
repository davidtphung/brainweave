// OpenBCI Ganglion over Web Bluetooth. No library, no server: the bytes go from the board to this page and stop here.
// Packet format follows BrainFlow's open driver (src/board_controller/openbci/ganglion_native.cpp, MIT license).
// Not tested on a real board yet. OpenBCI says its products are not medical devices; neither is this page.

export const GANGLION = {
  service: 0xfe84,
  notify: '2d30c082-f39f-4ce6-923f-3484ea480596',
  write: '2d30c083-f39f-4ce6-923f-3484ea480596',
  deviceInfo: 0x180a, softwareRevision: 0x2a28,
  rate: 200, channels: 4,
  microvoltsPerCount: 1.2e6 / (8388607.0 * 1.5 * 51.0),
};

// N bits, most significant first, starting at bit `at`. The "- 2" on negative values is the board's own quirk.
function bitsToInt(bytes, at, n) {
  let v = 0;
  for (let i = 0; i < n; i++) v = v * 2 + ((bytes[(at + i) >> 3] >> (7 - ((at + i) & 7))) & 1);
  if (v < 2 ** (n - 1)) return v;
  return -(2 ** n - 1 - v) - 2;
}
const int24 = (b, i) => { const v = (b[i] << 16) | (b[i + 1] << 8) | b[i + 2]; return v & 0x800000 ? v - 0x1000000 : v; };

// Returns push(bytes) -> list of samples, each four numbers in microvolts. Firmware 3 sends values, firmware 2 sends differences.
export function createDecoder(firmware) {
  const last = new Float64Array(8), k = GANGLION.microvoltsPerCount;
  const pair = () => [[last[0] * k, last[1] * k, last[2] * k, last[3] * k], [last[4] * k, last[5] * k, last[6] * k, last[7] * k]];
  return function push(bytes) {
    if (bytes.length !== 20 || bytes[0] > 200) return [];          // 201 to 205 carry impedance text, not signal
    const id = bytes[0];
    if (firmware === 3) {
      const n = id < 100 ? 18 : 19, shift = id < 100 ? 64 : 32;
      for (let c = 0; c < 8; c++) last[c] = bitsToInt(bytes, 8 + c * n, n) * shift;
      return pair();
    }
    if (id === 0) {
      for (let c = 0; c < 4; c++) { last[c] = last[c + 4]; }
      for (let c = 0; c < 4; c++) last[c + 4] = int24(bytes, 1 + c * 3);
      return [[last[4] * k, last[5] * k, last[6] * k, last[7] * k]];
    }
    const n = id <= 100 ? 18 : 19, d = new Float64Array(8);
    for (let c = 0; c < 8; c++) d[c] = bitsToInt(bytes, 8 + c * n, n);
    for (let c = 0; c < 4; c++) last[c] = last[c + 4] - d[c];
    for (let c = 4; c < 8; c++) last[c] = last[c - 4] - d[c];
    return pair();
  };
}

// The inverse for firmware 3, 18 bit packets. Used by the made-up test signal and by the tests, never sent to a board.
export function encodeV3(id, samplesA, samplesB) {
  const out = new Uint8Array(20); out[0] = id % 100;
  [...samplesA, ...samplesB].forEach((uv, c) => {
    let v = Math.round(uv / GANGLION.microvoltsPerCount / 64);
    v = Math.max(-(2 ** 17) + 2, Math.min(2 ** 17 - 1, v));
    const raw = v >= 0 ? v : 2 ** 18 - 1 - (-v - 2);
    for (let i = 0; i < 18; i++) if ((raw >> (17 - i)) & 1) { const at = 8 + c * 18 + i; out[at >> 3] |= 1 << (7 - (at & 7)); }
  });
  return out;
}

export const canConnect = () => typeof navigator !== 'undefined' && !!navigator.bluetooth;

// Opens the browser's own device chooser. Must be called from a click. onSamples gets lists of [ch1..ch4] in microvolts.
export async function connect(onSamples, onState) {
  const device = await navigator.bluetooth.requestDevice({
    filters: [{ namePrefix: 'Ganglion' }, { namePrefix: 'Simblee' }],
    optionalServices: [GANGLION.service, GANGLION.deviceInfo],
  });
  onState('Connecting to ' + (device.name || 'the board'));
  const server = await device.gatt.connect();
  let firmware = 2;
  try {
    const info = await server.getPrimaryService(GANGLION.deviceInfo);
    const rev = await (await info.getCharacteristic(GANGLION.softwareRevision)).readValue();
    firmware = String.fromCharCode(rev.getUint8(0)) === '3' ? 3 : 2;
  } catch (e) { /* older boards do not answer; firmware 2 is the driver's own fallback */ }
  const service = await server.getPrimaryService(GANGLION.service);
  const rx = await service.getCharacteristic(GANGLION.notify), tx = await service.getCharacteristic(GANGLION.write);
  const decode = createDecoder(firmware);
  const onData = (e) => { const s = decode(new Uint8Array(e.target.value.buffer, e.target.value.byteOffset, e.target.value.byteLength)); if (s.length) onSamples(s); };
  rx.addEventListener('characteristicvaluechanged', onData);
  await rx.startNotifications();
  const send = (ch) => (tx.writeValueWithoutResponse ? tx.writeValueWithoutResponse(new TextEncoder().encode(ch)) : tx.writeValue(new TextEncoder().encode(ch)));
  await send('b');                                                  // start streaming
  onState(`${device.name || 'Ganglion'} connected, firmware ${firmware}`);
  const gone = () => onState('Disconnected');
  device.addEventListener('gattserverdisconnected', gone);
  return {
    name: device.name, firmware,
    async stop() {
      device.removeEventListener('gattserverdisconnected', gone);
      rx.removeEventListener('characteristicvaluechanged', onData);
      try { await send('s'); } catch (e) { /* already gone */ }
      if (device.gatt.connected) device.gatt.disconnect();
    },
  };
}
