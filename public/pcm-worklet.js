/* Microphone capture for the voice call. Captures at the device's own sample rate and downsamples to 16 kHz
   (asking the browser for a 16 kHz context gives silence on Safari/iOS). */
class P extends AudioWorkletProcessor {
  constructor() { super(); this.r = sampleRate / 16000; this.p = 0; this.a = 0; this.n = 0; this.b = new Int16Array(1600); this.i = 0; this.l = 0; }
  process(inp) {
    const c = inp[0] && inp[0][0];
    if (!c) return true;
    for (let k = 0; k < c.length; k++) {
      this.a += c[k]; this.n++; this.p += 1;
      if (this.p >= this.r) {
        this.p -= this.r;
        let v = this.a / this.n; this.a = 0; this.n = 0;
        v = v > 1 ? 1 : v < -1 ? -1 : v;
        const m = v < 0 ? -v : v;
        this.l = m > this.l ? m : this.l * 0.999;
        this.b[this.i++] = v < 0 ? v * 32768 : v * 32767;
        if (this.i === this.b.length) { this.port.postMessage({ pcm: this.b.buffer.slice(0), lvl: this.l }); this.i = 0; }
      }
    }
    return true;
  }
}
registerProcessor("pcm-capture", P);
