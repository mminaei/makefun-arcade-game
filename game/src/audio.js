// Synthesized WebAudio effects: no audio files, every sound made in code.
export function createAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, endFreq, ms, type, gainValue) {
    const ac = ensure(); if (!ac) return;
    const osc = ac.createOscillator(); const gain = ac.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), ac.currentTime + ms / 1000);
    gain.gain.setValueAtTime(gainValue, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + ms / 1000);
    osc.connect(gain); gain.connect(ac.destination);
    osc.start(); osc.stop(ac.currentTime + ms / 1000);
  }
  return {
    unlock() { ensure(); },
    shoot() { tone(880, 320, 90, 'square', 0.05); },
    kill() { tone(240, 60, 160, 'sawtooth', 0.09); },
    pearl(near) { tone(near ? 1320 : 990, near ? 1760 : 1320, 120, 'sine', 0.08); },
    hurt() { tone(160, 40, 300, 'sawtooth', 0.14); },
    coreHit() { tone(110, 35, 380, 'triangle', 0.16); },
    dash() { tone(300, 900, 130, 'sine', 0.06); },
    wave() { tone(520, 780, 220, 'triangle', 0.08); },
  };
}
