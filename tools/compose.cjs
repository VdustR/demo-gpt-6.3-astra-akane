const { execFileSync } = require("node:child_process");
const sr = 32000,
  tau = 2 * Math.PI,
  { sin, exp, min, max } = Math;
let state = 981421,
  N,
  buf;
const rand = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296,
  hz = (n) => 440 * 2 ** ((n - 69) / 12);
function start(len) {
  N = Math.round(len * sr);
  buf = new Float32Array(N * 2);
}
function event(at, len, pan, gain, fn) {
  const off = Math.round(at * sr),
    a = Math.sqrt(0.5 - 0.5 * pan) * gain,
    b = Math.sqrt(0.5 + 0.5 * pan) * gain;
  for (let j = 0; j < len * sr; j++) {
    const i = 2 * ((j + off) % N),
      t = j / sr,
      v = fn(t) * min(1, t * 320, (len - t) * 19);
    buf[i] += a * v;
    buf[i + 1] += b * v;
  }
}
function save(name, peak, loop = false, stereo = true) {
  let sum = 0,
    top = 0;
  for (const x of buf) {
    sum += x * x;
    top = max(top, Math.abs(x));
  }
  const level = peak / top;
  for (let i = 0; i < buf.length; i++) buf[i] *= level;
  console.log(name, N / sr, 20 * Math.log10(level * Math.sqrt(sum / buf.length)));
  const raw = Buffer.from(buf.buffer);
  const input = loop ? Buffer.concat([raw.subarray(-8 * sr), raw, raw.subarray(0, 8 * sr)]) : raw;
  execFileSync(
    "ffmpeg",
    [
      "-loglevel",
      "error",
      "-y",
      "-f",
      "f32le",
      "-ar",
      String(sr),
      "-ac",
      "2",
      "-i",
      "pipe:0",
      "-ac",
      stereo ? "2" : "1",
      "-c:a",
      "libmp3lame",
      "-b:a",
      stereo ? "160k" : "96k",
      "audio/" + name + ".mp3",
    ],
    { input },
  );
}
function noise(low, high) {
  let a = 0,
    b = 0,
    c = 0;
  const lo = 1 - exp((-tau * low) / sr),
    hi = 1 - exp((-tau * high) / sr);
  return () => {
    const n = rand() * 2 - 1;
    a += lo * (n - a);
    b += hi * (n - b);
    c += hi * (b - a - c);
    return c;
  };
}
function pluck(at, n, vol, pan, kind = "zither", len = 3.8) {
  const f = hz(n) * tau,
    stone = kind === "glass",
    piano = kind === "felt",
    grain = noise(530, 4500);
  const ratios = stone ? [1, 2.006, 2.78, 4.16, 5.45] : [1, 2.001, 3.007, 4.021, 5.049];
  const gains = stone
    ? [1, 0.21, 0.095, 0.065, 0.02]
    : piano
      ? [1, 0.44, 0.13, 0.055, 0.05]
      : [1, 0.57, 0.27, 0.16, 0.1];
  event(at, len, pan, vol, (t) => {
    const bend = stone ? 0 : piano ? 0.00005 : 0.00029;
    const phase = f * (t + bend * (1 - exp(-t * 76)) + 0.00012 * sin(26 * t) * min(1, t));
    let v = 0;
    for (let k = 0; k < 5; k++)
      v +=
        gains[k] *
        sin(phase * ratios[k]) *
        exp(-t * (1.34 + k * 1.27) * (stone ? 0.67 : piano ? 0.87 : 1.41));
    return (
      (v + 0.26 * sin(phase * 1.0025) * exp(-t * 2.2)) * (1 - exp(-t * (piano ? 115 : 320))) +
      grain() * (stone ? 0.02 : 0.36) * exp(-t * 52)
    );
  });
}
function reed(at, n, len, vol) {
  const air = noise(750, 3300),
    f = hz(n) * tau;
  let angle = 0;
  event(at, len, 0.16, vol, (t) => {
    angle += (f / sr) * (1 - 0.05 * exp(-t * 14) + 0.0036 * sin(30 * t) * min(1, t * 2));
    return (
      (sin(angle) +
        0.245 * sin(2 * angle + 0.35 + 0.14 * sin(17 * t)) +
        0.09 * sin(3 * angle) +
        0.04 * sin(4 * angle) +
        air() * (0.42 + 0.91 * exp(-t * 14))) *
      min(1, t * 6) *
      min(1, (len - t) * 2.8) *
      (0.87 + 0.12 * sin(13 * t))
    );
  });
}
function chord(at, notes, len, v) {
  notes.forEach((n, i) => {
    const phase = rand() * 6,
      pan = [-0.42, 0.35, -0.17, 0.57][i];
    event(at, len, pan, v, (t) => {
      const a = t * tau * hz(n) + 0.09 * sin(30 * t + phase);
      return (
        (0.54 * sin(a) +
          0.31 * sin(a * 1.003) +
          0.23 * sin(a * 0.997) +
          0.15 * sin(a * 2.003) +
          0.066 * sin(a * 3)) *
        sin((Math.PI * t) / len) ** 1.6
      );
    });
  });
}
start(48);
const progression = [
  [38, 45, 53, 64],
  [34, 41, 50, 57],
  [41, 48, 57, 60],
  [36, 43, 52, 62],
  [38, 45, 53, 60],
  [34, 41, 50, 57],
  [31, 38, 53, 57],
  [33, 40, 55, 62],
];
progression.forEach((notes, i) => {
  const bar = i * 6;
  chord((bar + 47.25) % 48, notes, 7.5, 0.088);
  pluck(bar + 0.06, notes[0] + 12, 0.27, -0.28, "felt", 4.2);
  pluck(bar + 0.81, notes[1] + 12, 0.156, 0.31, "felt");
  pluck(bar + 3.04, notes[2] + 12, 0.13, -0.26, "felt");
  if (i % 2 === 0) pluck(bar + 4.54, notes[3] + 12, 0.113, 0.42, "glass");
});
for (const [at, n] of [
  [0.41, 69],
  [1.54, 74],
  [2.23, 76],
  [3.78, 77],
  [5.32, 72],
  [6.06, 69],
  [8.23, 65],
  [9.71, 62],
  [14.3, 72],
  [15.08, 77],
  [17.31, 76],
  [21.03, 67],
  [22.47, 69],
  [24.45, 74],
  [25.46, 76],
  [25.87, 77],
  [27.05, 81],
  [28.62, 79],
  [29.31, 77],
  [30.05, 74],
  [32.47, 69],
  [33.78, 65],
  [37.55, 67],
  [39.03, 69],
  [41.28, 72],
  [42.05, 69],
  [45.77, 64],
  [46.52, 62],
])
  pluck(at, n, 0.22 + rand() * 0.084, -0.28 + rand() * 0.45);
