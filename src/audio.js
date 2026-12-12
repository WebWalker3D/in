/* Copyright (c) 2026 Blaine Bouvier. CPAL-1.0. */
// A quiet, synthesized room tone. No recording, network, or autoplay.
export function createAmbience() {
  let context;
  let volume;
  let enabled = false;
  async function start() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) throw new Error('This browser does not support ambient sound.');
    if (!context) {
      context = new Audio();
      volume = context.createGain();
      volume.gain.value = 0;
      volume.connect(context.destination);
      [130.81, 196, 261.63].forEach((frequency, index) => {
        const voice = context.createOscillator();
        const level = context.createGain();
        voice.type = 'sine';
        voice.frequency.value = frequency;
        voice.detune.value = index === 1 ? 4 : -2;
        level.gain.value = [0.45, 0.2, 0.12][index];
        voice.connect(level).connect(volume);
        voice.start();
      });
    }
    await context.resume();
    if (context.state !== 'running') throw new Error('Sound could not start. Try the sound button again.');
    volume.gain.cancelScheduledValues(context.currentTime);
    volume.gain.setTargetAtTime(0.055, context.currentTime, 0.45);
    enabled = true;
  }
  function stop() {
    enabled = false;
    if (!context) return;
    volume.gain.cancelScheduledValues(context.currentTime);
    volume.gain.setTargetAtTime(0, context.currentTime, 0.12);
    setTimeout(() => { if (!enabled) context.suspend().catch(() => {}); }, 650);
  }
  async function visibility(hidden) {
    if (!context || !enabled) return;
    if (hidden) await context.suspend();
    else await context.resume();
  }
  return { start, stop, visibility, get enabled() { return enabled; } };
}
