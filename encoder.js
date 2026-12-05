// Encoder MP3 in background (lamejs)
importScripts('https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js');
let enc = null;
function toI16(f) {
  const o = new Int16Array(f.length);
  for (let i = 0; i < f.length; i++) {
    let s = f[i];
    s = s < -1 ? -1 : s > 1 ? 1 : s;
    o[i] = s < 0 ? s * 32768 : s * 32767;
  }
  return o;
}
onmessage = (e) => {
  const d = e.data;
  try {
    if (d.cmd === 'init') {
      enc = new lamejs.Mp3Encoder(2, d.rate, d.kbps);
      postMessage({ ready: true });
    } else if (d.cmd === 'data' && enc) {
      const b = enc.encodeBuffer(toI16(d.l), toI16(d.r));
      if (b.length) postMessage({ mp3: new Uint8Array(b) });
    } else if (d.cmd === 'flush' && enc) {
      const b = enc.flush();
      postMessage({ mp3: b.length ? new Uint8Array(b) : null, done: true });
    }
  } catch (err) {
    postMessage({ error: String(err) });
  }
};
