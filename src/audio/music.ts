import type { MusicMood } from "../types";

type Voice = {
  oscillator: OscillatorNode;
  gain: GainNode;
};

let activeVoices: Voice[] = [];
let loopTimer: number | null = null;

const moodConfigs: Record<MusicMood, { notes: number[]; waveform: OscillatorType; tempo: number; volume: number }> = {
  curious:   { notes: [392, 440, 523.25, 587.33], waveform: "sine",     tempo: 320, volume: 0.06 },
  playful:   { notes: [523.25, 587.33, 659.25, 783.99], waveform: "triangle", tempo: 240, volume: 0.05 },
  calm:      { notes: [261.63, 329.63, 392, 523.25], waveform: "sine",     tempo: 500, volume: 0.05 },
  creative:  { notes: [349.23, 440, 523.25, 659.25], waveform: "sine",     tempo: 420, volume: 0.04 },
  adventure: { notes: [392, 440, 523.25, 659.25], waveform: "triangle", tempo: 280, volume: 0.05 },
  cheerful:  { notes: [523.25, 659.25, 783.99, 880], waveform: "triangle", tempo: 220, volume: 0.05 },
  whimsical: { notes: [440, 523.25, 587.33, 783.99], waveform: "square",   tempo: 260, volume: 0.03 },
  cozy:      { notes: [329.63, 392, 440, 523.25], waveform: "sine",     tempo: 380, volume: 0.05 }
};

export function startMood(ctx: AudioContext, mood: MusicMood) {
  fadeOutAll(ctx);
  const config = moodConfigs[mood];
  let noteIndex = 0;

  const playNote = () => {
    const freq = config.notes[noteIndex % config.notes.length];
    noteIndex += 1;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = config.waveform;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(config.volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + config.tempo / 1000 * 0.9);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + config.tempo / 1000);
    activeVoices.push({ oscillator: osc, gain });
  };

  const pad = ctx.createOscillator();
  const padGain = ctx.createGain();
  pad.type = "sine";
  pad.frequency.value = config.notes[0] / 2;
  padGain.gain.value = config.volume * 0.5;
  pad.connect(padGain).connect(ctx.destination);
  pad.start();
  activeVoices.push({ oscillator: pad, gain: padGain });

  playNote();
  loopTimer = window.setInterval(playNote, config.tempo);
}

function fadeOutAll(ctx: AudioContext) {
  if (loopTimer !== null) {
    window.clearInterval(loopTimer);
    loopTimer = null;
  }
  const now = ctx.currentTime;
  for (const voice of activeVoices) {
    try {
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setValueAtTime(voice.gain.gain.value, now);
      voice.gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      voice.oscillator.stop(now + 0.5);
    } catch {
      // Already stopped
    }
  }
  activeVoices = [];
}

export function stopAll(ctx: AudioContext) {
  fadeOutAll(ctx);
}
