# Audit examples

These are illustrative examples written to show the expected format and level of detail. They aren't evaluation results. Evaluation test cases and recorded outputs are kept outside the Skill, in the repository's `evaluation/` folder.

## Example 1: Revise (error message)

**Request:** Review this inline error on a sign-up form. Consumer app. The user typed a date of birth.

```
**Original:** "Error: Invalid DOB entered!"
**Outcome:** Revise
**Revision:** "Enter a date of birth in the past, for example [date in your product's format]."
**Why:** It doesn't say what's wrong or how to fix it (UX-ERR-01), "DOB" is an unexplained abbreviation (MS-TRM-02), and the exclamation point breaks house style (HS-03).
**Assumptions:** The validation rule is "date must be in the past". The example date is a placeholder because the format wasn't given.
**Human review:** Confirm the validation rule with engineering.
```

## Example 2: Keep (button label)

**Request:** Review this button. It saves changes on a profile settings page.

```
**Original:** "Save changes"
**Outcome:** Keep
**Why:** It names the action and object (UX-BTN-01), uses sentence-style capitalization (MS-CAP-01) and has no end punctuation (MS-PUN-01). A rewrite wouldn't add value.
```

## Example 3: Need context (call to action)

**Request:** Is this button OK? "Continue"

```
**Original:** "Continue"
**Outcome:** Need context
**Questions:**
1. What happens when someone selects it? If it completes a payment or submits something that can't be changed, the label should say so, for example "Pay £20" (UX-BTN-01). If it moves to the next step of a form, "Continue" is fine.
2. Is there a character limit?
**Provisional:** If it moves to a review step before anything is final, keep "Continue".
```

## Example 4: Revise with sensitive content (financial)

**Request:** Review this message shown before a user confirms an international transfer. Fintech app. The fee wording was approved by compliance.

```
**Original:** "Heads up!! A fee of 2.5% (min £3) applies to international transfers, which may take up to 3 business days."
**Context used:** Pre-confirmation message, fintech app, consumer audience. Fee wording approved by compliance.
**Outcome:** Revise

| Issue | Rule | Type | Severity |
| --- | --- | --- | --- |
| "Heads up" is an idiom | MS-GLB-01: Avoid idioms and culture-specific references | Violation | Minor |
| Double exclamation point | HS-03: Don't use exclamation points | Violation | Minor |
| The casual opening doesn't suit a fee disclosure | MS-VT-06: Match tone to the situation | Context-dependent | Major (raised: a fee shown just before a payment) |

**Recommended revision:** "A fee of 2.5% (min £3) applies to international transfers, which may take up to 3 business days."
**Rationale:** Removes only the opening interjection. The fee, minimum, "may" and "up to 3 business days" are unchanged because they're approved, regulated wording.
**Assumptions and missing context:** None.
**Human review:** The change doesn't touch the approved wording, but compliance should confirm before release because it's a fee disclosure.
```

## Example 5: Several items (proportionate summary)

**Request:** Check these three strings from a file-sharing flow: "Share", "Link copied", "Anyone with the link can view this file."

```
1. "Share": Keep. Clear verb, standard label (UX-BTN-01).
2. "Link copied": Keep. Confirms the outcome accurately in an inline context (UX-SUC-01).
3. "Anyone with the link can view this file.": Keep. Clear, accurate and states the access level. Optional: none.

**Summary:** No changes needed. The terms "Share" and "link" are consistent across the flow (MS-TRM-01).
```
