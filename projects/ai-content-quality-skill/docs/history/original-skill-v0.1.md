# Original Skill (v0.1)

This is a verbatim record of the Skill as it was published before v2.0, kept so the project's history is visible. It was identical to the copy installed in the author's Claude account at the time of the v2.0 rebuild.

The v0.1 house style rules (no "please", no "sorry" or "oops", no exclamation points, no end punctuation in headings, and the voice principles "direct, clear, contextual") are carried forward in v2.0 as rules HS-01 to HS-05.

## SKILL.md

```markdown
---
name: "content-design-audit"
description: "This plugin helps anyone write content for products without explicit content design knowledge"
---

# content-design-audit
Avoid the use of the word "please"
Voice and tone:
Be direct
Be clear
Be contextual

Guidelines:
Do not use !
Headers will not use punctuation unless the header has two sentences. Even then ! is better not used.
Do not write please, sorry, oops and anything along those lines.




```

## extract guidelines

A file with no extension in the Skill folder. It asked Claude to extract rules from the Microsoft Writing Style Guide at run time. In v2.0 it is replaced by a fixed, attributed rule library (`references/content-rules.json`).

```text
Use the Microsoft guidelines as a benchmark for good content: https://learn.microsoft.com/en-us/style-guide/welcome/
Extract all rules from here and implement.
```

## plugin.json

```json
{
  "name": "content-design-audit",
  "description": "This plus helps anyone write content for products without explicit content design knowledge"
}
```
