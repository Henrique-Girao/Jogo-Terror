"""Original programming for the kitchen radio. All sounds are synthesized."""
from pathlib import Path
import subprocess
import numpy as np
from scipy import signal

RATE = 32000
TAU = 2 * np.pi
OUT = Path("public/audio")
OUT.mkdir(exist_ok=True)
rng = np.random.default_rng(19960717)


def time(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def mix(tape, source, start, gain):
    """Wrap reverb and attacks around the end of the transmission."""
    indices = (np.arange(len(source)) + round(start * RATE)) % len(tape)
    tape[indices] += gain * source


def normalized(x):
    return x / max(1e-9, np.sqrt(np.mean(x * x)))


def filter_band(x, lo, hi):
    return signal.sosfilt(signal.butter(3, [lo, hi], fs=RATE, btype="band", output="sos"), x)


def air(t, lo, hi):
    return normalized(filter_band(rng.normal(0, 1, len(t)), lo, hi))


def hz(midi):
    return 440 * 2 ** ((midi - 69) / 12)


def envelope(t, attack, release):
    return (1 - np.exp(-t / attack)) * np.clip((t[-1] - t) / release, 0, 1)


def piano(midi, length):
    t = time(length)
    f = TAU * hz(midi)
    tine = np.sin(f * t * 2.0017) * (.84 * np.exp(-5.1 * t) + .28)
    waves = np.sin(f * t + tine) + .49 * np.sin(f * .998 * t + .51 * tine)
    waves += .2 * np.sin(3.003 * f * t) * np.exp(-9 * t)
    return waves * np.exp(-1.6 * t) * envelope(t, .005, .116)


def bass(midi):
    t = time(.686)
    p = TAU * hz(midi) * (t - .0014 * np.exp(-26 * t))
    body = sum(np.sin(k * p) * np.exp(-(2.91 + k) * t) / k ** .85 for k in range(1, 9))
    body += .23 * air(t, 320, 1140) * np.exp(-63 * t)
    return body * envelope(t, .006, .12)


def horn(midi, length):
    t = time(length)
    flutter = .004 * np.sin(t * TAU * 4.62) * np.clip(t * 3, 0, 1)
    p = TAU * hz(midi) * np.cumsum(1 - .067 * np.exp(-32 * t) + flutter) / RATE
    wave = np.sin(p + .263 * np.sin(2 * p)) + .395 * np.sin(2 * p) + .164 * np.sin(3 * p)
    wave += .062 * air(t, 540, 2510)
    return wave * envelope(t, .034, min(.183, length * .49)) * (.6 + .28 * np.exp(-5 * t))


def broadcast(name, x, lo=124, hi=5120):
    # A single small receiver speaker, a little tuning drift and a mono room tail.
    t = np.arange(len(x)) / RATE
    index = np.arange(len(x)) + 2.4 * np.sin(t * 2.53) + .67 * np.sin(t * 12.6)
    y = np.interp(index % len(x), np.arange(len(x)), x)
    y += .17 * np.roll(y, int(.041 * RATE)) + .108 * np.roll(y, int(.114 * RATE))
    y = filter_band(y, lo, hi)
    y = np.tanh(normalized(y) * .47) + .022 * air(t, 250, 6500)
    y = np.tanh(normalized(y) * .177).astype("<f4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(RATE),
                    "-ac", "1", "-i", "pipe:0", "-map_metadata", "-1", "-codec:a", "libmp3lame",
                    "-b:a", "80k", str(OUT / (name + ".mp3"))], input=y.tobytes(), check=True)
    print(name, round(len(y) / RATE, 2), "s", round(float(np.max(np.abs(y))), 3))


