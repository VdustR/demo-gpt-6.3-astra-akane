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
    const repo = page.getByRole("link", { name: /GitHub/ });
    assert(await repo.isVisible());
    assert.equal(
      await repo.getAttribute("href"),
      "https://github.com/VdustR/demo-gpt-6.3-astra-akane",
    );
    assert.equal(await repo.getAttribute("target"), "_blank");
    if (await page.locator("#begin").isVisible()) await page.locator("#begin").click();
    await page.waitForSelector('[data-audio="playing"]');
    assert.equal(await page.locator("#mixer input[type=range]").last().inputValue(), "45");
    await page.keyboard.press("r");
    await page.waitForSelector("#story[aria-pressed=true]");
    await page.keyboard.press("h");
    await page.waitForSelector("body.clean");
    assert(await repo.isHidden());
    if (process.argv.includes("--capture") && url === base) {
      await page.waitForTimeout(5970);
      await page.screenshot({ path: "docs/akane.jpg", quality: 94 });
    }
    console.log("Portrait, audio and performance passed", new URL(url).protocol);
  }
  await page.keyboard.press("h");
  for (const width of [320, 360, 390, 440]) {
    await page.setViewportSize({ width, height: 720 });
    const icons = await page.locator("nav button svg").evaluateAll((nodes) =>
      nodes.map((node) => {
        const icon = node.getBoundingClientRect();
        const button = node.closest("button")?.getBoundingClientRect();
        if (!button) throw new Error("Missing button");
        return {
          x: (icon.left + icon.right - button.left - button.right) / 2,
          y: (icon.top + icon.bottom - button.top - button.bottom) / 2,
          ratio: icon.width / button.width,
        };
      }),
    );
    assert(icons.length > 0);
    for (const icon of icons) {
      assert(
        Math.abs(icon.x) < 0.5 && Math.abs(icon.y) < 0.5,
        "Off-center toolbar icon at " + width,
      );
      assert(icon.ratio <= 0.6 && icon.ratio >= 0.5, "Unexpected toolbar icon size at " + width);
    }
  }
  await page.setViewportSize({ width: 1440, height: 810 });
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
