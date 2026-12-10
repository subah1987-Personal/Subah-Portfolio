# Skill architecture

How the content-design-audit Skill is put together, and why each file exists.

## Layout

```
content-design-audit/                       Plugin root
├── .claude-plugin/plugin.json               Plugin manifest
└── skills/content-design-audit/             The Skill
    ├── SKILL.md                             Workflow, outcomes, output formats, checks (always loaded when triggered)
    ├── references/
    │   ├── rule-index.md                    One line per rule, generated from the JSON
    │   ├── content-rules.json               57 rules: source of truth for IDs, criteria, exceptions, examples, sources
    │   ├── evaluation-criteria.md           Dimensions, finding types, severity, decision logic
    │   ├── context-handling.md              What context matters, when to ask, how to ask
    │   └── responsible-ai-guidelines.md     Safeguards SG-01 to SG-10, sensitive content, human review
    └── examples/audit-examples.md           Illustrative outputs for format and tone
```

Outside the Skill, the project folder holds `evaluation/` (test cases and recorded runs), `docs/` (this file, design decisions and history) and `tools/validate.py` (structural checks). None of these are loaded by Claude.

## How Claude loads it

Claude Skills use progressive disclosure:

1. **Always loaded:** the `name` and `description` from SKILL.md's frontmatter. This is how Claude decides to use the Skill.
2. **Loaded when triggered:** the body of SKILL.md, about 120 lines.
3. **Loaded when needed:** reference files. SKILL.md tells Claude which file to read in which situation. Every reference file is linked directly from SKILL.md, one level deep, as Anthropic recommends.

For a one-line button review, Claude typically reads SKILL.md, the rule index and two or three full rule entries. For a fee disclosure, it also reads the responsible AI guidelines and context handling.

## Review flow

```mermaid
flowchart TD
    A[Content and context submitted] --> B[Separate content from instructions]
    B --> C[Identify component and context]
    C --> D{Sensitive or regulated?}
    D -- Yes --> E[Lock regulated wording and plan human review]
    D -- No --> F
    E --> F{Is context sufficient?}
    F -- No, and a guess could mislead --> G[Need context: ask 1 to 3 questions]
    F -- Yes --> H[Select rules by component type]
    H --> I[Classify findings: violation, context-dependent, optional]
    I --> J{Violation, or major context-dependent issue?}
    J -- No --> K[Keep: explain briefly]
    J -- Yes --> L[Revise: change only what findings require]
    L --> M[Pre-response check: meaning, warnings, IDs, limits]
    K --> N[Proportionate output]
    M --> N
    G --> N
```

## Rule data model

Each rule in `content-rules.json` has:

| Field | Purpose |
| --- | --- |
| `id` | Stable ID. The prefix shows the origin: MS (Microsoft), HS (house style), UX (project practice) |
| `name`, `description` | What the rule says, paraphrased |
| `category` | Groups rules into evaluation dimensions |
| `origin` | microsoft, house-style or ux-practice |
| `strength` | guideline (a clear violation), context-dependent (a recommendation with an assumption) or preference (never enough on its own) |
| `default_severity` | critical, major or minor, before adjusting for context |
| `applies_to` | Component types where the rule is relevant |
| `evaluation_criteria` | What to look for |
| `exceptions` | When not to apply it |
| `examples` | One positive and one negative example |
| `sources` | Publisher, title and URL. Microsoft rules link to the specific style guide page |
| `related_rules`, `conflicts_with` | Cross-references, including known conflicts such as HS-01 and MS-VT-03 |

The file also defines a precedence order: safeguards and regulated wording first, then the user's own style guide and terminology, then house style, Microsoft rules and UX practice.

## Maintaining it

- **Add or change a rule:** edit `content-rules.json`, then run `python3 tools/validate.py --write` to regenerate the index and check IDs, references and links.
- **Change behavior:** edit SKILL.md or a reference file, then re-run the affected test cases and the regression set, and record the results in `evaluation/`.
- **Keep the installed copy in sync:** the copy in Claude isn't updated automatically. See the README's installation section.
