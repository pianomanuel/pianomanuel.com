"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const live = require("./live-chat.js");

function pcm16(bytes) {
  return Buffer.from(bytes).toString("base64");
}

function fakeSocketPair() {
  var sock = null;
  function WS(url) {
    sock = this;
    this.url = url;
    this.readyState = 0;
    this.sent = [];
    this.send = function (raw) { this.sent.push(JSON.parse(raw)); };
    this.close = function (code) {
      this.readyState = 3;
      if (this.onclose) this.onclose({ code: code == null ? 1000 : code });
    };
    var self = this;
    queueMicrotask(function () {
      if (self.readyState === 3) return;
      self.readyState = 1;
      if (self.onopen) self.onopen();
    });
  }
  return {
    WS: WS,
    socket: function () { return sock; }
  };
}

test("setup message matches the current Live API wire format", function () {
  var msg = live.buildSetupMessage();
  assert.equal(msg.setup.model, "models/gemini-4-live");
  assert.deepEqual(msg.setup.generationConfig.responseModalities, ["AUDIO"]);
  assert.equal(msg.setup.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName, "Sulafat");
  assert.equal(msg.setup.generationConfig.speechConfig.languageCode, "en-US");
  assert.equal(msg.setup.realtimeInputConfig.activityHandling, "START_OF_ACTIVITY_INTERRUPTS");
  assert.equal(msg.setup.realtimeInputConfig.automaticActivityDetection.disabled, false);
  assert.deepEqual(msg.setup.inputAudioTranscription, {});
  assert.deepEqual(msg.setup.outputAudioTranscription, {});
  assert.match(msg.setup.systemInstruction.parts[0].text, /Eve/);
  assert.equal(JSON.stringify(msg).includes("AIza"), false);
});

test("pcm16 downsample is little-endian 16 kHz mono", function () {
  var full = live.downsampleToPcm16(new Float32Array([1, -1, 0]), 16000, 16000);
  assert.equal(full.length, 6);
  assert.equal(full[0], 0xff);
  assert.equal(full[1], 0x7f);
  assert.equal(full[2], 0x00);
  assert.equal(full[3], 0x80);
  assert.equal(full[4], 0x00);
  assert.equal(full[5], 0x00);
  var down = live.downsampleToPcm16(new Float32Array(480).fill(0.5), 48000, 16000);
  assert.equal(down.length, 320);
  var back = live.pcm16ToFloat32(down);
  assert.ok(Math.abs(back[0] - 0.5) < 0.02);
});

test("playback schedules 24 kHz audio and barge-in clears it", function () {
  function FakeCtx() {
    this.currentTime = 1;
    this.destination = {};
  }
  FakeCtx.prototype.createBuffer = function (_ch, len, rate) {
    var data = new Float32Array(len);
    return {
      duration: len / rate,
      rate: rate,
      getChannelData: function () { return data; }
    };
  };
  FakeCtx.prototype.createBufferSource = function () {
    var ctx = this;
    return {
      buffer: null,
      started: null,
      stopped: false,
      connect: function () {},
      start: function (t) { this.started = t; ctx.currentTime = t; },
      stop: function () { this.stopped = true; }
    };
  };
  var ctx = new FakeCtx();
  var playback = live.createPlayback(ctx, 24000);
  var tone = live.downsampleToPcm16(new Float32Array(240), 24000, 24000);
  var first = playback.play(tone);
  var second = playback.play(tone);
  assert.equal(first.buffer.rate, 24000);
  assert.ok(second.started >= first.started);
  assert.equal(playback.pending(), 2);
  playback.interrupt();
  assert.equal(first.stopped, true);
  assert.equal(second.stopped, true);
  assert.equal(playback.pending(), 0);
  ctx.currentTime = 5;
  var third = playback.play(tone);
  assert.ok(third.started >= 5);
  assert.equal(playback.play(new Uint8Array(0)), null);
});

