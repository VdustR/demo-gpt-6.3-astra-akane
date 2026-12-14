import { mkdirSync, readFileSync, readdirSync, writeFileSync, cpSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const source = (name: string) => readFileSync("src/" + name, "utf8");
const portrait = source("index.html")
  .replace(/{{([\w.-]+)}}/g, (_, name: string) => source(name))
  .replace("#include DEPTH", () => source("depth.glsl"))
  .replace("#include FACE", () => source("face.glsl"));
const art = { MOON: "palace", ART: "main", SMILE: "smile", ATLAS: "atlas", TAIL: "tail" };
const clips = readdirSync("assets/audio")
  .filter((name) => name.endsWith(".mp3"))
  .sort();

for (const folder of ["dist", "offline"]) {
  mkdirSync(folder, { recursive: true });
  const asset = (file: string, mime?: string) => {
    const path = "assets/" + file;
    if (folder === "dist") return "./" + path;
    return (mime ? "data:" + mime + ";base64," : "") + readFileSync(path, "base64");
  };
  const bank = Object.fromEntries(clips.map((file) => [file.slice(0, -4), asset("audio/" + file)]));
  let html = portrait.replace("AUDIO_BANK", () => JSON.stringify(bank));
  for (const [key, name] of Object.entries(art))
    html = html.replace("data:image/png;base64," + key + "_DATA", () =>
      asset(name + ".png", "image/png"),
    );
  const frames = Array.from({ length: 4 }, (_, i) =>
    [0, 1].map((j) => asset("face-" + i + "-" + j + ".jpg", "image/jpeg")),
  );
  writeFileSync(
    folder + "/Akane-Compare.html",
    source("compare.html").replace("FRAME_BANK", () => JSON.stringify(frames)),
  );
  writeFileSync(folder + "/Akane-Cinematic.html", html);
}
cpSync("assets", "dist/assets", { recursive: true });
execFileSync(process.execPath, ["tools/studio.cjs"]);

cpSync("public", "dist", { recursive: true });
const base = "https://vdustr.github.io/demo-gpt-6.3-astra-akane/";
const pages = [
  [
    "Akane-Cinematic.html",
    "茜・蝶引月華｜Akane · GPT-6.3 Astra 互動立繪",
    "光蝶掠過月下庭院，茜的目光跟著牠落在指尖。以 WebGL 2 呈現髮絲、衣料與光影，戴上耳機，聽見蝶翼從右側飛近。",
  ],
  [
    "Akane-Face.html",
    "茜的表情室｜Akane · WebGL 2 表情控制",
    "試著微調茜的視線、笑意與頭部角度。用十組控制和四種預設表情，觀察眼瞼、瞳孔和臉部光影如何一起變化。",
  ],
  [
    "Akane-Compare.html",
    "茜的轉頭對照｜Akane · 立繪動態拆解",
    "拖動分隔線，比較茜在光蝶落指、半閉眼、回眸與微笑時，兩版立繪的臉部深度、髮絲遮擋與眼神變化。",
  ],
] as const;
const alt = "月下的茜戴著紅花與金飾，面向觀眾，指尖停著一隻金色光蝶。";
for (const [file, title, description] of pages) {
  const url = base + (file === "Akane-Cinematic.html" ? "" : file);
  const head = `<title>${title}</title>
<meta name="description" content="${description}">
<meta name="author" content="VdustR">
<meta name="theme-color" content="#200f26">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" sizes="32x32" href="./favicon.png">
<link rel="icon" type="image/svg+xml" sizes="any" href="./favicon.svg">
<link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png">
<meta property="og:type" content="website">
<meta property="og:locale" content="zh_TW">
<meta property="og:site_name" content="Akane · 蝶引月華">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${base}akane.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${base}akane.jpg">
<meta name="twitter:image:alt" content="${alt}">`;
  const path = "dist/" + file;
  writeFileSync(
    path,
    readFileSync(path, "utf8").replace(/<title>.*?<\/title>/, () => head),
  );
}
copyFileSync("dist/Akane-Cinematic.html", "dist/index.html");
for (const dir of ["offline", "dist"])
  for (const file of ["LICENSE", "ASSETS.md"]) copyFileSync(file, dir + "/" + file);
