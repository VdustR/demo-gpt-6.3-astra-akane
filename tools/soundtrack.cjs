const fs = require("node:fs"),
  assert = require("node:assert/strict");
const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const { execFileSync } = require("node:child_process");
async function render(isolate) {
  const sr = 48000;
  const out = new OfflineAudioContext(2, sr * 10.7, sr);
  const bank = Object.fromEntries(
    await Promise.all(
      Object.entries(samples).map(async ([name, data]) => [
        name,
        await out.decodeAudioData(Uint8Array.from(atob(data), (v) => v.charCodeAt(0)).buffer),
      ]),
    ),
  );
  const stats = {};
  for (const [name, len] of Object.entries({ grove: 19, water: 13, moon: 48 })) {
    const b = bank[name],
      n = Math.round((b.length - len * sr) / 2);
    stats[name] = [0, 1].map((ch) => {
      const a = b.getChannelData(ch);
      let sum = 0,
        jump = 0;
      for (let i = 0; i < 1024; i++) sum += (a[n + i] - a[n + i + len * sr]) ** 2;
      jump = Math.abs(a[n] - a[n - 1 + len * sr]);
      return [Math.sqrt(sum / 1024), jump];
    });
  }
  let now = 0;
  const mixdown = garden(out, bank, () => now);
  mixdown.volume(isolate ? [0, 0, 78, 0] : [70, 72, 78, 45]);
  mixdown.run(true, 0);
  const points = [];
  engine = { reset: () => {}, scene: (s) => points.push(s) };
  document.querySelector("#story").click();
  for (let i = 1; i <= 642; i++) window.advance(i);
  for (const [i, s] of points.entries()) {
    now = i / 60;
    mixdown.scene(s);
  }
  const audio = await out.startRendering(),
    pcm = new Int16Array(audio.length * 2);
  let peak = 0;
  for (let c = 0; c < 2; c++) {
    const data = audio.getChannelData(c);
    for (let i = 0; i < data.length; i++) {
      peak = Math.max(peak, Math.abs(data[i]));
      pcm[i * 2 + c] = Math.round(data[i] * 32767 * Math.min(1, (data.length - 1 - i) / 24000));
    }
  }
  if (isolate)
    return [
      [0.24, 1.49],
      [2.89, 3.6],
      [5.69, 6.55],
    ].map(([a, b]) =>
      [0, 1].map((c) => {
        const src = audio.getChannelData(c).subarray(Math.floor(a * sr), Math.floor(b * sr));
        return Math.sqrt(src.reduce((s, x) => s + x * x, 0) / src.length);
      }),
    );
  const raw = new Uint8Array(pcm.buffer),
    chunks = [];
  for (let i = 0; i < raw.length; i += 32768)
    chunks.push(btoa(String.fromCharCode(...raw.subarray(i, i + 32768))));
  return { stats, peak, count: points.length, chunks };
}
void (async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const p = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const html = fs
      .readFileSync("Akane-Cinematic.html", "utf8")
      .replace("function mix(){", () => "window.render=" + render.toString() + ";\nfunction mix(){")
      .replace(
        "<body>",
        `<body data-render><script>let cb,rng=765;Math.random=()=>((rng=Math.imul(1664525,rng)+1013904223>>>0)/4294967296);window.requestAnimationFrame=f=>(cb=f,1);window.advance=i=>cb(i*1000/60)</script>`,
      );
    await p.setContent(html);
    await p.waitForFunction(
      () => window.render && img.complete && atlas.complete && tailMap.complete,
      null,
      { polling: 50, timeout: 12000 },
    );
    if (process.argv.includes("--stereo")) {
      const [pre, entry, landing] = await p.evaluate(() => window.render(true));
      console.log({ pre, entry, landing });
      assert(
        pre.every((v) => v < 0.0001) &&
          entry[1] > entry[0] * 1.25 &&
          landing[0] > landing[1] * 1.25,
      );
      return;
    }
    const { stats, count, peak, chunks } = await p.evaluate(() => window.render());
    console.log(JSON.stringify({ stats, count, peak, errors }));
    assert(
      Object.values(stats)
        .flat()
        .every(([rms, jump]) => rms < 0.009 && jump < 0.022),
    );
    assert.equal(count, 642);
    assert(peak > 0.07 && peak < 0.97);
    assert.deepEqual(errors, []);
    const input = Buffer.concat(chunks.map((s) => Buffer.from(s, "base64")));
    execFileSync(
      "ffmpeg",
      [
        "-loglevel",
        "error",
        "-y",
        "-i",
        "silent.mp4",
        "-f",
        "s16le",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-i",
        "pipe:0",
        "-map",
        "0:v",
        "-map",
        "1:a",
        "-c:v",
        "copy",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-movflags",
        "+faststart",
        "Cinematic.mp4",
      ],
      { input },
    );
  } finally {
    await browser.close();
  }
})();
