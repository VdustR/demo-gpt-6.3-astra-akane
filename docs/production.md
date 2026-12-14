# Making Akane

VdustR directed the character, framing, interaction limits and review passes. The creator credits **GPT-6.3 Astra** for the AI-assisted production in Codex. That credit identifies the production process. It does not imply an official OpenAI release or an API dependency.

## How the portrait moves

1. Transparent character layers, a smile texture, a hair atlas, a tail and a background make up the scene. The artwork was produced with AI image generation. The team used the visual language of animated character cards as a reference.
2. The WebGL vertex shader moves a mesh with a shallow curved face. The fragment shader draws the eyelids and irises, then adds reflections from the butterfly. A small head turn preserves the painted silhouette.
3. The hand anchor drives the landing, light and wing position. Springs delay the movement of the hair ends, ribbon, fabric and tail. The eye movement leads the head turn. A fixed comparison set preserves the V2 and V2.5 expressions.
4. The synthesis script builds the score and effects from oscillators, noise and envelopes. Web Audio mixes four layers, pans the butterfly and fades in the score over two seconds. The gallery ships precomputed clips. Playback uses no microphone or third-party samples.

## Rebuild the social preview

Run `bun run cards` after installation. [The standalone card renderer](../tools/cards.ts) builds a still from the local portrait in Chrome. The first object controls the 60 Hz frame number, framing, head pose, gaze, butterfly height above the animated hand, wing span, rotation and title placement. The real-time scene stays unchanged.

The script sets a fixed seed, advances the animation to the landing, renders a 1200 × 630 JPEG and rasterizes the [butterfly icon](../public/favicon.svg) at 32 and 180 pixels. It fails if a required scene control disappears. The reference render uses macOS with Kaiti TC and Songti TC. Font and GPU differences can change the result. Inspect both pupils and the contact point at full size before committing the files in `public/`.

## Tools and references

- Codex and image generation supported illustration, code and review. [Impeccable](https://github.com/pbakaus/impeccable) guided interface refinement. The review-animations skill guided motion review.
- [Sound design](https://github.com/VdustR/skills/tree/main/skills/vp-sound-design), [design reasoning](https://github.com/VdustR/skills/tree/main/skills/vp-design-reasoning) and [test design](https://github.com/VdustR/skills/tree/main/skills/vp-test-design) guided the production and quality checks. Skills are development aids. Running the project requires none of them.
- Graphics background reading includes [WebGL 2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext) and [Canvas 2D](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D).
- Audio implementation references include [scheduling](https://web.dev/articles/audio-scheduling), [stereo panning](https://developer.mozilla.org/en-US/docs/Web/API/StereoPannerNode), [convolution](https://developer.mozilla.org/en-US/docs/Web/API/ConvolverNode) and [offline rendering](https://developer.mozilla.org/en-US/docs/Web/API/OfflineAudioContext).
- [Bun](https://bun.sh/), [Vite+](https://viteplus.dev/), [Playwright](https://playwright.dev/) and [FFmpeg](https://ffmpeg.org/) support builds, verification, browser capture and encoding.

## Reproduce the checks

Run `bun run verify` and `bun run smoke` from the root. The browser test exercises a simulated project subpath and a real local file, then opens the comparison and face studio. For a deployed build, run `bun run smoke https://vdustr.github.io/demo-gpt-6.3-astra-akane/`.

Run optional checks from the offline output directory. Performance checks should run alone on a hardware-accelerated browser. They measure frame callbacks on the current machine.

```sh
cd offline
bun ../qa/flight-test.cjs
bun ../qa/flight-test.cjs Akane-Cinematic.html --story
bun ../qa/attention-test.cjs
bun ../qa/face-test.cjs
bun ../qa/studio-test.cjs
bun ../qa/story-test.cjs
bun ../qa/autoplay-test.cjs
bun ../qa/finish-test.cjs
bun ../qa/sound-test.cjs
bun ../qa/bench.cjs --check --story --audio Akane-Cinematic.html
```

For an optional movie render, install FFmpeg with libx264 and AAC. From `offline/`, run `bun ../tools/preview.cjs`, then `bun ../tools/soundtrack.cjs --stereo` and `bun ../tools/soundtrack.cjs`. To synthesize a fresh audio bank without touching the tracked MP3s, run `mkdir -p audio && bun ../tools/compose.cjs` there with libmp3lame available.

## Publication

[The workflow](../.github/workflows/publish.yml) checks pull requests. Verified main builds deploy to [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages). [Release Please](https://github.com/googleapis/release-please-action) groups Conventional Commits into a release PR. Review and merge it manually. The subsequent main run creates the tag and release and attaches the offline ZIP. The first public version is 1.0.0. V2 and V2.5 are earlier artwork revisions. The film and music downloads are curated first-release extras.
