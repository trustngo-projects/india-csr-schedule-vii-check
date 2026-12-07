// Schedule VII and the Rule 2(1)(d) exclusions. The exclusions are the reason this module exists:
// an activity can sit squarely inside a Schedule VII head and still fail, and nobody finds out
// until a CSR committee's diligence does.
import assert from "node:assert/strict";
import { test } from "node:test";

import { decideActivity, HEADS, EXCLUSIONS, HEAD_TEXT } from "../src/csr-activity.js";

const reviewed = { head: "education-livelihood", exclusions: [], exclusionsReviewed: true };

test("nothing chosen yet returns nothing rather than a verdict", () => {
  assert.equal(decideActivity({ head: "", exclusions: [], exclusionsReviewed: false }), null);
});

test("an unreviewed exclusion set is not a pass", () => {
  // Silence on the exclusions is the commonest way to get a wrong yes, so it withholds the verdict.
  assert.equal(decideActivity({ ...reviewed, exclusionsReviewed: false }), null);
});

test("inside a head with no exclusion is CSR", () => {
  const v = decideActivity(reviewed);
  assert.equal(v.tone, "yes");
  assert.equal(v.blockers.length, 0);
  assert.match(v.rule, /Schedule VII/);
});

test("a yes still says the company checks the organisation and the route", () => {
  const v = decideActivity(reviewed);
  assert.ok(v.notes.some((n) => /Rule 4\(1\)/.test(n)));
});

test("outside Schedule VII is refused on the list, not on the merits", () => {
  const v = decideActivity({ head: "none", exclusions: [], exclusionsReviewed: true });
  assert.equal(v.tone, "no");
  assert.match(v.blockers[0], /closed list/);
});

test("work outside Schedule VII is pointed to other sources, not left at a dead end", () => {
  const v = decideActivity({ head: "none", exclusions: [], exclusionsReviewed: true });
  assert.ok(v.notes.some((n) => /Government schemes/.test(n)));
});

test("each exclusion on its own defeats an otherwise qualifying activity", () => {
  for (const { value } of EXCLUSIONS) {
    const v = decideActivity({ ...reviewed, exclusions: [value] });
    assert.equal(v.tone, "no", `${value} did not defeat it`);
    assert.equal(v.blockers.length, 1);
    assert.match(v.headline, /excluded/);
  }
});

test("more than one exclusion is named, and the headline says so", () => {
  const v = decideActivity({ ...reviewed, exclusions: ["employeesOnly", "sponsorship"] });
  assert.equal(v.blockers.length, 2);
  assert.match(v.headline, /more than one/);
});

test("an excluded activity is still told it sits inside a head", () => {
  const v = decideActivity({ ...reviewed, exclusions: ["normalBusiness"] });
  assert.ok(v.notes.some((n) => /sits under/.test(n)));
  assert.match(v.rule, /Rule 2\(1\)\(d\)/);
});

test("the exclusions that can be designed around say how", () => {
  const employees = decideActivity({ ...reviewed, exclusions: ["employeesOnly"] });
  assert.ok(employees.notes.some((n) => /wider community/.test(n)));
  const sponsorship = decideActivity({ ...reviewed, exclusions: ["sponsorship"] });
  assert.ok(sponsorship.notes.some((n) => /naming rights/.test(n)));
  // A political contribution is never CSR, so nothing is offered to fix it.
  const political = decideActivity({ ...reviewed, exclusions: ["politicalParty"] });
  assert.equal(political.notes.length, 1);
});

test("every head reaches a yes, naming the head it falls under", () => {
  for (const { value } of HEADS) {
    const v = decideActivity({ head: value, exclusions: [], exclusionsReviewed: true });
    assert.equal(v.tone, "yes", `${value} did not qualify`);
    assert.ok(v.notes[0].includes(HEAD_TEXT[value].toLowerCase()), `${value} is not named`);
  }
});

test("the employees exclusion is stated as the rule states it, without families", () => {
  // Rule 2(1)(d) excludes "activities benefitting employees of the company as defined in clause
  // (k) of section 2 of the Code on Wages, 2019". It does not mention families, and an earlier
  // version of this tool added them, which widened the exclusion beyond the rule.
  const v = decideActivity({ ...reviewed, exclusions: ["employeesOnly"] });
  assert.doesNotMatch(v.blockers[0], /famil/i);
  assert.match(v.blockers[0], /Code on Wages/);
});

test("blockers come back in the order the questions are asked, not the order they were ticked", () => {
  const v = decideActivity({ ...reviewed, exclusions: ["politicalParty", "normalBusiness"] });
  // normalBusiness is asked first, so it is reported first whichever way they were ticked.
  assert.match(v.blockers[0], /normal course of business/);
});

// Corrections from the 20 November 2026 professional review.

test("Schedule VII has thirteen entries, including the Social Stock Exchange one", () => {
  assert.equal(HEADS.length, 13);
  const sse = HEADS.find((h) => h.value === "social-stock-exchange");
  assert.ok(sse, "the thirteenth entry, added in May 2026, is missing");
  assert.match(sse.hint, /Rule 4A/);
  assert.match(sse.hint, /10% of the company's total CSR expenditure/);
});

test("the Social Stock Exchange route still reaches a verdict like any other head", () => {
  const v = decideActivity({ head: "social-stock-exchange", exclusions: [], exclusionsReviewed: true });
  assert.equal(v.tone, "yes");
});

test("Schedule VII is put as broad subjects to relate work to, not a catalogue of named activities", () => {
  const v = decideActivity({ head: "none", exclusions: [], exclusionsReviewed: true });
  assert.match(v.blockers[0], /broad subjects/);
  assert.match(v.blockers[0], /relatable/);
});

test("the outside-India exception is stated at both levels", () => {
  const v = decideActivity({ ...reviewed, exclusions: ["outsideIndia"] });
  assert.match(v.blockers[0], /State or Union territory at national level/);
  assert.match(v.blockers[0], /India at international level/);
});

test("incidental benefit to employees does not catch a public programme", () => {
  const q = EXCLUSIONS.find((e) => e.value === "employeesOnly");
  assert.match(q.hint, /public programme does not become ineligible/);
});

test("the expired Covid research exception is named as spent", () => {
  const v = decideActivity({ ...reviewed, exclusions: ["normalBusiness"] });
  assert.match(v.blockers[0], /2022-23 financial year and is spent/);
});

test("clearing the six exclusions is not the whole of eligibility", () => {
  const v = decideActivity(reviewed);
  assert.ok(v.notes.some((n) => /not the whole of eligibility/.test(n)));
});

test("the heads that carry statutory limits say so", () => {
  const byValue = Object.fromEntries(HEADS.map((h) => [h.value, h]));
  assert.match(byValue["slum-development"].hint, /competent authority/);
  assert.match(byValue["technology-incubators"].hint, /publicly funded/);
  assert.match(byValue["government-funds"].hint, /Not every fund the Government holds/);
  assert.match(byValue["disaster-management"].hint, /relief, rehabilitation and reconstruction/);
});

// This is a public, standalone library: no verdict carries a link, a price or a sales prompt.
test("verdicts carry only the finding, with no links or offers", () => {
  const cases = [
    reviewed,
    { ...reviewed, exclusions: ["sponsorship", "normalBusiness"] },
    { head: "none", exclusions: [], exclusionsReviewed: true },
  ];
  for (const c of cases) {
    const v = decideActivity(c);
    assert.deepEqual(Object.keys(v).sort(), ["blockers", "headline", "notes", "rule", "tone"]);
    assert.doesNotMatch(JSON.stringify(v), /href|₹|https?:/);
  }
});