for (const [at, n, d] of [
  [10.52, 69, 1.34],
  [12.08, 72, 2.3],
  [16.52, 69, 1.38],
  [18.08, 67, 2.7],
  [34.5, 69, 1.3],
  [36, 74, 2.63],
  [39.14, 72, 1.46],
  [42.12, 69, 2.15],
])
  reed(at, n, d, 0.14);
save("moon", 0.53, true);
start(10.7);
chord(0, [38, 50, 57, 64], 5, 0.11);
chord(3.72, [41, 53, 60, 69], 4.2, 0.091);
chord(6.7, [38, 45, 57, 62], 4, 0.119);
for (const [t, n] of [
  [0.32, 50],
  [0.7, 57],
  [1.08, 62],
  [2.58, 69],
  [3.34, 74],
  [3.73, 76],
  [4.46, 77],
  [5.64, 74],
  [7.37, 69],
  [7.78, 65],
  [8.21, 62],
])
  pluck(t, n, 0.25, t < 4 ? 0.19 : -0.22, t < 2 ? "felt" : "zither", min(3.5, 10.69 - t));
reed(1.18, 69, 1.31, 0.12);
reed(5.96, 69, 1.31, 0.135);
save("theme", 0.48);
start(19);
for (let i = 0; i < 44; i++) {
  const f = noise(104, 440 + rand() * 690),
    len = 2 + rand() * 6;
  event(19 * rand(), len, rand() * 1.8 - 0.9, 1, (t) => f() * sin((Math.PI * t) / len) ** 2);
}
save("grove", 0.145, true);
start(13);
for (let i = 0; i < 120; i++) {
  const f = noise(340, 840 + rand() * 2150),
    len = 0.42 + rand() * 1.56;
  event(rand() * 13, len, rand() * 2 - 1, 0.56, (t) => f() * sin((Math.PI * t) / len) ** 2);
}
for (let i = 0; i < 160; i++) {
  const freq = tau * (390 + rand() ** 2 * 1380);
  event(
    rand() * 13,
    0.092,
    rand() * 1.9 - 0.95,
    0.05 + rand() * 0.14,
    (t) => sin(freq * t * (1 + 3.1 * t)) * exp(-t * 58),
  );
}
save("water", 0.115, true);
start(2.5);
for (let i = 0; i < 5; i++)
  for (let j = 0; j < 3; j++)
    event(
      i * 0.41 + 0.057 * j,
      0.049,
      0,
      0.7,
      (t) => sin((3.14159 * t) / 0.049) ** 2 * sin(tau * (3290 + i * 8 + 1540 * t) * t),
    );
save("cricket", 0.063, false, false);
for (const [name, lo, hi, d] of [
  ["silk", 740, 4600, 0.63],
  ["tail", 90, 520, 1.1],
  ["pet", 325, 2120, 0.76],
  ["gust", 103, 875, 3.9],
  ["wing", 530, 3400, 1.35],
]) {
  start(d);
  for (let i = 0; i < 14; i++) {
    const f = noise(lo, hi * (0.6 + rand() * 0.83)),
      len = d * (0.09 + 0.51 * rand());
    event((d - len) * rand(), len, 0, 0.75, (t) => f() * sin((Math.PI * t) / len) ** 2);
  }
  save(name, name === "gust" ? 0.235 : 0.21, false, false);
}
for (const [name, notes] of [
  ["chime", [81, 86]],
  ["jade", [90, 98]],
  ["land", [86, 93, 98]],
  ["spark", [93, 100]],
  ["rise", [69, 76, 81]],
]) {
  start(3.1);
  notes.forEach((n, i) =>
    pluck(i * (name === "jade" ? 0.044 : 0.124), n, 0.78 ** i, 0, "glass", 2.7),
  );
  save(name, name === "land" ? 0.39 : 0.24, false, false);
}
