"""Writes Aloha Dig's original background music.

Setup: pip install numpy lameenc
Run:   python scripts/make-music.py
"""
from pathlib import Path

import lameenc
import numpy as np

RATE = 32000
OUT = Path(__file__).resolve().parent.parent / "assets" / "music"
rng = np.random.default_rng(22)

# Ukulele notes for each chord, low string first (MIDI numbers).
CHORDS = {
    "C": (67, 60, 64, 72), "C7": (67, 60, 64, 70), "F": (69, 60, 65, 69), "Fm": (68, 60, 65, 72),
    "A7": (67, 61, 64, 69), "D7": (69, 62, 66, 72), "G7": (67, 62, 65, 71), "Dm": (69, 62, 65, 69),
    "Gm": (67, 62, 67, 70), "Bb": (70, 62, 65, 70), "Bbm": (70, 61, 65, 70),
}
ROOTS = {"C": 48, "C7": 48, "F": 41, "Fm": 41, "A7": 45, "D7": 50, "G7": 43, "Dm": 50, "Gm": 43, "Bb": 46, "Bbm": 46}


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def string(midi, seconds, bright):
    """Plucked string: a burst of noise circling a short, damped delay line."""
    n = int(RATE * seconds)
    period = RATE / hz(midi)
    size = int(period)
    line = rng.uniform(-1, 1, size)
    for _ in range(bright):
        line = (line + np.roll(line, 1)) / 2
    laps = [line]
    for _ in range(n // size + 1):
        line = 0.996 * (0.5 * line + 0.5 * np.roll(line, 1))
        laps.append(line)
    raw = np.concatenate(laps)
    # Reading at a fractional speed corrects the rounded string length, so it is in tune.
    tone = np.interp(np.arange(n) * (size + 0.5) / period, np.arange(len(raw)), raw)
    return tone * np.exp(-2.2 * np.arange(n) / RATE)


def steel(notes, beat, total):
    """Steel guitar lead: one voice that slides between notes with a slow vibrato."""
    pitch = np.full(total, float(notes[0][1]))
    level = np.zeros(total)
    for start, midi, length in notes:
        a, b = int(start * beat * RATE), min(total, int((start + length) * beat * RATE))
        pitch[a:] = midi
        t = np.arange(b - a) / RATE
        level[a:b] = np.minimum(1, t * 18) * np.exp(-0.75 * t) * np.minimum(1, (b - a - np.arange(b - a)) / (0.06 * RATE))
    width = int(0.09 * RATE)
    kernel = np.hanning(width) / np.hanning(width).sum()
    pitch = np.convolve(np.pad(pitch, width, mode="edge"), kernel, "same")[width:-width]
    t = np.arange(total) / RATE
    phase = 2 * np.pi * np.cumsum(hz(pitch + 0.16 * np.sin(2 * np.pi * 5.2 * t))) / RATE
    return level * (np.sin(phase) + 0.32 * np.sin(2 * phase) + 0.12 * np.sin(3 * phase))


def add(track, at, sound, gain):
    """Mixes a sound in. Tails wrap to the start so the song loops without a gap."""
    index = (int(at * RATE) + np.arange(len(sound))) % len(track)
    np.add.at(track, index, sound * gain)


def surf(total, seconds_per_wave):
    noise = np.fft.rfft(rng.standard_normal(total))
    f = np.fft.rfftfreq(total, 1 / RATE)
    noise = np.fft.irfft(noise / (1 + (f / 500) ** 1.5) * (f > 60), total)
    waves = round(total / RATE / seconds_per_wave)
    swell = (0.5 - 0.5 * np.cos(2 * np.pi * waves * np.arange(total) / total)) ** 2
    return noise / np.abs(noise).max() * (0.25 + swell)


def compose(bpm, bars, melody, strums, waves):
    beat = 60 / bpm
    total = int(len(bars) * 4 * beat * RATE)
    track = np.zeros(total)
    for bar, chord in enumerate(bars):
        for at, up, gain in strums:
            order = CHORDS[chord][::-1] if up else CHORDS[chord]
            for i, note in enumerate(order):
                add(track, (bar * 4 + at) * beat + i * 0.014, string(note, 1.3, 2), gain * 0.2)
        for at, step in ((0, 0), (2, 7)):
            add(track, (bar * 4 + at) * beat, string(ROOTS[chord] + step - (12 if ROOTS[chord] + step > 52 else 0), 1.6, 9), 0.85)
    lead, start = [], 0
    for midi, length in melody:
        if midi:
            lead.append((start, midi, length))
        start += length
    assert start == len(bars) * 4, f"melody is {start} beats long"
    voice = steel(lead, beat, total)
    add(track, 0, voice, 0.2)
    for delay, gain in ((0.19, 0.06), (0.37, 0.035), (0.61, 0.02)):  # a little room echo
        add(track, delay, voice, gain)
    track += waves * surf(total, 8)
    return np.tanh(track / np.abs(track).max() * 1.25) * 0.8


def save(name, track):
    encoder = lameenc.Encoder()
    encoder.silence()
    encoder.set_bit_rate(96)
    encoder.set_in_sample_rate(RATE)
    encoder.set_channels(1)
    encoder.set_quality(2)
    pcm = (track * 32000).astype("<i2").tobytes()
    (OUT / f"{name}.mp3").write_bytes(bytes(encoder.encode(pcm) + encoder.flush()))
    print(f"{name}: {len(track) / RATE:.1f}s, peak {np.abs(track).max():.2f}")


# (beat in the bar, upstroke, strength): a relaxed swing strum and a sparser one.
SWING = [(0, False, 0.8), (1, False, 1), (1.66, True, 0.55), (2.66, True, 0.6), (3, False, 0.9), (3.66, True, 0.5)]
GENTLE = [(0, False, 0.8), (1.5, True, 0.45), (2, False, 0.7), (3.5, True, 0.4)]

if __name__ == "__main__":
    save("sunset-luau", compose(
        100,
        "C C F C C A7 D7 G7 C C7 F Fm D7 G7 C G7".split(),
        [(76, 1.5), (79, .5), (81, 2), (79, 3), (0, 1), (81, 1.5), (84, .5), (81, 2), (79, 4),
         (76, 1), (79, 1), (76, 1), (72, 1), (73, 2), (76, 2), (78, 1.5), (81, .5), (78, 2), (79, 2), (77, 1), (74, 1),
         (76, 1.5), (79, .5), (84, 2), (82, 3), (81, 1), (81, 2), (84, 2), (80, 3), (79, 1),
         (78, 1), (81, 1), (84, 1), (81, 1), (83, 2), (86, 1), (83, 1), (84, 4), (0, 4)],
        SWING, 0.05))
    save("lagoon-drift", compose(
        74,
        "F Gm C7 F F Dm Gm C7 Bb Bbm F D7 G7 C7 F F".split(),
        [(81, 3), (84, 1), (82, 4), (79, 2), (82, 2), (81, 4), (84, 3), (81, 1), (77, 4), (79, 2), (74, 2), (76, 4),
         (86, 3), (82, 1), (85, 4), (84, 2), (81, 2), (78, 4), (83, 2), (79, 2), (82, 2), (76, 2), (77, 4), (0, 4)],
        GENTLE, 0.12))
