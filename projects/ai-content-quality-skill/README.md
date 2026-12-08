# Scaling UX content quality with AI

*Independent AI project · Content strategy · AI governance*

## Problem
Reviewing interface content against content guidelines is repetitive and slow. The goal was more consistent reviews without losing the context and judgment that content design needs.

## Approach
- Translate the Microsoft Writing Style Guide into 30 structured rules covering clarity, consistency, accessibility and terminology.
- Turn those rules into a reusable Claude Skill that flags possible issues, explains its recommendations, and says when it needs more context.
- Guiding principle: AI supports content decisions rather than making them.

## Testing
Ten enterprise UX examples (error messages, instructions, button labels). The first run gave 6 revise recommendations, 2 retained originals and 2 that needed more context. Some recommendations assumed product behavior that wasn't confirmed, so the Skill was refined to separate established standards, contextual assumptions, and items that need human review.

## Outcome
A content review Skill grounded in published guidelines, with structured recommendations and safeguards for human review. Deciding when to change content, and when to leave it alone, remains a design decision.

## What's in this folder

```
content-design-audit/
  .claude-plugin/plugin.json                    Plugin manifest
  skills/content-design-audit/SKILL.md          The Claude Skill: voice, tone and writing rules
  skills/content-design-audit/extract guidelines  Instruction to extract rules from the Microsoft Writing Style Guide
```

This is a copy of the `content-design-audit` Skill from my Claude account. It isn't kept in sync automatically, so changes made in Claude are copied here by hand.

### Try it
Zip the `content-design-audit` folder and upload it as a Skill in Claude's settings, or copy `skills/content-design-audit/` into `~/.claude/skills/` to use it with Claude Code. Then ask Claude to review a piece of interface copy.

### Still to be added
- `rules/`: the 30 content rules
- `examples/`: test inputs and results

## Tools
Claude Skills, Microsoft Writing Style Guide

[Full case study](https://www.subahsportfolio.com/ai-content-quality-skill)
