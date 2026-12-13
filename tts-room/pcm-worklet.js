/* Mic capture worklet. Posts ~85 ms of mono float samples to the page. */
class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._chunks = [];
    this._samples = 0;
    this._target = 4096;
  }

  process(inputs) {
    var input = inputs[0];
    var channel = input && input[0];
    if (channel && channel.length) {
      var copy = channel.slice(0);
      this._chunks.push(copy);
      this._samples += copy.length;
      if (this._samples >= this._target) {
        var out = new Float32Array(this._samples);
        var offset = 0;
        for (var i = 0; i < this._chunks.length; i++) {
          out.set(this._chunks[i], offset);
          offset += this._chunks[i].length;
        }
        this.port.postMessage(out, [out.buffer]);
        this._chunks = [];
        this._samples = 0;
      }
    }
    return true;
  }
}

registerProcessor("pcm-capture", PcmCaptureProcessor);
