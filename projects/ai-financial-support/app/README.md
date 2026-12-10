# Northstar Financial Support prototype

A React and TypeScript app with a small Express server, built in Google AI Studio. The source of truth is the [Northstar-financial-support](https://github.com/subah1987-Personal/Northstar-financial-support) repository; this is a copy for the portfolio.

## Run it locally

You need [Bun](https://bun.sh) (the project's lockfile is `bun.lock`) or Node.js 22.

```bash
bun install
bun run dev
```

Then open http://localhost:3000.

With npm instead, run `npm install --legacy-peer-deps` and then `npm run dev`.

## Modes
- **Simulation Mode** runs entirely in the browser and needs no API key.
- **Live AI Mode** calls Gemini through the server. To use it, copy `.env.example` to `.env` and set `GEMINI_API_KEY` to your own key. Never commit that file: `.env*` files are ignored by git.

## Online version
The [online version](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/) is a static build with `VITE_STATIC_DEMO=true`, which turns off Live AI Mode and the server calls. The `Deploy prototypes` GitHub Actions workflow builds it and publishes it next to the AI website builder prototype. The walkthrough videos page is a static file in `public/walkthroughs/`.

## Scripts
- `bun run dev` starts the server with the app on port 3000.
- `bun run build` builds the front end into `dist/`.
- `bun run lint` type-checks the project.
