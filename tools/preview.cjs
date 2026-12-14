const { chromium } = require(process.env.PLAYWRIGHT_CORE || "playwright-core");
const { spawn } = require("node:child_process");
const { once } = require("node:events");
void (async () => {
  const b = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
  try {
    const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
    p.on("pageerror", console.error);
    await p.addInitScript(() => {
      localStorage.setItem("akane.cut.mute", "1");
      let rng = 765;
      Math.random = () => (rng = (Math.imul(1664525, rng) + 1013904223) >>> 0) / 4294967296;
      let next;
      window.requestAnimationFrame = (cb) => ((next = cb), 1);
      window.frame = (i) => next((i * 1000) / 60);
    });
    await p.goto(require("url").pathToFileURL(process.cwd() + "/Akane-Cinematic.html").href);
    await p.waitForFunction(
      () => typeof img !== "undefined" && img.complete && typeof frame === "function",
      {},
      { polling: 50 },
    );
    await p.evaluate(() =>
      Promise.all([img.decode(), smiling.decode(), atlas.decode(), tailMap.decode()]),
    );
    await p.evaluate(() => {
      document.querySelector("#story").click();
      document.querySelector("#clean").click();
      document.querySelector("#reveal").style.display = "none";
    });
    const ff = spawn(
      "ffmpeg",
      [
        "-v",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-r",
        "60",
        "-c:v",
        "mjpeg",
        "-i",
        "-",
        "-vf",
        "format=yuv420p",
        "-c:v",
        "libx264",
        "-crf",
        "16",
        "-preset",
        "veryfast",
        "-movflags",
        "+faststart",
        "silent.mp4",
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    for (let i = 1; i <= 642; i++) {
      await p.evaluate((i) => window.frame(i), i);
      const im = await p.screenshot({ type: "jpeg", quality: 95 });
      if (!ff.stdin.write(im)) await once(ff.stdin, "drain");
    }
    ff.stdin.end();
    console.log("encode", await once(ff, "exit"));
  } finally {
    await b.close();
  }
})();
