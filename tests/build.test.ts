import { expect, test } from "bun:test";
for (const path of ["Akane-Cinematic.html", "Akane-Face.html", "Akane-Compare.html"]) {
  test(path, async () => {
    const site = await Bun.file("dist/" + path).text();
    const offline = await Bun.file("offline/" + path).text();
    for (const html of [site, offline])
      expect(html).not.toMatch(/AUDIO_BANK|FRAME_BANK|[A-Z]+_DATA|{{[a-z]+\.|#include /);
    expect(site).toContain("./assets/");
    expect(site).not.toContain("data:image/");
    expect(offline).not.toContain("./assets/");
    expect(offline).toContain("data:image/");
    for (const [ref] of site.matchAll(/\.\/assets\/[\w./-]+/g))
      expect(await Bun.file("dist/" + ref).exists()).toBe(true);
  });
}
test("home page serves the portrait", async () =>
  expect(await Bun.file("dist/index.html").text()).toBe(
    await Bun.file("dist/Akane-Cinematic.html").text(),
  ));
test("share cards and canonical URLs", async () => {
  const base = "https://vdustr.github.io/demo-gpt-6.3-astra-akane/";
  const titles = new Set<string>();
  for (const page of ["", "Akane-Face.html", "Akane-Compare.html"]) {
    const html = await Bun.file("dist/" + (page || "index.html")).text();
    expect(html).toContain('rel="canonical" href="' + base + page + '"');
    expect(html).toContain('property="og:image" content="' + base + 'akane.jpg"');
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
    expect(html).toContain('name="description"');
    titles.add(html.split("<title>")[1]?.split("</title>")[0] ?? "");
  }
  expect(titles.size).toBe(3);
  for (const asset of ["akane.jpg", "favicon.svg", "favicon.png", "apple-touch-icon.png"])
    expect(await Bun.file("dist/" + asset).exists()).toBe(true);
});
