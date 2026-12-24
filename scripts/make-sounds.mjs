// Generates the game's sound effects, so every sound is original. Run: npm run sounds
import { Buffer } from 'node:buffer';
import { writeFileSync } from 'node:fs';

const RATE = 22050;
const render = (seconds, sample) =>
  Float64Array.from({ length: Math.round(seconds * RATE) }, (_, i) => sample(i / RATE));

// Repeatable noise, so regenerating gives identical files.
let seed = 7;
const noise = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// A soft wooden pluck, somewhere between a marimba and a ukulele.
const pluck = (t, start, hz, decay = 7) => {
  const s = t - start;
  if (s < 0) return 0;
  const body = Math.sin(2 * Math.PI * hz * s) + 0.35 * Math.sin(4 * Math.PI * hz * s);
  return Math.min(1, s * 300) * Math.exp(-decay * s) * body;
};
const melody = (notes, gap) => (t) =>
  notes.reduce((sum, hz, i) => sum + pluck(t, i * gap, hz, 6), 0) * 0.35;

let smooth = 0;
const scrape = (t, length) => {
  smooth += 0.25 * (noise() - smooth);
  return smooth * Math.sin(Math.PI * Math.min(1, t / length)) ** 0.7;
};

const sounds = {
  tap: render(0.09, (t) => pluck(t, 0, 620, 60) * 0.5 + pluck(t, 0, 1240, 90) * 0.2),
  blocked: render(0.28, (t) => (pluck(t, 0, 196, 22) + pluck(t, 0.11, 156, 20)) * 0.55),
  pass: render(0.9, (t) => scrape(t, 0.85) * 0.75),
  card: render(0.5, (t) => scrape(t, 0.1) * 0.5 + melody([659.25, 987.77], 0.08)(t) * 0.8),
  miss: render(0.4, (t) => scrape(t, 0.22) * 1.1 + pluck(t, 0.12, 110 - 60 * t, 14) * 0.5),
  hit: render(0.55, (t) => scrape(t, 0.12) * 0.7 + melody([523.25, 783.99], 0.09)(t)),
  found: render(1.0, melody([523.25, 659.25, 783.99, 1046.5], 0.1)),
  win: render(1.9, melody([392, 523.25, 659.25, 783.99, 659.25, 783.99, 1046.5], 0.16)),
  aim: render(0.08, (t) => pluck(t, 0, 880, 70) * 0.45),
  lift: render(0.16, (t) => pluck(t, 0, 440, 30) * 0.4 + pluck(t, 0.05, 660, 30) * 0.4),
  plant: render(0.3, (t) => scrape(t, 0.14) * 0.8 + pluck(t, 0.02, 165, 18) * 0.6),
  turn: render(0.2, (t) => pluck(t, 0, 523.25, 34) * 0.4 + pluck(t, 0.06, 392, 34) * 0.4),
  sweep: render(0.4, (t) => scrape(t, 0.38) * 0.9),
  on: render(0.22, (t) => pluck(t, 0, 523.25, 28) * 0.4 + pluck(t, 0.07, 783.99, 26) * 0.4),
  off: render(0.22, (t) => pluck(t, 0, 659.25, 28) * 0.4 + pluck(t, 0.07, 440, 26) * 0.4),
  start: render(0.8, melody([392, 523.25, 783.99], 0.09)),
};

for (const [name, samples] of Object.entries(sounds)) {
  const data = Buffer.alloc(44 + samples.length * 2);
  data.write('RIFF', 0);
  data.writeUInt32LE(36 + samples.length * 2, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(RATE, 24);
  data.writeUInt32LE(RATE * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((value, i) => {
    const fade = Math.min(1, (samples.length - i) / 400);
    data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, value * fade)) * 32000), 44 + i * 2);
  });
  writeFileSync(new URL(`../assets/sounds/${name}.wav`, import.meta.url), data);
}
