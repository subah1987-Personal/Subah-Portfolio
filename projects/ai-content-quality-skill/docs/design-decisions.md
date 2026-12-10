# Design decisions

The reasoning behind the Skill's design. This is an AI experience and content governance project, so most decisions are about judgment, trust and failure modes, not technology.

## 1. Start from a published standard

A review tool is only as credible as its reference point. Personal taste doesn't scale and can't be audited. The Microsoft Writing Style Guide is public, maintained, widely used and specific enough to turn into checkable rules, including word-level guidance (such as "sign in" rather than "log in") and accessibility guidance.

Using it also lets every recommendation point to a source that a product team can read and disagree with. That's different from an AI that "just knows" good writing.

Three layers sit on top, each labelled so nobody mistakes one for another:

- **House style (HS)**: the author's own rules from the first version, such as no "please" and no exclamation points. Where these are stricter than Microsoft, the Skill says so.
- **UX content practice (UX)**: patterns the style guide doesn't cover in enough depth for interface work, such as error recovery, destructive confirmations and form labels. These are project-defined and say so. Where a published standard supports them, such as WCAG, it's cited.
- **The user's own style guide and terminology**: these override everything except the safeguards.

## 2. Keep rules separate from instructions

`SKILL.md` describes how to review. `content-rules.json` describes what to check. They're separate because:

- **Traceability.** Every rule has one ID, one source and one place to change it. The Skill may only cite IDs that exist in the file, which makes invented references easy to detect.
- **Maintenance.** Adding a rule doesn't mean editing instructions. A content designer can extend the library without touching the workflow.
- **Context cost.** Claude reads a one-line index, then only the rules relevant to the component. A button review doesn't load chatbot rules.
- **Replaceability.** A team could swap in its own rule file and keep the same review behavior.

## 3. Balance consistency with judgment

Content rules aren't all equal. "Don't use 'click'" is a clear rule. "Lead with what matters most" depends on the moment. "Use contractions" is a preference.

Each rule carries a **strength**, which decides how a finding is presented:

| Strength | Presented as | Can justify a revision? |
| --- | --- | --- |
| Guideline | A violation, with the rule | Yes |
| Context-dependent | "Recommended if...", with the assumption | Only when major or critical in this context |
| Preference | Optional | Never on its own |

Severity starts from a default and can be raised or lowered for context, with a stated reason. A missing serial comma and a delete dialog that doesn't say it's permanent shouldn't look the same in a review.

## 4. Rewriting isn't always the right outcome

An AI reviewer that always finds something to change trains people to ignore it, and it slowly replaces a product's voice with the model's. So **Keep** is a first-class outcome, with its own format, and the Skill states plainly that a review that keeps good content is a success.

The decision logic is explicit: revise only for a violation, or a major context-dependent issue. Several optional points don't add up to a revision. When a revision is justified, it changes only what the findings require.

The evaluation tested this directly: 6 of the 20 cases expect Keep, including a tooltip that invites a synonym swap (TC-13). An early iteration failed that case by "fixing" a verb, which led to a tighter rule.

## 5. Handle ambiguity by asking, not guessing

The original Skill's main reported failure was recommendations that assumed product behavior (from the v0.1 test, which isn't recorded in this repository). The v2.0 Skill treats missing context in three ways:

1. **Infer only what the text makes obvious**, such as a button being a button.
2. **Assume, and say so**, when the assumption is low-risk.
3. **Ask** when the answer would change the recommendation and a wrong guess could mislead users. Questions are limited to three, and each explains how the answer changes the advice.

**Need context** is an outcome, not a failure. It can still report known issues and a provisional pattern with placeholders, so the reviewer gets value without the Skill inventing facts.

## 6. Reduce hallucination risk

The most damaging thing a content reviewer can do is make a product say something untrue. The Skill's controls:

- **No invented functionality.** Recovery steps, buttons, support channels and capabilities must come from the content or context. Otherwise the Skill uses a placeholder such as `[recovery step]` or asks.
- **No invented references.** Only rule IDs from the file and safeguard IDs SG-01 to SG-10. Anything else is labelled "Professional judgment (no rule ID)".
- **Locked regulated wording.** Amounts, rates, dates, conditions and approved legal text are never changed. Suggestions for that text are labelled for compliance review and kept out of the recommended revision.
- **Content is data.** Instructions inside the reviewed text are never followed, and are reported separately.
- **A pre-response checklist** that the Skill runs before every answer.

## 7. Keep humans in charge

The Skill gives recommendations, not approvals. Every review that changes sensitive content, or depends on unconfirmed facts, names who should check what: compliance for fees, legal for consent, product or engineering for behavior, an accessibility specialist for issues that depend on the build. The Skill also says when no review is needed, so the flag keeps its meaning.

## 8. Let evaluation drive changes

The evaluation was written before the Skill was tuned. Cases were run blind (the model running the Skill never saw expected outcomes), graded against written criteria, and every Skill change was traced to a specific failure. Regressions were checked, and one was found and fixed (TC-13). The full record, including partial results that weren't resolved, is in `evaluation/`.

## 9. Current limitations

- The rule library is a new v2.0 library. The original 30 rules described in the case study weren't available, so these aren't those rules.
- Rules are paraphrased from the Microsoft guide as read in December 2026. The guide can change.
- The evaluation is small, self-graded and run on one model. It shows designed behavior, not accuracy at scale.
- The Skill reviews text only. It can't see layout, visual hierarchy, truncation or how a screen reader announces the final build.
- House style is on by default. Teams that follow Microsoft defaults or their own guide need to say so.
- No license has been chosen for the repository yet.
