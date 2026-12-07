// Does this activity count as CSR spending?
//
// Section 135 of the Companies Act, 2013 raises three questions: whether a company must spend
// on CSR, whether an organisation is fit to receive it (Rule 4(1) of the Companies (CSR Policy)
// Rules, 2014), and whether the activity itself counts. This module answers the third, the one
// that refuses projects after everything else has checked out.
//
// Two gates, in this order. First: is the activity in Schedule VII at all? Schedule VII is a
// closed list, read liberally within its heads but not beyond them. Second: even inside it, is
// the activity excluded by Rule 2(1)(d) — carried on outside India, in the company's normal
// course of business, benefiting only its own employees, a political contribution, sponsorship
// bought for marketing benefit, or something another law already requires?
//
// The exclusions matter more than the list. An activity can sit squarely inside a Schedule VII
// head and still fail, and that failure is invisible until a CSR committee's diligence finds it.
//
// Not legal advice. See README.md for sources and limits.

/**
 * The Schedule VII heads, plus "none" for work that cannot be related to any of them.
 * @typedef {"hunger-health-sanitation" | "education-livelihood" | "gender-equality-empowerment" | "environment" | "heritage-art-culture" | "armed-forces-veterans" | "sports" | "government-funds" | "technology-incubators" | "rural-development" | "slum-development" | "disaster-management" | "social-stock-exchange" | "none"} Head
 */

/** @typedef {"outsideIndia" | "normalBusiness" | "employeesOnly" | "politicalParty" | "sponsorship" | "statutoryDuty"} Exclusion */

/**
 * @typedef {Object} Answers
 * @property {Head | ""} head
 * @property {Exclusion[]} exclusions  Each exclusion the reader has confirmed applies. An unanswered question is not a "no".
 * @property {boolean} exclusionsReviewed  Whether the reader has worked through the exclusion questions at all.
 */

/**
 * @typedef {Object} ActivityVerdict
 * @property {"yes" | "no"} tone
 * @property {string} headline
 * @property {string} rule  The provision the verdict rests on.
 * @property {string[]} blockers  What stops it, in the order the questions are asked.
 * @property {string[]} notes
 */

/**
 * The thirteen Schedule VII entries, in the plain words a project is actually described in.
 * @type {{ value: Exclude<Head, "none">, label: string, hint: string }[]}
 */
export const HEADS = [
  {
    value: "hunger-health-sanitation",
    label: "Hunger, poverty, malnutrition, health, sanitation or safe drinking water",
    hint: "Includes contributions to the Swachh Bharat Kosh and the Clean Ganga Fund.",
  },
  {
    value: "education-livelihood",
    label: "Education, special education, or livelihood and vocational skills",
    hint: "Including employment-enhancing vocational skills for children, women, the elderly and the differently abled.",
  },
  {
    value: "gender-equality-empowerment",
    label: "Gender equality, empowering women, or homes and hostels for women and orphans",
    hint: "Including old age homes, day-care centres and other facilities for senior citizens, and measures for reducing inequalities faced by socially and economically backward groups.",
  },
  {
    value: "environment",
    label: "Environmental sustainability, ecological balance, animal welfare or conservation",
    hint: "Including agroforestry, soil, air and water quality, and the Clean Ganga Fund.",
  },
  {
    value: "heritage-art-culture",
    label: "National heritage, art and culture",
    hint: "Including restoring buildings and sites of historical importance, public libraries, and traditional art and handicrafts.",
  },
  {
    value: "armed-forces-veterans",
    label: "Armed forces veterans, war widows and their dependents",
    hint: "Including Central Armed Police Forces and Central Para Military Forces veterans, and the widows and dependents of all of them.",
  },
  {
    value: "sports",
    label: "Rural, nationally recognised, Paralympic or Olympic sports",
    hint: "Training to promote these sports.",
  },
  {
    value: "government-funds",
    label: "A named Central Government fund",
    hint: "The Prime Minister's National Relief Fund, PM CARES, or another fund set up by the Central Government for socio-economic development and relief and for the welfare of Scheduled Castes, Scheduled Tribes, other backward classes, minorities and women. Not every fund the Government holds.",
  },
  {
    value: "technology-incubators",
    label: "A government-funded technology incubator, or research in an institution the Schedule names",
    hint: "The entry covers incubators funded by the Central Government and research and development in publicly funded institutions and specified bodies. A privately run incubator, or research outside those bodies, does not qualify under it.",
  },
  { value: "rural-development", label: "Rural development projects", hint: "" },
  {
    value: "slum-development",
    label: "Slum area development",
    hint: "A slum area as declared by the Central Government, a State Government or any other competent authority under a law in force.",
  },
  {
    value: "disaster-management",
    label: "Disaster management",
    hint: "Including relief, rehabilitation and reconstruction activities.",
  },
  {
    value: "social-stock-exchange",
    label: "Zero coupon zero principal instruments on the Social Stock Exchange",
    hint: "Added to Schedule VII in May 2026. Rule 4A caps it at 10% of the company's total CSR expenditure for the year and sets further conditions, so it is a limited route rather than an open one.",
  },
];

/**
 * The six Rule 2(1)(d) exclusions, in the order they are asked.
 * @type {{ value: Exclusion, question: string, hint: string }[]}
 */
