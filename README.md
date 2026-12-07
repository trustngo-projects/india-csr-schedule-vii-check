# India CSR Schedule VII check

A small, dependency-free JavaScript module that answers one question: **does this project count as CSR spending in India?**

It applies two tests, in this order:

1. **Schedule VII of the Companies Act, 2013.** Is the activity relatable to one of the thirteen Schedule VII entries?
2. **Rule 2(1)(d) of the Companies (CSR Policy) Rules, 2014.** Even inside Schedule VII, is the activity caught by one of the six exclusions?

The exclusions matter more than the list. An activity can sit squarely inside a Schedule VII head and still fail, and that failure usually comes to light only when a company's CSR committee does its diligence. This module brings it forward, with the reason in plain English and, where the project can be reframed, what changes the answer.

It is the same rule set behind the free "Does your project count as CSR?" tool on impactoryhub.com, released here so that NGOs, companies, students and developers can use, check, translate or build on it.

> **Not legal advice.** The CSR Rules are amended from time to time. Check the current text published by the Ministry of Corporate Affairs before acting, and a company's own CSR policy can be narrower than the law.

## Use

No install or build step is needed. The module runs in any modern browser and in Node.js 18 or later.

```js
import { decideActivity, HEADS, EXCLUSIONS } from "./src/csr-activity.js";

// 1. The reader picks a head from HEADS (or "none").
// 2. The reader answers each question in EXCLUSIONS and ticks the ones that apply.
const v = decideActivity({
  head: "education-livelihood",
  exclusions: ["employeesOnly"],
  exclusionsReviewed: true,
});

v.tone;       // "no"
v.headline;   // "Inside Schedule VII, but excluded"
v.rule;       // "Rule 2(1)(d), Companies (CSR Policy) Rules, 2014"
v.blockers;   // ["Its benefit is confined to the company's own employees, …"]
v.notes;      // ["The activity itself sits under education, …",
              //  "Opening the same programme to the wider community, … takes it outside this exclusion."]
```

`decideActivity` returns `null` until there is enough to decide:

- no head has been chosen, or
- a Schedule VII head has been chosen but `exclusionsReviewed` is `false`. An unanswered exclusion question is not a "no", and treating silence as a pass is the commonest way to get a wrong yes.

### What it exports

| Export | What it is |
|---|---|
| `HEADS` | The thirteen Schedule VII entries, each with a `value`, a plain-language `label` and a `hint` that states the entry's limits (for example, which funds and which incubators qualify) |
| `EXCLUSIONS` | The six Rule 2(1)(d) exclusions, each with a yes/no `question` and a `hint` with an example |
| `HEAD_TEXT` | Each head's label, by its value |
| `decideActivity(answers)` | Returns `{ tone, headline, rule, blockers, notes }`, or `null` |

### The three outcomes

| Outcome | `tone` | `rule` |
|---|---|---|
| Inside Schedule VII, no exclusion applies | `"yes"` | Schedule VII, Companies Act, 2013 |
| Inside Schedule VII, one or more exclusions apply | `"no"` | Rule 2(1)(d), Companies (CSR Policy) Rules, 2014 |
| Not relatable to any Schedule VII entry (`head: "none"`) | `"no"` | Schedule VII, Companies Act, 2013 |

A "yes" says that the activity counts, not that a company will fund it. The notes on a "yes" say what a company still checks: that the money goes through an implementing agency meeting Rule 4(1), that the spending is in India, and that its own CSR policy and board have approved the project.

## Rules applied

- **Schedule VII is a closed list of broad subjects.** It is read liberally: what matters is whether the work is relatable to an entry, not whether it is named in one.
- **Thirteen entries**, including the Social Stock Exchange entry added in May 2026. Rule 4A caps that route at 10% of a company's total CSR expenditure for the year.
- **Six exclusions under Rule 2(1)(d):**
  - activities in the company's normal course of business (the Covid-19 vaccine research exception ran only to 2022-23);
  - activities outside India (except training Indian sports personnel at national or international level);
  - activities benefiting only the company's employees, as the Code on Wages, 2019 defines them (a public programme that employees also benefit from is not caught);
  - sponsorship for marketing benefit;
  - activities required under any other law in force;
  - contributions to a political party (section 182).
- **Blockers are reported in the order the questions are asked**, whichever order they were ticked in.

The rule set was checked in a professional review on 20 November 2026, and each correction from that review has a test.

## Tests

```sh
node --test
```

The 22 tests cover every head, every exclusion on its own and in combination, the withheld verdict, the order of blockers, and the wording of each correction from the November 2026 review.

## Related

- [india-csr-135-calculator](https://github.com/trustngo-projects/india-csr-135-calculator): does a company have to spend on CSR under section 135, and how much?

## Sources

Published by the Government of India (Ministry of Corporate Affairs):

- Companies Act, 2013: section 135 and Schedule VII.
- Companies (CSR Policy) Rules, 2014, as amended, in particular Rules 2(1)(d), 4(1) and 4A.

## Contributing

Corrections to the rules (with the provision they come from) and Hindi translations are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Privacy

The module collects, stores and sends nothing. See [PRIVACY.md](PRIVACY.md).

## Licence

[MIT](LICENSE) © 2026 Trustngo Projects and Innovations, a Section 8 company in Delhi, India.
