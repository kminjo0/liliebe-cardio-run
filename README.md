# Liliebe Cardio Run ♡

Cozy pastel 3D endless runner cardio game built specifically for **iPadOS Safari** with real-time front-camera body tracking (**MediaPipe PoseLandmarker Lite**) and a **Three.js** soft-clay diorama aesthetic.

## Highlights
- **3-Lane Cozy Pastel 3D World**: Matcha green sky-island bridge with biscuit & dripping lavender icing edges, parallax floating islands (cottages, lollipop trees, spinning carousel, pastel rainbows, heart hot-air balloons), and revolving chrome orbital rings.
- **3 Sky Themes**: Strawberry Sunset (default), Cotton Cloud Day, and Starry Berry Night.
- **Upper-Body Friendly iPad Body Tracking**: Hands-free 1.5s hands-up calibration (`3 - 2 - 1 - LARI! ♡`), smoothed lane shifting, jump, squat/duck, run-in-place **Sparkle Boost**, and **Low-Impact Mode** (hands-up to clear jump obstacles).
- **iPadOS Safari Ready**: Mirrored `playsinline` front camera, Screen Wake Lock, single-tap AudioContext + SpeechSynthesis unlock, PWA fullscreen (`manifest.json`), and Landscape/Portrait safe-area support.
- **Chibi Cardio Coach**: Animated bottom-right mascot with reactive speech bubble (set `window.LILIEBE_CHIBI_SRC = './assets/chibi-coach.png'` to swap in your own PNG sprite).

## Development & Build
```bash
npm install
npm run dev
npm run build   # outputs static bundle to dist/
```

## Deploy to Cloudflare Pages
- **Build command**: `npm run build`
- **Build output directory**: `dist`
