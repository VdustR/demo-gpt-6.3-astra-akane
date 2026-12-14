import { chromium } from "playwright-core";
import { pathToFileURL } from "node:url";
const card = {
  frame: 269,
  camera: 0.68,
  center: 0.642,
  pose: { tilt: 0.225, yaw: 0, pitch: 0, lean: 0, smile: 0.56 },
  gaze: { x: 0, y: 0.28 },
  butterfly: { height: 14, span: 0.89, size: 1.12, angle: -0.33 },
  title: { top: 12, left: 6, scale: 1.18 },
};
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.addInitScript(`localStorage.setItem('akane.cut.mute','1')
let next, seed=729
Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
window.requestAnimationFrame=cb=>(next=cb,1)
window.advance=n=>{for(let i=1;i<=n;i++)next(i*1000/60)}`);
  const film = pathToFileURL("offline/Akane-Cinematic.html").href;
  let still = await Bun.file("offline/Akane-Cinematic.html").text();
  function change(target: string | RegExp, replacement: string) {
    const result = still.replace(target, () => replacement);
    if (result === still) throw new Error("Missing card control " + String(target));
    still = result;
  }
  const { camera, center, pose, gaze, butterfly, title } = card;
  change(/const camera=Math.max.+/, `const camera=${camera}`);
  change("w*(.636-.102*camera)", `w*${center}`);
  change("by-=12*r", `by-=${butterfly.height}*r`);
  change(/flutter=\.56.+/, `flutter=${butterfly.span}`);
  change(
    "butterfly(q,bx,by,r,-.28+.39*Math.sin(age*3)*(1-land)",
    `butterfly(q,bx,by,r*${butterfly.size},${butterfly.angle}`,
  );
  change(
    "for(const key in values)",
    `Object.assign(values,${JSON.stringify(pose)});for(const key in values)`,
  );
  change("gl.uniform2f(loc.look,x,y)", `gl.uniform2f(loc.look,${gaze.x},${gaze.y})`);
  await page.route(film, (route) => route.fulfill({ contentType: "text/html", body: still }));
  await page.goto(film);
  await page.waitForFunction(
    "typeof start==='function' && img.complete && tailMap.complete && atlas.complete && smiling.complete",
    null,
    { polling: 50 },
  );
  await page.evaluate("Promise.all([img,smiling,atlas,tailMap].map(i=>i.decode()))");
  await page.addStyleTag({
    content: `
nav,#wind,#story,#note,#repo{display:none!important}
header{opacity:1!important;top:${title.top}%;left:${title.left}%;scale:${title.scale};transform-origin:left top}
header h1{font-size:112px}header small{font-size:14px}
`,
  });
  await page.evaluate(`advance(${card.frame})`);
  await page.waitForTimeout(350);
  await page.screenshot({ path: "public/akane.jpg", quality: 94 });
  const icon = await browser.newPage();
  for (const size of [32, 180]) {
    await icon.setViewportSize({ width: size, height: size });
    await icon.goto(pathToFileURL("public/favicon.svg").href);
    await icon.screenshot({
      path: size === 32 ? "public/favicon.png" : "public/apple-touch-icon.png",
      omitBackground: true,
    });
  }
} finally {
  await browser.close();
}
