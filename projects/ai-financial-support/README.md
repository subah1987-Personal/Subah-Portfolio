# Designing AI support for sensitive financial information

*Independent UX case study · Conversational design · Content strategy*

**Status: in progress**

**[Try the live prototype](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/)** · [Source repository](https://github.com/subah1987-Personal/Northstar-financial-support)

![The Northstar Financial assistant's welcome message and topic buttons, with the designer testing panel alongside](images/conversation-start.png)

## Summary
A case study on designing conversational AI for sensitive financial situations, with a focus on trust and on handing off to a human at the right moment.

## The prototype
**Northstar Financial Support** is a working prototype of a support assistant for a fictional bank. It helps customers with gambling payment restrictions. The conversation was designed in Voiceflow and rebuilt as a web app in Google AI Studio, so it can be clicked through in a browser.

The assistant is organized into a triage flow and four journeys:

- **Master flow:** greets the customer, sets expectations and offers four topics.
- **J1, Understand my payment restriction:** explains how the restriction works and how to turn it on.
- **J2, Payment issue:** handles a gambling payment that went through while the restriction was on.
- **J3, Sensitive support:** responds to signs of gambling distress and shares support resources.
- **J4, Human support handoff:** asks for consent before preparing a summary for a support specialist.

It has two modes:

- **Simulation Mode** follows the Voiceflow paths exactly and needs no API key.
- **Live AI Mode** uses Gemini to understand free-text messages and respond within each journey's playbook. It needs a Gemini API key on the server.

A **Designer Testing Panel** beside the chat shows the current journey, variables, routing decisions and consent status as you go.

| Human handoff with consent | Journey overview and test prompts |
| --- | --- |
| ![The assistant asks whether to prepare a summary for a support specialist](images/human-handoff-consent.png) | ![Overview of the master flow and journeys, with sample messages to test each path](images/journey-overview.png) |

### How to view it
- **Online:** open the [live prototype](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/). It runs in Simulation Mode, because Live AI Mode needs a server with a Gemini API key. It's published with GitHub Pages and updates whenever the `app/` folder changes on `main`.
- **Locally, with Live AI Mode:** see [app/README.md](app/README.md).

### Source
The app was built in Google AI Studio and synced to its own repository, [Northstar-financial-support](https://github.com/subah1987-Personal/Northstar-financial-support). This folder holds a copy of it. The raw Voiceflow export from that repository isn't included here, because the app doesn't load it.

## Planned sections
- Problem
- Research and principles
- Conversation design and handoff patterns
- Outcome and learnings

## Tools
Voiceflow, Google AI Studio, Gemini, React, TypeScript, Vite
