/* Soft tones. Starts on the first tap. Mute is remembered on this device. */
(function () {
  "use strict";
  var KEY = "wolfpack-silk-muted";
  var muted = false;
  try { muted = localStorage.getItem(KEY) === "1"; } catch (e) {}
  var ctx = null;
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function ac() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctx) ctx = new AC();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  function tone(c, freq, when, dur, type, gain) {
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, when);
    g.gain.setValueAtTime(gain, when);
    g.gain.exponentialRampToValueAtTime(0.0008, when + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(when);
    o.stop(when + dur + 0.02);
  }
  function play(name, streak) {
    if (muted) return;
    var c = ac();
    if (!c) return;
    var t = c.currentTime + 0.01;
    var g = reduced ? 0.04 : 0.06;
    if (name === "tap") tone(c, 520, t, 0.07, "sine", g);
    else if (name === "buy") { tone(c, 440, t, 0.1, "triangle", g); tone(c, 660, t + 0.08, 0.12, "sine", g); }
    else if (name === "sell") {
      var lift = Math.min(streak || 1, 6) * 30;
      tone(c, 620 + lift, t, 0.1, "triangle", g);
      tone(c, 880 + lift, t + 0.09, 0.14, "sine", g * 0.9);
    }
    else if (name === "whoops") { tone(c, 340, t, 0.14, "sine", g); tone(c, 220, t + 0.1, 0.16, "triangle", g); }
    else if (name === "travel") { tone(c, 196, t, 0.28, "sine", g * 0.7); tone(c, 294, t + 0.12, 0.22, "triangle", g * 0.5); }
    else if (name === "win") {
      [523, 659, 784, 1046].forEach(function (f, i) { tone(c, f, t + i * 0.09, 0.2, "triangle", g); });
    }
    else if (name === "event") { tone(c, 494, t, 0.12, "sine", g); tone(c, 740, t + 0.1, 0.14, "sine", g * 0.7); }
  }
  function toggle() {
    muted = !muted;
    try { localStorage.setItem(KEY, muted ? "1" : "0"); } catch (e) {}
    if (!muted) play("tap");
    return muted;
  }
  window.WolfpackAudio = {
    play: play,
    toggle: toggle,
    isMuted: function () { return muted; }
  };
})();
