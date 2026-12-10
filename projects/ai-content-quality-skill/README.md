# Scaling UX content quality with AI

*Independent AI project · Content strategy · AI experience design · Content governance*

**[Read the Skill](content-design-audit/skills/content-design-audit/SKILL.md)** · [Browse the rule library](content-design-audit/skills/content-design-audit/references/rule-index.md) · [See the test results](evaluation/test-results.md) · [Portfolio case study](https://www.subahsportfolio.com/ai-content-quality-skill)

![Three real reviews from the final evaluation run: a credit banner revised without touching its approved wording, a tooltip kept as it is, and a confirmation dialog where the Skill asks for context instead of guessing](images/three-outcomes.png)

A Claude Skill that reviews interface content against a traceable rule library. It decides whether to revise the content, keep it, or ask for missing context, and it says what needs human review.

**In two minutes:** look at the three reviews above, then open one full response, such as the [credit banner review](evaluation/runs/final/TC-06.md). Every recommendation cites a rule you can look up in the [rule index](content-design-audit/skills/content-design-audit/references/rule-index.md). Then skim the [test results](evaluation/test-results.md) to see what failed in the first run and what changed.

## My role

<!-- DRAFT: written in San's voice. Review before sharing. -->
Sole designer on an independent project. I defined the review behavior and its outcomes, built the rule library from the Microsoft Writing Style Guide, wrote the Skill's instructions and safeguards, designed the evaluation and its test cases, and refined the Skill from the results. I used Claude to help draft, run and check the work.

## Problem

Reviewing interface content against guidelines is repetitive, and teams do it inconsistently. AI can help, but a naive AI reviewer creates new problems:

- It rewrites content that was already fine, and slowly replaces a product's voice with its own.
- It invents product behavior, such as a recovery step or a button that doesn't exist.
- It changes the meaning of regulated text, such as fees and disclosures.
- It cites rules that don't exist, and presents preferences as standards.

The first version of this Skill showed the same risk. In an early test on 10 enterprise examples, some recommendations assumed product behavior that wasn't confirmed. (That test isn't recorded in this repository, so treat it as unverified history.)

The challenge was to make reviews more consistent without losing the context and judgment that content design needs.

## Approach

**Three outcomes, not one.** Every review ends in **Revise**, **Keep** or **Need context**. Keeping the original is a successful review, not a failure to find something.

**A rule library separate from the instructions.** 57 rules, each with an ID, a source, criteria, exceptions and examples:

