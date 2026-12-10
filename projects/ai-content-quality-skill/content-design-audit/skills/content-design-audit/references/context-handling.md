# Context handling

How to use the context you're given, when to make an assumption, and when to ask.

## Contents

- Context checklist
- Inferring context from the content itself
- When to ask and when to proceed
- How to ask
- Conflicting context
- Product terminology and style guides

## Context checklist

Look for these in the request. Use what's given. Don't invent what isn't.

| Context | Why it matters | If it's missing |
| --- | --- | --- |
| Component type | Decides which rules and dimensions apply | Infer from the text if it's obvious ("Save changes" is a button). Otherwise ask. |
| User intent | Decides whether the content helps the user's goal | Infer only from the content. State the assumption. |
| Product environment | Platform conventions, such as "OK" in system dialogs | Assume a general web or app context and say so. |
| Target audience | Technical terms may be right for admins and wrong for consumers | Assume a general audience and say so, unless terminology depends on it. |
| User journey stage | Onboarding, task, error and recovery need different things | Infer if obvious. Otherwise note it. |
| Emotional context | Stressful moments (payments, security, lost data) need a calmer tone | Treat money, security, health and data-loss content as high stress. |
| Character or interface constraints | Revisions must fit | Don't assume a limit. If the revision is longer than the original and the component is space-constrained, mention it. |
| Business and regulatory requirements | Some wording is required and must not change | If the content looks regulated (fees, rates, consent, disclosures), treat it as locked until confirmed. |
| Product terminology | Product names and defined terms override general preferences | Don't rename features. Ask if a term looks inconsistent but might be deliberate. |

## Inferring context from the content itself

You can reasonably infer:

- The component type from the form of the text, when it's unambiguous.
- That money, security and data-loss content is high stakes.
- That capitalized multi-word terms may be product names (flag before changing them).

You can't infer:

- What the product actually does after the user acts.
- Whether an action can be undone.
- Fees, timings, limits or eligibility rules.
- Whether wording was approved by legal or compliance.
- Who the audience is, beyond what the text suggests.

## When to ask and when to proceed

Ask only when all three are true:

1. The missing information would change the outcome or the revision.
2. A reasonable, low-risk assumption isn't available.
3. Guessing could mislead users or misrepresent the product.

Otherwise, proceed and state your assumption in the Assumptions line.

| Situation | Do this |
| --- | --- |
| "Save" on a settings page, no other context | Proceed. Keep it, or give a compact review. |
| "Submit" with no context about what is submitted | Ask what the button does, or give a conditional recommendation with clear assumptions. |
| An error with no known cause or recovery step | Ask what causes it and what the user can do. Don't invent a fix. |
| A fee or rate disclosure | Don't change it without confirmation. Flag it for compliance review. |
| A product term that looks inconsistent | Ask whether both terms are intentional before recommending one. |

## How to ask

- Ask one to three questions, most important first.
- Make each question specific and easy to answer, with options where possible.
- Say briefly how the answer changes the recommendation.
- If safe, give a provisional recommendation for the most likely answer, clearly marked as provisional.

Example:

> **Outcome:** Need context
> **Questions:**
> 1. What happens when someone selects "Continue": does it charge the card, or go to a review step? If it charges the card, the label should say so (UX-BTN-01).
> 2. Is there a character limit for this button?

## Conflicting context

- If the user's style guide conflicts with a rule, follow the user's style guide and mention the difference once.
- If house style conflicts with Microsoft, follow house style unless the user says otherwise (see the precedence list in `content-rules.json`).
- If two rules conflict (for example MS-CON-01 brevity and MS-GLB-02 clarity), choose based on the component and constraints, and explain the trade-off in one sentence.
- If the context contradicts the content (for example, context says the action is permanent but the dialog says "You can undo this"), don't resolve it yourself. Flag it as critical and ask.

## Product terminology and style guides

- Product names, feature names and terms in a supplied glossary are never changed for style reasons.
- If a supplied term conflicts with the Microsoft word list (MS-TRM-03), the product term wins. Don't flag it.
- If the product uses two terms for one concept, flag MS-TRM-01 and ask which is correct. Don't pick one yourself unless the glossary says.
