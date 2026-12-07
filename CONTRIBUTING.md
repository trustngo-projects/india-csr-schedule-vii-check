# Contributing

Thank you for helping. Corrections and translations are especially welcome.

## Legal corrections

Every rule in `src/` must point to the Companies Act, 2013, the Companies (CSR Policy) Rules, 2014, or a notification amending them. When you propose a change:

1. Cite the section, rule or notification and its date.
2. Add or change a test in `test/` that fails before your change and passes after it.
3. Run `node --test`; all tests must pass.

If Schedule VII or the CSR Rules change, open an issue with a link to the official notification from the Ministry of Corporate Affairs.

## Translations

The headlines, hints and notes are in English. To add Hindi or another Indian language, open an issue first so that we can agree on how translations are structured. Legal wording must stay accurate, so a second reviewer who reads both languages checks each translation.

## Style

- No runtime dependencies.
- Plain JavaScript (ES modules) with JSDoc types, so the code runs without a build step.
- Keep the wording in plain language.

By contributing, you agree that your contribution is licensed under the MIT licence of this project.
