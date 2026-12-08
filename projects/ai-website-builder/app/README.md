# AI website builder prototype

A clickable, coded version of the Figma prototype for "Simplifying AI-powered website creation". It runs entirely in the browser. The AI is simulated, but it reacts to what you upload: it reads colors from your images, spots whether one of your files is a logo, and uses your description in the generated site.

## Run it locally

```bash
npm install
npm run dev
```

Then open the address Vite prints, usually http://localhost:5173.

## The flow

| Screen | Figma frame |
| --- | --- |
| Home, with "Build my site" | 01 — Home |
| Choose a template or your brand | 02 — Pick a vibe, 02 — Use a template |
| Upload assets, add inspiration, describe your brand | 04 — Define your brand direction, 05 — Brand assets uploaded |
| Brand board generation | Analyzing brand assets to Preparing your brand board |
| Review and edit the brand board | 07 — Brand board |
| Site generation | Building your theme to Finalizing your site |
| Sites dashboard | 09 — Sites dashboard |

The assistant panel on the right has the messages from Figma. Its suggested questions give scripted answers.

## Recovery states

Open **Demo controls** in the bar at the top of the page to trigger them:

- **Empty catalog:** "Start with an empty catalog", then select Build my site.
- **Inspiration link can't be read:** turn it on, then add a link.
- **Upload fails:** turn it on, then add reference images.
- **Generation interrupted:** turn it on, then select Build my site on the brand board.
- **No logo found:** upload brand assets whose file names don't include "logo".
- **Leaving halfway:** select Leave in the builder. Progress is saved in the browser, so you can come back to it.

## Code map

- `src/content/copy.ts`: every piece of interface copy and every assistant message. Copy from Figma is word for word; copy written for the prototype is marked as such in comments.
- `src/content/templates.ts`: the five templates and their fonts and colors.
- `src/lib/brand.ts`: the simulated AI (palette from images, logo detection, brand board).
- `src/screens/`: one component per screen.
- `src/components/`: app shell, builder layout, assistant panel, generation orbit, site preview.

Product photography from Figma is replaced with simple illustrations, and fonts are bundled with the app (DM Sans, Fraunces, Noto Sans, Space Mono, Baloo 2, Space Grotesk).

## Build

```bash
npm run build   # output in dist/
npm run lint
```
