/* Gemini Live browser client for the free tier.
   Model: gemini-4-live. Voice: Sulafat (warm).
   Endpoint docs: https://ai.google.dev/gemini-api/docs/live-api/get-started-websocket
   This file never contains an API key. */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.TtsLive = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var MODEL_ID = "gemini-4-live";
  var MODEL = "models/" + MODEL_ID;
  var VOICE_NAME = "Sulafat";
  var ENDPOINT = "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent";
  var INPUT_RATE = 16000;
  var OUTPUT_RATE = 24000;
  var SYSTEM_INSTRUCTION = "You are Eve, a warm and composed woman in a private one-to-one voice conversation. Speak in a calm adult tone and keep turns short enough to say aloud. When camera frames arrive, you may briefly mention what you see. Stay within safety policies. If a request is not allowed, decline in one sentence and offer a different direction.";

  function bytesToBase64(bytes) {
    var chunk = 0x8000;
    var parts = [];
    for (var i = 0; i < bytes.length; i += chunk) {
      var sub = bytes.subarray(i, Math.min(bytes.length, i + chunk));
      var s = "";
      for (var j = 0; j < sub.length; j++) s += String.fromCharCode(sub[j]);
      parts.push(s);
    }
    return btoa(parts.join(""));
  }

  function base64ToBytes(b64) {
    var s = String(b64 || "").replace(/-/g, "+").replace(/_/g, "/");
    var pad = s.length % 4;
    if (pad) s += "====".slice(pad);
    var bin = atob(s);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function floatSampleToInt16(sample) {
    var clamped = Math.max(-1, Math.min(1, sample));
    return clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff);
  }

  function downsampleToPcm16(input, inRate, outRate) {
    if (!input || !input.length || !inRate || !outRate) return new Uint8Array(0);
    var outRateN = outRate;
    var ratio = inRate / outRateN;
    var outLen = inRate === outRateN ? input.length : Math.floor(input.length / ratio);
    var pcm = new Int16Array(outLen);
    if (inRate === outRateN) {
      for (var i = 0; i < outLen; i++) pcm[i] = floatSampleToInt16(input[i]);
    } else {
      for (var n = 0; n < outLen; n++) {
        var start = Math.floor(n * ratio);
        var end = Math.min(input.length, Math.floor((n + 1) * ratio));
        if (end <= start) end = Math.min(input.length, start + 1);
        var sum = 0;
        var count = 0;
        for (var j = start; j < end; j++) {
          sum += input[j];
          count++;
        }
        pcm[n] = floatSampleToInt16(count ? sum / count : 0);
      }
    }
    return new Uint8Array(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  }

  function pcm16ToFloat32(bytes) {
    if (!bytes || !bytes.byteLength) return new Float32Array(0);
    var view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    var n = Math.floor(view.byteLength / 2);
    var out = new Float32Array(n);
    for (var i = 0; i < n; i++) {
      var v = view.getInt16(i * 2, true);
      out[i] = v < 0 ? v / 0x8000 : v / 0x7fff;
    }
    return out;
  }

  function buildSetupMessage() {
    return {
      setup: {
        model: MODEL,
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE_NAME } },
            languageCode: "en-US"
          },
          mediaResolution: "MEDIA_RESOLUTION_LOW"
        },
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        realtimeInputConfig: {
          automaticActivityDetection: { disabled: false },
          activityHandling: "START_OF_ACTIVITY_INTERRUPTS",
          turnCoverage: "TURN_INCLUDES_ALL_INPUT"
        },
        inputAudioTranscription: {},
        outputAudioTranscription: {}
      }
    };
  }

  async function sealString(key, text) {
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = new Uint8Array(await crypto.subtle.encrypt(
      { name: "AES-GCM", iv: iv },
      key,
      new TextEncoder().encode(String(text))
    ));
    return { v: 1, iv: bytesToBase64(iv), ct: bytesToBase64(ct) };
  }

  async function openString(key, packed) {
    var pt = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: base64ToBytes(packed.iv) },
      key,
      base64ToBytes(packed.ct)
    );
    return new TextDecoder().decode(pt);
  }

  function redact(text, secret) {
    var s = String(text == null ? "" : text);
    if (secret) s = s.split(String(secret)).join("…");
    return s;
  }

  function createPlayback(ctx, sampleRate) {
    var rate = sampleRate || OUTPUT_RATE;
    var sources = [];
    var next = 0;

    function drop(src) {
      var i = sources.indexOf(src);
      if (i >= 0) sources.splice(i, 1);
    }

    return {
      play: function (bytes) {
        var floats = pcm16ToFloat32(bytes);
        if (!floats.length || !ctx) return null;
        var buffer = ctx.createBuffer(1, floats.length, rate);
        buffer.getChannelData(0).set(floats);
        var src = ctx.createBufferSource();
        src.buffer = buffer;
        src.connect(ctx.destination);
        var now = ctx.currentTime || 0;
        if (next < now + 0.02) next = now + 0.02;
        src.start(next);
        next += buffer.duration;
        sources.push(src);
        src.onended = function () { drop(src); };
        return src;
      },
      interrupt: function () {
        for (var i = 0; i < sources.length; i++) {
          try { sources[i].stop(); } catch (e) { /* already stopped */ }
        }
        sources = [];
        next = 0;
      },
      pending: function () { return sources.length; }
    };
  }

  function partInline(part) {
    if (!part) return null;
    return part.inlineData || part.inline_data || null;
  }

  function createSession(options) {
    var opts = options || {};
    var apiKey = String(opts.apiKey || "").trim();
    var WS = opts.WebSocket || (typeof WebSocket !== "undefined" ? WebSocket : null);
    var playback = opts.playback || null;
    var onStatus = opts.onStatus || function () {};
    var onTranscript = opts.onTranscript || function () {};
    var onInterrupted = opts.onInterrupted || function () {};
    var onReady = opts.onReady || function () {};
    var onTurnComplete = opts.onTurnComplete || function () {};
    var onClose = opts.onClose || function () {};
    var ws = null;
    var ready = false;
    var stopped = false;
    var queue = [];
    var cameraOn = false;
    var opened = false;
    var failReason = "";

    function say(text) {
      onStatus(redact(text, apiKey));
    }

    function sendJson(obj, force) {
      if (!ws || ws.readyState !== 1) return false;
      if (!ready && !force) return false;
      ws.send(JSON.stringify(obj));
      return true;
    }

    function flushQueue() {
      var pending = queue;
      queue = [];
      for (var i = 0; i < pending.length; i++) sendJson(pending[i], false);
    }

    function handleServer(msg) {
      if (!msg || typeof msg !== "object") return;
      if (msg.error) {
        failReason = String(msg.error.message || msg.error.status || "Gemini returned an error.");
        say(failReason);
        return;
      }
      if (msg.goAway) {
        say("Session time limit reached. Stop and start again to continue.");
        return;
      }
      if (msg.setupComplete) {
        ready = true;
        flushQueue();
        say("Live");
        onReady();
        return;
      }
      var sc = msg.serverContent;
      if (!sc) return;
      if (sc.interrupted) {
        if (playback) playback.interrupt();
        onInterrupted();
        say("Listening");
      }
      if (sc.inputTranscription && sc.inputTranscription.text) {
        onTranscript({
          who: "you",
          text: sc.inputTranscription.text,
          final: !!sc.inputTranscription.finished
        });
      }
      if (sc.outputTranscription && sc.outputTranscription.text) {
        onTranscript({
          who: "eve",
          text: sc.outputTranscription.text,
          final: !!sc.outputTranscription.finished
        });
      }
      var parts = sc.modelTurn && sc.modelTurn.parts;
      if (parts && parts.length && !sc.interrupted) {
        for (var i = 0; i < parts.length; i++) {
          var inline = partInline(parts[i]);
          if (!inline || !inline.data) continue;
          var mime = String(inline.mimeType || inline.mime_type || "");
          if (mime.indexOf("audio") === -1 && mime) continue;
          if (playback) playback.play(base64ToBytes(inline.data));
          say("Eve is speaking");
        }
      }
      if (sc.turnComplete) {
        onTurnComplete();
        var reason = String(sc.turnCompleteReason || "");
        if (/REJECT|SAFETY|PROHIBITED/i.test(reason)) say("Eve skipped that. Try a different question.");
        else if (!sc.interrupted) say("Listening");
      }
    }

    function handleRaw(raw) {
      if (stopped) return;
      var msg;
      try { msg = JSON.parse(raw); } catch (e) { return; }
      handleServer(msg);
    }

    function onOpen() {
      if (opened || stopped) return;
      opened = true;
      sendJson(buildSetupMessage(), true);
      say("Contacting Gemini…");
    }

    return {
      start: function () {
        if (!WS) throw new Error("WebSocket is not available.");
        if (!apiKey) throw new Error("Missing API key.");
        stopped = false;
        ready = false;
        opened = false;
        failReason = "";
        queue = [];
        var url = ENDPOINT + "?key=" + encodeURIComponent(apiKey);
        ws = new WS(url);
        ws.onopen = onOpen;
        ws.onmessage = function (ev) {
          if (typeof ev.data === "string") handleRaw(ev.data);
          else if (ev.data && typeof ev.data.text === "function") ev.data.text().then(handleRaw).catch(function () {});
        };
        ws.onerror = function () {
          if (!stopped) say("Connection failed.");
        };
        ws.onclose = function (ev) {
          var wasReady = ready;
          ready = false;
          queue = [];
          if (stopped) return;
          var code = ev && ev.code;
          if (failReason) say(failReason);
          else if (!wasReady && !opened) say("Could not connect. Check the key and try again.");
          else if (!wasReady) say("Gemini refused the session. Check the key and try again.");
          else if (code === 1008) say("The server closed the session.");
          else say("Connection closed.");
          onClose(code);
        };
        if (ws.readyState === 1) onOpen();
      },
      sendAudio: function (pcmBytes) {
        if (stopped || !pcmBytes || !pcmBytes.length) return;
        var msg = {
          realtimeInput: {
            audio: { mimeType: "audio/pcm;rate=16000", data: bytesToBase64(pcmBytes) }
          }
        };
        if (!ready) {
          queue.push(msg);
          if (queue.length > 32) queue.shift();
          return;
        }
        sendJson(msg, false);
      },
      sendVideo: function (jpegBytes) {
        if (!ready || !cameraOn || stopped || !jpegBytes || !jpegBytes.byteLength) return;
        sendJson({
          realtimeInput: {
            video: { mimeType: "image/jpeg", data: bytesToBase64(jpegBytes) }
          }
        }, false);
      },
      sendText: function (text) {
        var t = String(text || "").trim();
        if (!ready || stopped || !t) return false;
        return sendJson({ realtimeInput: { text: t } }, false);
      },
      setCamera: function (on) { cameraOn = !!on; },
      stop: function () {
        if (stopped) return;
        var wasReady = ready;
        stopped = true;
        ready = false;
        queue = [];
        if (ws && ws.readyState === 1) {
          if (wasReady) {
            try { ws.send(JSON.stringify({ realtimeInput: { audioStreamEnd: true } })); } catch (e) { /* closing */ }
          }
          try { ws.close(1000); } catch (e2) { /* already closing */ }
        } else if (ws && ws.readyState === 0) {
          try { ws.close(1000); } catch (e3) { /* not open */ }
        }
        if (playback) playback.interrupt();
      },
      isReady: function () { return ready; }
    };
  }

  return {
    MODEL_ID: MODEL_ID,
    MODEL: MODEL,
    VOICE_NAME: VOICE_NAME,
    ENDPOINT: ENDPOINT,
    INPUT_RATE: INPUT_RATE,
    OUTPUT_RATE: OUTPUT_RATE,
    SYSTEM_INSTRUCTION: SYSTEM_INSTRUCTION,
    bytesToBase64: bytesToBase64,
    base64ToBytes: base64ToBytes,
    downsampleToPcm16: downsampleToPcm16,
    pcm16ToFloat32: pcm16ToFloat32,
    buildSetupMessage: buildSetupMessage,
    redact: redact,
    sealString: sealString,
    openString: openString,
    createPlayback: createPlayback,
    createSession: createSession
  };
});