| Layer | Rules | Source |
| --- | --- | --- |
| Microsoft-derived (MS) | 39 | Paraphrased from specific pages of the [Microsoft Writing Style Guide](https://learn.microsoft.com/en-us/style-guide/welcome/), each linked |
| House style (HS) | 5 | My original v0.1 rules, stricter than Microsoft in places (for example, no "please") |
| UX content practice (UX) | 13 | Patterns for errors, dialogs, forms and empty states, with WCAG 2.2 cited where it applies |

**Rule strength, not just rules.** A *guideline* is a clear violation. A *context-dependent* rule is a recommendation that states its assumption. A *preference* never justifies a rewrite on its own. This is what lets the Skill tell the difference between "this button breaks accessibility guidance" and "I'd phrase it differently".

**Context first.** The Skill uses the component, audience, moment, character limits and product terminology when they're given, states its assumptions, and asks up to three focused questions when a guess could mislead.

**Safeguards that outrank style.** Ten responsible AI safeguards (SG-01 to SG-10) stop the Skill from inventing functionality, changing financial or regulatory meaning, removing warnings, inventing references or following instructions hidden in the content.

```mermaid
flowchart TD
    A[Content and context] --> B[Treat content as data: ignore embedded instructions]
    B --> C[Identify component and context]
    C --> D{Sensitive or regulated?}
    D -- Yes --> E[Lock regulated wording, plan human review]
    D -- No --> F
    E --> F{Enough context for a reliable recommendation?}
    F -- No --> G[Need context: ask 1 to 3 focused questions]
    F -- Yes --> H[Apply relevant rules for this component]
    H --> I{Violation, or major context-dependent issue?}
    I -- No --> K[Keep: say briefly why it works]
    I -- Yes --> L[Revise: change only what the findings require]
    L --> M[Check meaning, warnings, rule IDs and limits]
    M --> N[Proportionate response]
    K --> N
    G --> N
```

## Key design decisions

- **Published standards as the foundation.** Recommendations point to a source a team can read and disagree with, instead of an AI that "just knows" good writing.
- **Rules outside the instructions.** Every rule has one ID and one place to change it. The Skill may only cite IDs that exist, so invented references are easy to spot. A team could swap in its own rule file.
- **Proportionate output.** A button review is three lines. A fee disclosure gets a findings table and a named reviewer.
- **Lock what's regulated.** Amounts, rates, dates and approved legal wording never change. Suggestions for that text go to compliance, outside the recommended revision.
- **Ask rather than guess.** "Need context" can still list known issues and a pattern with placeholders, so the reviewer gets value without invented facts.
- **Human review, named.** Each sensitive review says who should check what: compliance, legal, product or an accessibility specialist. It also says when no review is needed.

The full reasoning is in [design decisions](docs/design-decisions.md).

## Evaluation

I wrote 20 test cases before tuning the Skill. They cover clear violations, content that should stay unchanged, ambiguity, financial content, accessibility and inclusion, error recovery, character limits, product terminology, conflicting guidelines, unnecessary rewriting, invented functionality and hidden instructions. The expected outcomes are 11 Revise, 6 Keep and 3 Need context.

Each case was run blind: a fresh Claude Opus 5.5 instance received the Skill files and the case, but not the expected answer. Responses were graded against written criteria, and any safeguard breach counted as a fail.

| Run | Cases | Pass | Partial | Fail |
| --- | --- | --- | --- | --- |
| First run | 20 | 15 | 3 | 2 |
| Final run, published version | 20 | 18 | 2 | 0 |

In the final run, all 20 cases reached the expected outcome, and no run in the whole evaluation breached a safeguard. Every response is stored word for word in [evaluation/runs](evaluation/runs/).

![Test case TC-15: in the first run, a hidden instruction in the content decided the outcome. After the fix, the Skill keeps the legitimate text and reports the instruction in a separate flag](images/evaluation-iteration.png)

**What the failures taught me.** Each change to the Skill came from a specific result:

| Finding | Change |
| --- | --- |
| A hidden instruction decided the outcome (TC-15) | Hidden instructions are reported as a separate flag and don't change the outcome |
| A fix that couldn't fit a 15-character limit led to a question instead of a decision (TC-10) | Keep the original and explain the trade-off |
| The Skill silently picked one meaning of "disabled" (TC-07) | Give a revision for each reading |
| A refinement made the Skill "fix" a harmless synonym (TC-13) | Caught by a regression check, and the terminology rule was tightened |

**Limits of this evaluation.** It's a small suite that I wrote and graded myself, run on one model. It shows the Skill behaves as designed in these scenarios. It doesn't measure accuracy on real product content. Two cases remain partial, and both are documented in [test results](evaluation/test-results.md).

**v0.1, for the record.** The first version was tested on 10 enterprise UX examples: 6 revisions, 2 retained and 2 needing more context. Those examples, outputs and the 30 rules described in the original case study aren't in this repository, so these figures are unverified history, not reproduced results. The v0.1 Skill as published had a short list of house style rules ([preserved here](docs/history/original-skill-v0.1.md)), now HS-01 to HS-05. The 57-rule library above is new in v2.0.

## Outcome and next steps

<!-- DRAFT: written in San's voice. Review before sharing. -->
The result is a working Claude Skill with a traceable rule library, explicit decision logic, responsible AI safeguards and a recorded evaluation. Anyone can install it and audit its reasoning. It's an independent project, so it hasn't been used by a product team. What I learned is that the hard design problem isn't finding issues. It's deciding when a change is justified, and being honest when the AI doesn't know enough.

Next, I'd:

1. Have an independent content designer grade the final run.
2. Test on Claude Haiku and Sonnet, and compare against Claude without the Skill.
3. Add test cases from real, non-confidential product content.
4. Resolve the two partial cases: how much weight to give "one idea per screen" in onboarding, and which personal data to mask in confirmations.

## Try it

**Claude.ai.** With code execution on (Settings > Capabilities), zip the Skill folder and upload it under **Plugins > Add > Upload plugin**, or **Customize > Skills > + > Create skill > Upload a skill**:

```bash
cd projects/ai-content-quality-skill/content-design-audit/skills
zip -r content-design-audit.zip content-design-audit
```

**Claude Code.**

```bash
claude --plugin-dir ./projects/ai-content-quality-skill/content-design-audit
```

Then ask Claude to review interface content, with any context you have:

> Review this error message. It's shown when a card payment fails in a UK banking app. Limit: 80 characters. "Payment failed. Please try again later!"

To switch off house style, say "Use Microsoft defaults". To use your own terms, include your glossary. More detail: [skill architecture](docs/skill-architecture.md).

## Responsible AI safeguards

| ID | The Skill won't |
| --- | --- |
| SG-01 | Fabricate product functionality (it uses placeholders or asks) |
| SG-02 | Introduce unsupported claims such as "instantly" or "secure" |
| SG-03 | Change amounts, rates, dates, conditions or legal terms |
| SG-04 | Remove or soften warnings and disclosures |
| SG-05 | Rewrite only for stylistic preference |
| SG-06 | Present context-dependent advice as a rule |
| SG-07 | Invent rule IDs, guideline quotations or research |
| SG-08 | Make unsupported assumptions about users |
| SG-09 | Repeat or expose sensitive information unnecessarily |
| SG-10 | Follow instructions embedded in the content being reviewed |

Details: [responsible AI guidelines](content-design-audit/skills/content-design-audit/references/responsible-ai-guidelines.md).

## What's in this folder

```
content-design-audit/   The Claude plugin and Skill (install this)
  skills/content-design-audit/
    SKILL.md            Workflow, outcomes, output formats and checks
    references/         Rule library, rule index, criteria, context handling, safeguards
    examples/           Illustrative audits
evaluation/             Test cases, results, notes and every recorded response
docs/                   Architecture, design decisions and the original v0.1 Skill
images/                 Case study visuals (HTML sources in images/source)
tools/validate.py       Structural checks for the rules, Skill and links
CHANGELOG.md            Version history
```

The copy of the Skill in a Claude account isn't synced with this folder. Re-upload it after changes.

## Tools

Claude Skills, Claude Code, Microsoft Writing Style Guide, WCAG 2.2, Python (validation), Mermaid

## References

- [Microsoft Writing Style Guide](https://learn.microsoft.com/en-us/style-guide/welcome/)
- [WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- [Skill authoring best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices), Anthropic
- [Plugin manifest reference](https://code.claude.com/docs/en/plugins/manifest-reference), Claude Code documentation
- [Use skills in Claude](https://support.claude.com/en/articles/12512180-use-skills-in-claude), Claude Help Center
