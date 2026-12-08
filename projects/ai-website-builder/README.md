# Simplifying AI-powered website creation

*Independent design assignment · Product UX · AI interaction design*

**[Try the live prototype](https://subah1987-personal.github.io/Subah-Portfolio/)** · [Figma prototype](https://www.figma.com/proto/7puD19uZ4Rie3pBiJ0rv3N/AI-Website-Builder) · [Full case study](https://www.subahsportfolio.com/ai-website-build)

## Problem
An AI-powered website builder was hard to understand, especially for people new to building websites. Starting decisions were unclear, brand inputs were uncertain, and people had little visibility into what the AI was generating.

## Approach
- Make the first choice explicit: start from a template or use existing brand assets.
- Group inputs by purpose and mark which ones are optional.
- Show contextual AI status messages during generation, and add a brand-board review step before the site is built.
- Make editing and recovery easier.
- Design what the AI says, not only what it shows: prompt instructions behind the assistant's messages, including recovery states for failed uploads, unavailable links, missing assets and interrupted generation.

## The prototype
A clickable, coded version of the Figma prototype, rebuilt from the Figma file's Prototype and build-out screens. It runs in the browser with no sign-in. The AI is simulated, but it responds to what you give it: it reads colors from uploaded images, checks whether one of your files is a logo, and uses your brand description in the generated site.

### How to view it
- **Online:** open the [live prototype](https://subah1987-personal.github.io/Subah-Portfolio/). It's published with GitHub Pages and updates whenever the `app/` folder changes on `main`.
- **Locally:** see [app/README.md](app/README.md) to run it with `npm install` and `npm run dev`.

### What's built
The full flow, with the AI assistant panel alongside each step:

1. **Start:** home screen, then choose a template or build from your brand.
2. **Brand direction:** upload brand assets, add inspiration images or links, and describe your brand. Every section is optional.
3. **Brand board generation:** stage-by-stage status messages while the board is prepared.
4. **Brand board review:** edit the brand name and logo, colors, typography and art direction, with a live site preview.
5. **Site generation:** status messages while the site is built, ending on the sites dashboard.

Six recovery states from the Figma file, which you can trigger from the **Demo** panel in the bottom-left corner:

- Inspiration link can't be read
- Upload fails
- No logo found
- Empty catalog
- Leaving halfway (progress is saved in the browser)
- Generation interrupted

### Copy
Screen copy, assistant messages and recovery messages are taken word for word from Figma. The [prompt instructions](prompts/) behind the assistant's messages are documented alongside the messages they produced.

### Still in draft
These parts aren't in the Figma file, so they were written for the prototype and are marked `DRAFT` in [`app/src/content/copy.ts`](app/src/content/copy.ts):

- Answers to the assistant's suggested questions (the "Ask me" chips)
- The "Try again" button on the interrupted generation screen
- The assistant message on the brand board and during site generation
- The "Welcome back" message when you return to saved progress
- The reply when someone types their own question (the prototype only answers the suggested ones)

Product photography from Figma is replaced with simple illustrations.

## What's in this folder

```
app/       React and TypeScript prototype (see app/README.md to run it)
prompts/   Prompt instructions and the assistant messages they produced
```

## Outcome
The improvements were not validated as shipped product outcomes. Possible measures include task completion, progression through the builder, and use of editing controls.

## Tools
Figma, React, TypeScript, Vite, GitHub Pages
