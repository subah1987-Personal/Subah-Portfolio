# AI website builder prototype

A clickable prototype of the redesigned flow from the case study. It runs entirely in the browser. The "AI" is simulated, but it reacts to what you enter: it pulls colors from an uploaded logo, picks fonts from the voice you choose, and writes a tagline from your description.

## Run it locally

```bash
npm install
npm run dev
```

Then open the address Vite prints, usually http://localhost:5173.

## What's in it

| Step | What to try |
| --- | --- |
| Start | Pick a template or your own brand assets. You can switch on the next screen. |
| Your brand | Required and optional fields are grouped and labeled. Upload a logo to see its colors used. |
| Create | Stage-by-stage status messages that reference your inputs. |
| Review | Edit colors, fonts, voice and tagline, with a live preview and a contrast warning. |
| Edit site | Edit text in place, or ask for a section rewrite. |

Use the **Demo controls** panel to show the recovery states: a reference link that can't be opened, and generation that stops partway. You can also upload a file over 2 MB or of the wrong type, or reload the page during generation. Progress is saved in the browser, so reloading resumes where you were.

## Code map

- `src/content/messages.ts`: every message the assistant shows. This is the copy to edit.
- `src/lib/simulatedAi.ts`: the simulated AI (palette from logo, font choice, tagline, rewrites).
- `src/steps/`: one component per step.
- `src/components/SitePage.tsx`: the generated site, themed from the brand board.

## Build

```bash
npm run build   # output in dist/
npm run lint
```