def late_show():
    beat = 60 / 91
    x = time(32 * beat) * 0
    # The notes in the title theme reappear here as a familiar late-night tune.
    harmonies = [
        ([53, 60, 64, 69], [38, 45, 48, 49]),
        ([58, 62, 65, 69], [50, 45, 44, 43]),
        ([53, 58, 62, 65], [43, 38, 41, 42]),
        ([55, 61, 64, 70], [45, 40, 43, 45]),
        ([53, 57, 60, 64], [38, 45, 48, 47]),
        ([53, 57, 60, 65], [46, 41, 39, 38]),
        ([55, 58, 62, 65], [40, 43, 46, 47]),
        ([55, 58, 61, 64], [45, 40, 43, 37]),
    ]
    for bar, (chord, walking) in enumerate(harmonies):
        for beat_no, n in enumerate(walking):
            start = (4 * bar + beat_no) * beat
            mix(x, bass(n), start, .69)
            t = time(.374)
            mix(x, air(t, 3480, 10510) * envelope(t, .012, .05) * np.exp(-12 * t), start, .048)
            if beat_no % 2:
                mix(x, air(t, 977, 5520) * envelope(t, .015, .11) * np.exp(-10 * t), start + .018, .075)
            else:
                mix(x, air(t, 3140, 7300) * np.exp(-23 * t), start + beat * .66, .03)
        for offset, length, gain in [(0, 1.41, .136), (1.64, .84, .093), (3.01, .45, .072)]:
            for j, n in enumerate(chord):
                mix(x, piano(n, beat * length), (bar * 4 + offset) * beat + .011 * j, gain)
    lead = [
        (.72, 69, 1.08), (2.07, 65, .56), (2.72, 64, 1.51), (4.71, 57, .78),
        (5.69, 60, .37), (6.03, 62, 1.45), (7.75, 65, .34), (8.09, 69, .7),
        (9.07, 67, 1.47), (10.71, 65, .49), (11.71, 62, .55), (12.34, 64, 1.52),
        (14.12, 61, .77), (15.14, 60, .46), (15.72, 61, .48), (16.16, 62, 1.86),
        (18.64, 64, .41), (19.02, 65, .64), (19.71, 69, 1.2), (21.12, 72, .89),
        (22.39, 69, .53), (23.05, 65, .83), (24.23, 67, 1.11), (25.67, 65, .47),
        (26.16, 62, .64), (26.86, 58, .58), (28.12, 61, 1.43), (29.85, 64, .86),
    ]
    for start, n, length in lead:
        mix(x, horn(n, length * beat), beat * start, .3 * rng.uniform(.84, 1))
    broadcast("swing", x, 108, 4930)


def poolroom():
    t = time(13.41)
    x = air(t, 155, 480) * .061 + air(t, 380, 2221) * .032
    for i in range(119):
        u = time(.62)
        fundamental = rng.uniform(89, 225)
        p = TAU * fundamental * np.cumsum(1 + .09 * np.sin(8.7 * u + i) + .031 * u) / RATE
        voice = sum(np.sin(k * p) / k for k in range(1, 9))
        mix(x, voice * np.sin(u * np.pi / .62) ** 2, rng.uniform(0, t[-1]), rng.uniform(.008, .064))
    for start in (1.1, 5.6, 9.37):
        for delay, volume in ((0, .66), (.29, .94), (.334, .72), (.553, .28)):
            u = time(.166)
            clack = .41 * air(u, 883, 6406) + np.sin(u * TAU * rng.uniform(1830, 3200))
            mix(x, clack * np.exp(-120 * u), start + delay, volume)
    for i in range(81):
        u = time(.15)
        mix(x, air(u, 567, 3118) * np.exp(-48 * u), 10.25 + rng.uniform(0, 1.75), rng.uniform(.042, .17))
    broadcast("poolroom", x, 193, 4840)


def station_id():
    t = time(7.24)
    x = .03 * air(t, 135, 3422)
    for start, n in ((.32, 69), (.65, 72), (.96, 77), (1.39, 74)):
        mix(x, piano(n, 1.28), start, .52)
    for start in (3.14, 4.14, 5.14):
        u = time(.163)
        mix(x, np.sin(u * TAU * 939) * envelope(u, .013, .056), start, .23)
    broadcast("ident", x)


def weather_music():
    """Cable forecast music, a separate short electric piano arrangement."""
    beat = 60 / 103
    x = time(32 * beat) * 0
    score = [
        (48, (55, 59, 62, 64)), (45, (55, 60, 64, 71)),
        (41, (57, 60, 64, 67)), (43, (55, 59, 62, 69)),
        (48, (55, 59, 62, 64)), (47, (54, 59, 62, 69)),
        (41, (57, 60, 64, 67)), (43, (55, 59, 62, 65)),
    ]
    for bar, (root, chord) in enumerate(score):
        t = bar * beat * 4
        mix(x, bass(root), t, .44)
        mix(x, bass(root + 7), t + beat * 2.5, .33)
        for i, n in enumerate(chord):
            mix(x, piano(n, 4.25 * beat), t + i * .021, .2)
        for n in range(8):
            u = time(.15)
            brush = air(u, 3660, 9000) * envelope(u, .007, .09) * np.exp(-17 * u)
            mix(x, brush, t + beat * .5 * n, .037 if n % 2 else .073)
            if n % 4 == 2:
                snap = air(u, 440, 2350) * np.exp(-38 * u)
                mix(x, snap, t + n * .5 * beat, .057)
    for at, key in ((.5, 76), (1.5, 74), (2, 71), (3.5, 72), (6, 69), (7.5, 67),
                    (10, 65), (11.5, 67), (13, 69), (15, 71), (16.5, 76), (18, 74),
                    (19.5, 71), (22.5, 69), (23.5, 67), (25, 72), (27, 69), (29, 67)):
        mix(x, piano(key, 1.31), beat * at, .32)
    broadcast("forecast", x, 132, 4540)


if __name__ == "__main__":
    late_show()
    poolroom()
    station_id()
    weather_music()
