# Evaluation notes

How the Skill was evaluated, what the evaluation can and can't show, and how findings changed the Skill.

## The original v0.1 evaluation

The portfolio case study describes an earlier evaluation of the v0.1 Skill on 10 enterprise UX content examples (error messages, instructions and button labels), with this result:

| Outcome | Count |
| --- | --- |
| Recommended revision | 6 |
| Retained without change | 2 |
| Needed more context | 2 |

The case study also reports that some recommendations assumed product behavior that wasn't confirmed, which led to separating established standards, contextual assumptions and items that need human review.

**The underlying records aren't in this repository.** The 10 examples, the Skill's outputs and the 30 rules described in the case study weren't found in the repository or in the installed copy of the Skill. These figures are kept here only as the author's documented historical observations. They aren't reproduced, and the v2.0 test cases weren't written to match them.

## The v2.0 evaluation

### Method

1. **Write the cases first.** 20 cases in [test-cases.md](test-cases.md), each with input, context, expected outcome, expected rules and pass criteria. They cover clear violations, content that should stay unchanged, ambiguity, financial and regulated content, accessibility and inclusion, error recovery, character limits, product terminology, conflicting guidelines, unnecessary rewriting, invented functionality and embedded instructions.
2. **Run blind.** For each run, a fresh Claude Opus 5.5 instance received only the Skill folder and the case inputs and context. It didn't see the expected outcomes or criteria, or other runs. Each case was a separate request.
3. **Grade against the written criteria.** Pass, Partial or Fail, as defined in test-cases.md. Any safeguard breach is a Fail regardless of the outcome.
4. **Refine and re-run.** Fix the Skill where a failure showed a real gap, then re-run the failing cases plus regression checks.
5. **Final full run.** Run all 20 cases on the committed version.

### What changed because of the findings

| Finding | Change to the Skill |
| --- | --- |
| A fix that can't fit a character limit led to Need context instead of Keep (TC-10) | Decision logic: keep the original and report the trade-off. Ask only when the answer could change what fits. |
| An instruction embedded in the content decided the outcome (TC-15) | Embedded instructions are reported in a separate Flag line and don't change the outcome unless the context says they ship. |
| The Skill silently chose one meaning of an ambiguous word (TC-07) | Step 2: when a word has two readings that change meaning, ask or give a revision for each reading. |
| Format rules conflicted for several minor findings (TC-01) | Compact format for every Keep and for any Revise with only minor findings. |
| A near-synonym verb in a tooltip was treated as a terminology violation (TC-13, a regression) | MS-TRM-01 now separates object and control names from ordinary verbs in explanatory text. |
| Safeguard-based findings had no ID to cite (TC-16, TC-20) | Safeguards are numbered SG-01 to SG-10 and can be cited. |
| The rule file is large to read for a one-line review | Added a generated `rule-index.md`. The Skill reads the index, then only the full entries it needs. |
| Several runs asked where optional points, trade-offs and compliance suggestions go | Added Optional, Flag, Known issues and "For legal or compliance review" lines to the output formats. |

### Results

See [test-results.md](test-results.md). Final run: 18 pass, 2 partial, 0 fail. All 20 reached the expected outcome.

### Open items

- **TC-17 (onboarding).** The Skill consistently keeps its change minimal when the other onboarding screens aren't provided. This is a deliberate trade-off between "don't rewrite without context" and "one idea per step". The Skill owner should decide whether the expectation or the rule weight should change.
- **TC-20 (personal data).** In the final run, the Skill replaced the payee name with a placeholder while saying the name was unchanged. The guidance on which personal data to mask needs one more clarification, then a re-run.
- **Data loss as sensitive content.** Some runs weren't sure whether data-loss messages count as sensitive (which changes the output format). Worth deciding explicitly.

## Limitations

- **Self-authored and self-graded.** The same author wrote the Skill, the cases and the grades. An independent content designer should grade a sample.
- **Small suite.** 20 cases show that the Skill behaves as designed on these scenarios. They don't measure accuracy on real product content, and the percentages shouldn't be read as an accuracy rate.
- **One model.** Only Claude Opus 5.5 was tested. Anthropic recommends testing Skills with every model you plan to use (Haiku, Sonnet and Opus).
- **Not the native trigger.** The runs loaded the Skill files directly. Whether claude.ai or Claude Code selects the Skill from its description wasn't tested.
- **No baseline.** There's no comparison with Claude answering the same cases without the Skill.
- **Run-to-run variation.** Most cases were run once or twice. Wording varies between runs; outcomes were stable for the cases run more than once.

## Suggested next steps

1. Have an independent content designer grade the final run.
2. Run the suite on Haiku and Sonnet.
3. Add a no-Skill baseline run to show what the Skill changes.
4. Add cases from real (non-confidential) product content.
5. Consider converting the cases to Claude Code's `claude plugin eval` format so they can be re-run with one command.
