# Rule index

Generated from content-rules.json by tools/validate.py --write. Don't edit by hand.

Read the full entry in content-rules.json before citing a rule.

Strength: G = guideline, C = context-dependent, P = preference. Severity: Cr = critical, Ma = major, Mi = minor.

## Microsoft-derived (MS)

| ID | Rule | Strength | Severity | Applies to |
| --- | --- | --- | --- | --- |
| MS-CLR-01 | Use simple words | G | Mi | all |
| MS-CLR-02 | Choose words with one clear meaning | C | Mi | all |
| MS-CON-01 | Cut words that don't add meaning | G | Mi | all |
| MS-CON-02 | Omit unnecessary adverbs | G | Mi | all |
| MS-CON-03 | Lead with what matters most | C | Ma | error, success, notification, dialog, onboarding, empty-state, body, conversational |
| MS-VT-01 | Use contractions for a conversational tone | P | Mi | all |
| MS-VT-02 | Use exclamation points sparingly | G | Mi | all |
| MS-VT-03 | Limit 'please' to inconvenience or product fault | G | Mi | all |
| MS-VT-04 | Apologize only for serious problems the product caused | G | Mi | error, dialog, notification, conversational |
| MS-VT-05 | Address the reader as 'you' | G | Mi | all |
| MS-VT-06 | Match tone to the situation | C | Ma | all |
| MS-GR-01 | Prefer active voice, but don't blame the user | G | Mi | all |
| MS-GR-02 | Use imperative mood for instructions | G | Mi | button, cta, form, error, onboarding, tooltip, dialog, body |
| MS-GR-03 | Prefer present tense | G | Mi | all |
| MS-GR-04 | Revise weak openings | G | Mi | all |
| MS-PUN-01 | No end punctuation in headings, titles and UI labels | G | Mi | button, cta, heading, dialog, form, onboarding, empty-state |
| MS-PUN-02 | End sentences with a period | G | Mi | error, success, notification, tooltip, form, empty-state, dialog, onboarding, body, conversational |
| MS-PUN-03 | Use the serial comma | G | Mi | all |
| MS-PUN-04 | Space and dash correctly | G | Mi | all |
| MS-CAP-01 | Use sentence-style capitalization | G | Mi | button, cta, heading, dialog, form, notification, onboarding, empty-state, tooltip |
| MS-CAP-02 | Don't use all caps for emphasis | G | Mi | all |
| MS-TRM-01 | Use one term for one concept | G | Ma | all |
| MS-TRM-02 | Avoid jargon and unfamiliar acronyms | C | Ma | all |
| MS-TRM-03 | Use preferred terms from the Microsoft word list | G | Mi | all |
| MS-ACC-01 | Use input-neutral verbs | G | Mi | button, cta, error, form, onboarding, tooltip, empty-state, dialog, body, conversational |
| MS-ACC-02 | Don't rely on location or direction alone | G | Ma | all |
| MS-ACC-03 | Don't rely on color alone | G | Ma | all |
| MS-ACC-04 | Write descriptive link text | G | Ma | button, cta, error, tooltip, empty-state, notification, onboarding, body, conversational, form |
| MS-ACC-05 | Spell out symbols that screen readers may skip | G | Mi | all |
| MS-ACC-06 | Use people-first disability language | G | Ma | all |
| MS-INC-01 | Use gender-neutral language | G | Ma | all |
| MS-INC-02 | Avoid biased, violent and culturally loaded terms | G | Ma | all |
| MS-GLB-01 | Avoid idioms and culture-specific references | G | Mi | all |
| MS-GLB-02 | Keep the words that make meaning clear | C | Mi | error, notification, dialog, form, tooltip, body |
| MS-NUM-01 | Write numbers consistently | G | Mi | all |
| MS-BOT-01 | Be clear that it's a bot and what it can do | G | Ma | conversational |
| MS-BOT-02 | Give a way forward when the bot can't help | G | Ma | conversational, error |
| MS-BOT-03 | Use 'I' for the bot and the user's voice on their choices | G | Mi | conversational, button |
| MS-BOT-04 | Make responses specific to the context | G | Mi | conversational, notification, success |

## House style (HS)

| ID | Rule | Strength | Severity | Applies to |
| --- | --- | --- | --- | --- |
| HS-01 | Don't use 'please' | G | Mi | all |
| HS-02 | Don't use 'sorry', 'oops' or similar | G | Mi | error, dialog, notification, conversational, empty-state |
| HS-03 | Don't use exclamation points | G | Mi | all |
| HS-04 | Headings take no end punctuation | G | Mi | heading, dialog, empty-state, onboarding |
| HS-05 | Be direct, clear and contextual | P | Mi | all |

## UX content practice (UX)

| ID | Rule | Strength | Severity | Applies to |
| --- | --- | --- | --- | --- |
| UX-ERR-01 | Errors say what happened and how to fix it | G | Ma | error, form, conversational, notification |
| UX-ERR-02 | Keep codes and system detail secondary | C | Mi | error, notification, dialog |
| UX-BTN-01 | Button labels name the action | C | Ma | button, cta, dialog |
| UX-DLG-01 | Confirmations name the consequence | G | Cr | dialog, button |
| UX-FRM-01 | Form labels and instructions are visible and specific | G | Ma | form, tooltip |
| UX-SUC-01 | Success messages confirm the outcome accurately | G | Ma | success, notification, conversational |
| UX-EMP-01 | Empty states explain and offer a way forward | C | Mi | empty-state |
| UX-NTF-01 | Notifications lead with the change that matters | G | Mi | notification |
| UX-TIP-01 | Helper text adds information the label doesn't | G | Mi | tooltip, form |
| UX-ONB-01 | Onboarding focuses on one idea per step | C | Mi | onboarding |
| UX-LEN-01 | Respect character and space limits | G | Ma | all |
| UX-CNS-01 | Labels stay consistent across a flow | G | Ma | button, cta, dialog, success, notification, tooltip |
| UX-CNV-01 | Conversational turns ask one thing at a time | G | Mi | conversational |

