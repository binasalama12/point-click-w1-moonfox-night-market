// audio.js — tiny synthesized sound effects (WebAudio, no files): a soft blip
// for examining, a two-note chime for a successful trade, and a little fanfare
// when the shrine lights. Audio starts only after a user gesture, so it never
// blocks loading or screenshots.

const AudioFX = (() => {
  let ctx = null;
  function ac() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch (e) {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, start, dur, gain) {
    const c = ac();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    g.gain.setValueAtTime(0, c.currentTime + start);
    g.gain.linearRampToValueAtTime(gain, c.currentTime + start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + start + dur);
    o.connect(g); g.connect(c.destination);
    o.start(c.currentTime + start);
    o.stop(c.currentTime + start + dur + 0.05);
  }
  function blip() { tone(520, 0, 0.12, 0.08); }
  function chime() { tone(660, 0, 0.25, 0.1); tone(880, 0.12, 0.35, 0.1); }
  function fanfare() {
    tone(523, 0, 0.2, 0.1); tone(659, 0.1, 0.2, 0.1);
    tone(784, 0.2, 0.3, 0.1); tone(1047, 0.3, 0.5, 0.12);
  }
  return { blip, chime, fanfare };
})();
