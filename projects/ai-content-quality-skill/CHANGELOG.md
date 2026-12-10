# Changelog

## 2.0.0 (December 2026)

Rebuilt the Skill as a context-aware UX content review capability. The v0.1 house style rules are kept as HS-01 to HS-05.

### Added

- Three review outcomes: Revise, Keep and Need context, with explicit decision logic.
- A rule library of 57 rules (39 Microsoft-derived, 5 house style, 13 UX practice) in `references/content-rules.json`, with sources, strengths, severities, exceptions and examples, plus a generated `rule-index.md`.
- Reference files for evaluation criteria, context handling and responsible AI guidelines (safeguards SG-01 to SG-10).
- Compact, full and Need context output formats, and a pre-response check.
- Illustrative audit examples.
- An evaluation suite of 20 test cases, with recorded outputs from four runs and graded results.
- Architecture and design decision documentation, and a verbatim record of v0.1.
- `tools/validate.py` for structural checks.

### Changed

- `SKILL.md` frontmatter: unquoted values and a third-person description that says what the Skill does and when to use it.
- `plugin.json`: fixed the description ("This plus helps..."), added version, author, homepage, repository and keywords.

### Removed

- The `extract guidelines` file, which asked Claude to extract rules at run time. The fixed rule library replaces it. Its text is preserved in `docs/history/original-skill-v0.1.md`.

## 0.1 (2026)

First version: house style rules for voice, punctuation and apologies, and an instruction to use the Microsoft Writing Style Guide as a benchmark.
