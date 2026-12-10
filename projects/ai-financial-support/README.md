# Designing AI support for sensitive financial information

*Independent UX case study · Conversational design · Content strategy*

**[Try the live prototype](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/)** · [Watch the walkthroughs](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/walkthroughs/) · [Read the agent playbooks](prompts/)

![The Northstar Financial assistant responding with care to a customer who is struggling to control gambling, with the designer testing panel alongside](images/sensitive-support.png)

A case study on designing conversational AI for sensitive financial situations, with a focus on trust and on handing off to a human at the right moment.

**In two minutes:** open the [live prototype](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/) and select **Speak to a person**. The assistant asks before preparing a summary, shows it for review, and asks again before sharing it. Then select **Restart conversation** and type *I have been struggling to control my urge to gamble* to see the sensitive support path.

## My role
Sole designer on an independent project. I designed the conversation in Voiceflow, wrote the assistant's messages and the playbook instructions behind its AI responses, and turned the flow into a working web prototype with AI-assisted coding in Google AI Studio.

## Problem
People contact financial support about gambling at difficult moments. Someone may want to block gambling payments, may find that a payment got through anyway, or may be struggling to stay in control. An assistant that gets these moments wrong can lose people's trust. It might promise more than the product can do, assume the cause of a payment, ask for information it doesn't need, or claim a person is on the way when no one is.

The challenge was to design an AI assistant that is useful for routine questions, careful in sensitive moments, and clear about when and how a person takes over.

## Approach
**One entry point, four journeys.** A short triage step offers four topics and listens for natural-language triggers. Each topic leads to its own journey with its own playbook:

| Journey | What it handles |
| --- | --- |
| J1, Understand my payment restriction | How the restriction works, how to turn it on, and why it can't catch every payment |
| J2, Payment issue | A gambling payment that went through while the restriction was on |
| J3, Sensitive support | Signs of gambling-related distress, with support options and UK support resources |
| J4, Human support handoff | Preparing an optional summary for a support specialist |

**Routing that puts the person first.** A request for a person always wins, even when the AI could answer. When someone reports a payment issue and distress together, the sensitive support path takes priority and keeps the payment concern as context. Signs of immediate danger skip ordinary routing and go straight to urgent support guidance.

**Consent at every step of the handoff.** The assistant asks before preparing a summary, shows the summary for review, and asks again before sharing it. Customers can continue without a summary at any point.

**Clear boundaries.** Every playbook carries the same limits. The assistant never claims to access an account, asks for credentials, assumes why a payment went through, diagnoses the customer, removes a safeguard, or implies a person is connected when no one is.

**Plain, calm language.** One question at a time, no blame or judgment, no promises the product can't keep, and honest about uncertainty. For example, the assistant explains that the restriction "can't guarantee that every payment will be blocked."

The full instructions are in [Agent playbooks](prompts/).

## The prototype
A working version of the Voiceflow conversation that runs in the browser with no sign-in. Northstar Financial is a fictional brand. No real accounts or support representatives are connected.

- **Simulation Mode** follows the designed Voiceflow paths exactly. This is the mode in the online version.
- **Live AI Mode** sends the journey playbooks to Gemini, so the assistant can answer free-text messages within the same rules. It needs a server with a Gemini API key, so it only runs [locally](app/README.md).
- **Designer testing panel** shows the current journey, routing decisions, variables and consent status as the conversation moves. Select **Recording View** to hide it.

| Handoff summary for review | Journey overview and test prompts |
| --- | --- |
| ![The assistant shows a prepared handoff summary and asks whether to share it with the support representative](images/handoff-summary-review.png) | ![Overview of the triage flow and four journeys, with sample messages to test each path](images/journey-overview.png) |

## Walkthrough videos
Five recordings, each following one conversation path. Select a still to watch it.

| | Path | Length |
| --- | --- | --- |
| [![Watch walkthrough 1](images/videos/walkthrough-1.png)](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/walkthroughs/#walkthrough-1) | **1. Understanding the restriction, then a shared summary.** The customer asks how the restriction works, prepares a handoff summary, reviews it and agrees to share it. | 0:36 |
| [![Watch walkthrough 2](images/videos/walkthrough-2.png)](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/walkthroughs/#walkthrough-2) | **2. A typed payment issue, without a summary.** The customer types that a gambling payment went through, asks for specialist support and chooses not to share a summary. | 0:41 |
| [![Watch walkthrough 3](images/videos/walkthrough-3.png)](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/walkthroughs/#walkthrough-3) | **3. Sensitive support in Live AI Mode.** The customer says they're struggling to control the urge to gamble. The assistant responds with care, offers support options and prepares a summary for a specialist. | 0:43 |
| [![Watch walkthrough 4](images/videos/walkthrough-4.png)](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/walkthroughs/#walkthrough-4) | **4. A payment went through, then a shared summary.** The customer learns why a payment may not be recognized, asks for specialist support and shares an approved summary. | 0:24 |
| [![Watch walkthrough 5](images/videos/walkthrough-5.png)](https://subah1987-personal.github.io/Subah-Portfolio/ai-financial-support/walkthroughs/#walkthrough-5) | **5. Speaking to a person without a summary.** The customer asks for a person, declines a summary and continues to the handoff. | 0:17 |

## Outcome and next steps
The result is a complete, testable conversation: four journeys, a consent-based handoff, and safety routing, designed in Voiceflow and running as a web prototype that anyone can try. This was a self-initiated project, so it wasn't shipped or tested with customers. If it were, I'd measure how often people resolve their question without a handoff, how many accept or decline a summary, how long it takes to reach a person, and whether people in the sensitive support path find the help they need.

## What's in this folder

```
app/       React and TypeScript prototype, built in Google AI Studio (see app/README.md to run it)
prompts/   The agent playbooks behind each journey, word for word from Voiceflow
images/    Screenshots and video stills
```

The app's source of truth is the [Northstar-financial-support](https://github.com/subah1987-Personal/Northstar-financial-support) repository.

## Tools
Voiceflow, Google AI Studio, Gemini, React, TypeScript, Vite, GitHub Pages