export const EXCLUSIONS = [
  {
    value: "normalBusiness",
    question: "Is the activity part of the company's normal course of business?",
    hint: "A pharmaceutical company donating the medicines it sells, or a trainer running its own paid course for free.",
  },
  {
    value: "outsideIndia",
    question: "Does the activity take place outside India?",
    hint: "The one exception is training Indian sports personnel representing a State or Union territory at national level, or India at international level.",
  },
  {
    value: "employeesOnly",
    question: "Do only the company's own employees benefit?",
    hint: "Employees as the Code on Wages, 2019 defines them. The exclusion is for programmes confined to them: a public programme does not become ineligible because employees, or their families, happen to benefit along with everyone else.",
  },
  {
    value: "sponsorship",
    question: "Is the company sponsoring this in return for marketing benefit?",
    hint: "Branding, naming rights or publicity derived from the activity make it marketing spending.",
  },
  {
    value: "statutoryDuty",
    question: "Is this something the company is already required to do under another law?",
    hint: "Meeting an obligation under any other statute in force is not CSR.",
  },
  {
    value: "politicalParty",
    question: "Is it a contribution, direct or indirect, to a political party?",
    hint: "Section 182 covers these, and they are never CSR.",
  },
];

/** @type {Record<Exclusion, string>} */
const EXCLUSION_TEXT = {
  normalBusiness: "It is in the company's normal course of business, which Rule 2(1)(d) puts outside CSR however useful it is. The narrow exception for Covid-19 vaccine research ran only to the 2022-23 financial year and is spent.",
  outsideIndia: "It is carried on outside India. The only exception is training Indian sports personnel representing a State or Union territory at national level, or India at international level.",
  employeesOnly:
    "Its benefit is confined to the company's own employees, which Rule 2(1)(d) excludes. The rule takes “employees” as the Code on Wages, 2019 defines them.",
  sponsorship: "It is sponsorship taken up for the marketing benefit it brings the company, which makes it marketing spending rather than CSR.",
  statutoryDuty: "It discharges an obligation the company already has under another law in force, so it adds nothing the company was not bound to do.",
  politicalParty: "It is a contribution to a political party, whether direct or indirect — section 182, and never CSR.",
};

/** What can be done about each exclusion, where anything can. */
/** @type {Partial<Record<Exclusion, string>>} */
const EXCLUSION_FIX = {
  employeesOnly: "Opening the same programme to the wider community, with employees among the beneficiaries rather than all of them, takes it outside this exclusion.",
  sponsorship: "Separating the funding from the branding — no naming rights, no publicity derived from it — is what distinguishes a CSR grant from a sponsorship.",
  normalBusiness: "Where a company wants to give what it makes, the usual route is to fund an activity it does not trade in, rather than to donate its own product or service.",
};

/** Each head's label, by its value. @type {Record<Exclude<Head, "none">, string>} */
export const HEAD_TEXT = Object.fromEntries(HEADS.map((h) => [h.value, h.label]));

/**
 * Decides whether an activity counts as CSR expenditure on the given answers.
 * Returns null until a head is chosen and, inside Schedule VII, until the exclusions have been
 * reviewed: silence on the exclusions is the commonest way to get a wrong yes.
 * @param {Answers} a
 * @returns {ActivityVerdict | null}
 */
export function decideActivity(a) {
  if (!a.head) return null;

  if (a.head === "none") {
    return {
      tone: "no",
      headline: "Not CSR: Schedule VII does not reach this activity",
      rule: "Schedule VII, Companies Act, 2013",
      blockers: [
        "Schedule VII is a closed list, but its entries are broad subjects rather than a catalogue of named activities: what matters is whether the work is relatable to one of them, read liberally. Work that cannot be related to any of them is outside CSR, however worthwhile it is.",
      ],
      notes: [
        "Worth looking again before accepting this. Schedule VII heads are read liberally, and work described in a funder's language rather than your own often turns out to sit inside one — livelihood training, community health, water, and rural development between them cover a great deal.",
        "CSR is one source among several. Government schemes, and foundations and trusts that fund outside the CSR rules, are not bound by Schedule VII and can fund work that CSR cannot reach.",
      ],
    };
  }

  if (!a.exclusionsReviewed) return null;

  const hit = EXCLUSIONS.map((e) => e.value).filter((e) => a.exclusions.includes(e));
  const head = HEAD_TEXT[a.head];

  if (hit.length > 0) {
    /** @type {string[]} */
    const fixes = [];
    for (const e of hit) {
      const fix = EXCLUSION_FIX[e];
      if (fix) fixes.push(fix);
    }
    return {
      tone: "no",
      headline:
        hit.length === 1
          ? "Inside Schedule VII, but excluded"
          : "Inside Schedule VII, but excluded on more than one ground",
      rule: "Rule 2(1)(d), Companies (CSR Policy) Rules, 2014",
      blockers: hit.map((e) => EXCLUSION_TEXT[e]),
      notes: [
        `The activity itself sits under ${head.toLowerCase()}. The exclusions in Rule 2(1)(d) are applied after that, and they are where otherwise sound projects fail.`,
        ...fixes,
      ],
    };
  }

  return {
    tone: "yes",
    headline: "Yes: this is CSR expenditure",
    rule: "Schedule VII, Companies Act, 2013",
    blockers: [],
    notes: [
      `It falls under ${head.toLowerCase()}, and none of the exclusions in Rule 2(1)(d) applies.`,
      "Clearing these six is not the whole of eligibility. The company still has to be satisfied of the rest: that the money goes through an implementing agency meeting Rule 4(1), that the spending is in India, and that its own CSR policy and board have approved the project. A CSR committee's diligence covers all of it.",
    ],
  };
}