test("session speaks setup, then audio, video, and text, and stops cleanly", async function () {
  var pair = fakeSocketPair();
  var played = [];
  var interrupted = 0;
  var lines = [];
  var statuses = [];
  var playback = {
    play: function (bytes) { played.push(bytes); },
    interrupt: function () { interrupted += 1; }
  };
  var session = live.createSession({
    apiKey: "test-key-not-real",
    WebSocket: pair.WS,
    playback: playback,
    onStatus: function (text) { statuses.push(text); },
    onTranscript: function (ev) { lines.push(ev); },
    onInterrupted: function () { interrupted += 10; }
  });
  session.start();
  var early = live.downsampleToPcm16(new Float32Array([0.25, -0.25]), 16000, 16000);
  session.sendAudio(early);
  session.sendVideo(new Uint8Array([0xff, 0xd8, 0xff]));
  await new Promise(function (resolve) { setTimeout(resolve, 0); });
  var sock = pair.socket();
  assert.match(sock.url, /^wss:\/\/generativelanguage\.googleapis\.com\/ws\/google\.ai\.generativelanguage\.v1beta\.GenerativeService\.BidiGenerateContent\?key=test-key-not-real$/);
  assert.equal(sock.sent.length, 1);
  assert.equal(sock.sent[0].setup.model, "models/gemini-4-live");
  assert.equal(session.isReady(), false);

  sock.onmessage({ data: JSON.stringify({ setupComplete: { sessionId: "s" } }) });
  assert.equal(session.isReady(), true);
  assert.equal(sock.sent.length, 2);
  assert.equal(sock.sent[1].realtimeInput.audio.mimeType, "audio/pcm;rate=16000");
  assert.equal(sock.sent.filter(function (m) { return m.realtimeInput && m.realtimeInput.video; }).length, 0);

  session.setCamera(true);
  session.sendVideo(new Uint8Array([0xff, 0xd8, 0xff, 0xd9]));
  var video = sock.sent[sock.sent.length - 1];
  assert.equal(video.realtimeInput.video.mimeType, "image/jpeg");
  assert.equal(Object.keys(video.realtimeInput).length, 1);

  assert.equal(session.sendText("  Hello Eve  "), true);
  assert.equal(sock.sent[sock.sent.length - 1].realtimeInput.text, "Hello Eve");

  var tone = pcm16(live.downsampleToPcm16(new Float32Array(24).fill(0.2), 24000, 24000));
  sock.onmessage({
    data: JSON.stringify({
      serverContent: {
        inputTranscription: { text: "Hello" },
        outputTranscription: { text: "Hi" },
        modelTurn: { parts: [{ inlineData: { mimeType: "audio/pcm;rate=24000", data: tone } }] }
      }
    })
  });
  assert.equal(lines[0].who, "you");
  assert.equal(lines[0].text, "Hello");
  assert.equal(lines[0].final, false);
  assert.equal(lines[1].who, "eve");
  assert.equal(lines[1].final, false);
  assert.equal(played.length, 1);

  sock.onmessage({
    data: JSON.stringify({
      serverContent: {
        interrupted: true,
        modelTurn: { parts: [{ inlineData: { mimeType: "audio/pcm;rate=24000", data: tone } }] }
      }
    })
  });
  assert.equal(played.length, 1);
  assert.ok(interrupted >= 11);
  assert.ok(statuses.indexOf("Listening") !== -1);

  session.stop();
  var end = sock.sent[sock.sent.length - 1];
  assert.equal(end.realtimeInput.audioStreamEnd, true);
  assert.equal(sock.readyState, 3);
  assert.equal(statuses.some(function (s) { return s.indexOf("test-key-not-real") !== -1; }), false);
});

test("an error status never echoes the api key", async function () {
  var pair = fakeSocketPair();
  var statuses = [];
  var session = live.createSession({
    apiKey: "secret-key-value",
    WebSocket: pair.WS,
    playback: { play: function () {}, interrupt: function () {} },
    onStatus: function (text) { statuses.push(text); }
  });
  session.start();
  await new Promise(function (resolve) { setTimeout(resolve, 0); });
  pair.socket().onmessage({
    data: JSON.stringify({ error: { message: "Bad key secret-key-value" } })
  });
  pair.socket().readyState = 3;
  pair.socket().onclose({ code: 1008 });
  assert.match(statuses.join("\n"), /Bad key/);
  assert.equal(statuses.join("\n").includes("secret-key-value"), false);
});

test("api key seal round trip stays ciphertext", async function () {
  var key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  var packed = await live.sealString(key, "AIza-test-key");
  assert.equal(packed.v, 1);
  assert.equal(JSON.stringify(packed).includes("AIza-test-key"), false);
  assert.equal(await live.openString(key, packed), "AIza-test-key");
  var other = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  await assert.rejects(function () { return live.openString(other, packed); });
});

test("the room page hides live chat until unlock and does not touch the sealed entry", function () {
  var html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  assert.match(html, /<section id="live" hidden/);
  assert.match(html, /src="live-chat\.js"/);
  assert.equal(html.includes("AIza"), false);
  var success = html.indexOf("showLive(opened.key, file)");
  var fail = html.indexOf('textContent = "Wrong passcode"');
  assert.ok(success > 0 && fail > success);
  var entryPath = path.join(__dirname, "entries", "2026-12-13-sh.enc.json");
  var entry = JSON.parse(fs.readFileSync(entryPath, "utf8"));
  assert.equal(typeof entry.ct, "string");
  assert.ok(entry.ct.length > 40);
  assert.equal(Object.hasOwn(entry, "pass"), false);
  assert.equal(html.includes(entry.ct.slice(0, 24)), false);
});
