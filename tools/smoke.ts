import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({ channel: "chrome", args: ["--enable-unsafe-swiftshader"] });
try {
  const base = process.argv[2]?.startsWith("https:")
    ? process.argv[2]
    : "https://akane.test/project/";
  const page = await browser.newPage({ viewport: { width: 1440, height: 810 } });
  const errors: Array<string> = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  if (base.includes("akane.test"))
    await page.route(base + "**", async (route) => {
      const name =
        new URL(route.request().url()).pathname.slice("/project/".length) || "index.html";
      assert.match(name, /^(assets\/(audio\/)?)?[\w.-]+$/);
      await route.fulfill({ path: "dist/" + name });
    });
  for (const url of [base, pathToFileURL("offline/Akane-Cinematic.html").href]) {
    await page.goto(url);
    await page.waitForSelector("body[data-ready]");
    if (await page.locator("#begin").isVisible()) await page.locator("#begin").click();
    await page.waitForSelector('[data-audio="playing"]');
    assert.equal(await page.locator("#mixer input[type=range]").last().inputValue(), "45");
    await page.keyboard.press("r");
    await page.waitForSelector("#story[aria-pressed=true]");
    await page.keyboard.press("h");
    await page.waitForSelector("body.clean");
    if (process.argv.includes("--capture") && url === base) {
      await page.waitForTimeout(5970);
      await page.screenshot({ path: "docs/akane.jpg", quality: 94 });
    }
    console.log("Portrait, audio and performance passed", new URL(url).protocol);
  }
  await page.goto(base + "Akane-Compare.html");
  await page.locator("button").last().click();
  await page.waitForFunction(() =>
    Array.from(document.images).every((img) => img.naturalWidth > 0),
  );
  await page.locator('a[href$="Akane-Face.html"]').click();
  await page.waitForSelector("body[data-ready]");
  assert.equal(await page.locator("#studio input").count(), 10);
  await page.locator("#studio button").last().click();
  assert.deepEqual(errors, []);
  console.log("Comparison and studio passed");
} finally {
  await browser.close();
}
