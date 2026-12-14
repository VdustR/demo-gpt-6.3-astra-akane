# Akane · 茜 ‧ 蝶引月華

[**Play in your browser**](https://vdustr.github.io/demo-gpt-6.3-astra-akane/) · [Face studio](https://vdustr.github.io/demo-gpt-6.3-astra-akane/Akane-Face.html) · [Compare the two rigs](https://vdustr.github.io/demo-gpt-6.3-astra-akane/Akane-Compare.html) · [Download offline](https://github.com/VdustR/demo-gpt-6.3-astra-akane/releases/latest)

[![Akane faces the viewer with a golden butterfly perched on her fingertips](public/akane.jpg)](https://vdustr.github.io/demo-gpt-6.3-astra-akane/)

A butterfly crosses the garden. Akane follows it with her eyes, turns her head, then lets it settle on her glove. Watch the reflected light in her pupils and listen as the wings move across the stereo field.

**Directed by [VdustR](https://github.com/VdustR) · Made with GPT-6.3 Astra in Codex** (model credit supplied by the creator). The browser runs the scene locally with WebGL 2, Canvas 2D and Web Audio. No API key, model inference or sign-in is required.

## Try the performance

Choose **開始欣賞** to enter with sound or **靜音進場** for silence. Press **R** and then **H** to see the 10.7-second flower storm without controls. The interface is in Traditional Chinese. Reduced motion starts paused.

| Key | Action |
| --- | --- |
| R / B | Play the flower storm / call the butterfly |
| Z / H | Change framing / hide or restore controls |
| S / M | Toggle sound / mix ambience, cloth, wings and score |
| P | Pause or resume |

[Watch the 1080p60 film](https://github.com/VdustR/demo-gpt-6.3-astra-akane/releases/download/v1.0.0/Cinematic.mp4) · [Listen to Moonlight](https://github.com/VdustR/demo-gpt-6.3-astra-akane/releases/download/v1.0.0/Moonlight.m4a)

![The butterfly rests on Akane’s glove during the flower storm](docs/akane.jpg)

## Build and inspect

Use Bun 1.4.5, Node 24 for Vite+ tooling and Chrome for the browser checks.

```sh
bun install --frozen-lockfile --ignore-scripts
bun run verify
bun run smoke
bun run dev
```

Open the URL printed by Vite+. Rebuild after editing source files. For offline use, open `offline/Akane-Cinematic.html` directly. Keep the three HTML files together for navigation.

- [Layered portrait](src/portrait.glsl) and [face depth](src/depth.glsl) deform a textured mesh. The custom renderer uses limited angles and original layers. There is no Cubism model or SDK dependency.
- [Flight and motion](src/show.js) drive gaze, cloth, hair, ears and the hand anchor. [Material lighting](src/material.glsl) uses the same butterfly position as the [stereo mix](src/garden.js).
- [Production notes, references and skills](docs/production.md) cover the tools, capture process, tests and release workflow.

## License

[MIT](LICENSE) covers the code. [Asset terms](ASSETS.md) cover the artwork, music and captures. The 13 listed sound effects are CC0. Please credit VdustR when sharing screenshots or video. Artwork and music rights are reserved to the extent applicable.
