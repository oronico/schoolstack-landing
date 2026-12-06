# CLAUDE.md: agent contract for schoolstack-landing

There is no build step: what is committed is what ships. Netlify publishes
the repo root.

There is no templating, so the nav and footer are copied by hand onto every
page. Change every copy; `verify-content` fails if they drift.

Rules for one corner of the site live in skills under `.claude/skills/`:
`enrollment-audit`, `calculators`, `brand-assets`, `netlify-config` and
`early-list-form`. They load when that corner is touched.

## 1. Brand

**Quicksand (headings) and Inter (body copy) are the SchoolStack brand
faces**, shared with Space, Budget and Access. Set them only through
`--font-display` and `--font-body` in `:root`. Do not substitute them, do
not "modernise" them, do not swap them because a specimen looks better
alone. They are self-hosted in `fonts/`; never link Google Fonts.

Logos, icons, the mark and the share card: see the `brand-assets` skill.

## 2. Voice: asset-based, never deficit-framed

The reader is a capable founder running a real business. Write to their
strengths, not their gaps.

**Do not ship copy that makes the reader the problem.** Avoid "can't",
"cannot", and double negatives in any headline, tagline, or CTA. "The back
office your school can't afford to hire" is retired: it is deficit-framed and
sits at the bottom of the value pyramid.

Positioning is anchored on Bain's **Elements of Value** (the consumer
pyramid: 30 elements across Functional, Emotional, Life changing, Social
impact). Not the B2B pyramid: our buyer is one founder making a personal
decision, not a procurement committee.

Name the value received, and name the element, using Bain's exact wording:

- **Short line / merch / sign-off:** `Stay ready.`
  Reduces anxiety (Emotional) + Reduces risk (Functional).
- **Campaign line:** `Know your numbers. Show your numbers.`
  Informs (Functional) resolving into Badge value (Emotional). "Know" is
  the private value, "show" is the public one: it climbs a tier in four
  words.
- **Positioning line:** `The back office small schools run on.`
  Organizes + Integrates, both Functional. Honest but bottom-tier; a
  replacement that reaches Emotional or Life changing would be stronger.

The base tier has to be real before anything above it lands, and ours is:
Organizes, Simplifies, Informs, Saves time, Reduces risk. What is unclaimed
is the top: **Provides hope** and **Self-actualization** (Life changing) and
**Self-transcendence** (Social impact) are all genuinely available to a
501(c)(3) whose customers are schools that serve children. Bain's finding is
that products delivering more elements, and higher ones, earn more loyalty,
so leaving the top three tiers empty is the real gap, not the wording.

State the value delivered, never the customer's shortfall. Two framings are
both out: "can't afford" names what they lack, and "deserves" names what they
are owed. Neither is a value received.

### Which pyramid depends on who is reading

Bain publishes two frameworks and SchoolStack needs both, because it speaks
to two audiences with different buying logic. Match the framework to the
reader rather than picking one house-wide.

**Founders (the consumer pyramid).** One person deciding, personally and
emotionally. Nobody signs off. Win them on the top tiers: Provides hope,
Self-actualization, Affiliation and belonging, Reduces anxiety. On this
pyramid the element for "walks into the lender meeting already holding the
answer" is **Badge value**: "reputational assurance" does not exist here and
should not be written into founder-facing copy.

**Banks, funders and accrediting partners (the B2B pyramid).** Committees,
mandates and downside risk. Lead with Risk reduction, Reputational assurance,
Stability and Expertise.

For a lender our value is not only that the founder looks prepared. **A
SchoolStack-equipped school is a better borrower**: cleaner books, faster
underwriting, fewer surprises after close. That is value delivered to the
bank, and it is a different sentence than the one that wins a founder. The
strategic prize: if lenders and accreditors come to expect SchoolStack-shaped
books, SchoolStack becomes the format the sector reads. Write partner copy
with that end in view.

The landing hero, the tools grid and the signup form are founder surfaces.
The partner and funder sections are not: do not reuse founder lines there,
and do not water down the founder lines to make them serve both.

**Less copy.** Say a thing once. A tool card is a logo, one line and a link;
a band is a label, a heading and what it shows. Before adding a sentence,
check whether the heading, a button or another band already says it.

Other standing rules: no fake user counts, no em dashes in generated copy, and
`Estimates are for planning only and are not loan eligibility` stays wherever
numbers appear.

`tools/lib/copy-rules.mjs` enforces these rules. `deserves` (entitlement
framing) is a ratchet held at 0 by `KNOWN_DEBT.entitlement`; never raise it
to get green. The platform film's narration says "deserve" and its captions
must match it, but keep those words out of page text unless the owner
settles the word.

## 3. Checks

Run `npm test` before every push.

Cucumber and acorn are the only dependencies, both dev-only. Nothing reaches
a browser from a package; adding one needs the owner.

Check logic lives in `tools/lib/`. The scripts and the feature steps both
import it, so no rule is asserted by two implementations. Add a feature step
only if the rule is worth stating in English.

**No code comments.** Why the code is the way it is goes in `docs/adr/`, one
ADR per topic; a known shortcut goes in an issue. `COMMENT_DEBT` only goes
down. `/delete-comment` clears what is left.

Calculator and Enrollment Audit checks: see the `calculators` and
`enrollment-audit` skills.

## 4. Layout and style

There are two measures and no others: `--container` for full-width bands and
`--measure` for narrow blocks (add `.section-narrow` beside `.section`).
Never cap a block's width inside a container band, and never hardcode a
gutter; `--gutter` is redefined once for small screens.

Every margin, padding, gap, font size and colour in `css/site.css` comes from
the `:root` scales: spacing `--sp-1` to `--sp-9`, type `--step--1` to
`--step-4`. `--step--2` and `--step--3` are for the footer only. Screen font
sizes are in rem, never px.

Five colour tokens, each with one job: `--ink` text and dark bands, `--paper`
the page and text on ink, `--muted` secondary text on paper only, `--accent`
the one primary action, `--alert` errors. Mixed hairline tones (`--line`,
`--line-on-ink`) are never painted behind text. Control borders use
`--control-edge`; `--line` is only for hairlines.

The home page alternates paper and ink bands; two ink bands never touch.

**One primary button.** Every "Sign up for early access" (hero, early list form,
the footer of every page) is `.btn-primary`: accent ground, ink text. On
the ink bands its hover turns paper instead of ink, which would vanish into
the ground.

**One card.** Every boxed card is `.card`, or `.card-compact` in a list of
short cards. A card sets only its layout and, if it must stand out, its
border colour; never its own border, corner or padding. Links go last.

**One footer for the suite.** The footer follows section 7 of
`docs/brand/suite-language.md` in the Space repo, as Space, Budget and
Access do.

No gradients and no drop shadows. The one exception is the slider track,
whose filled part is a hard stop between two flat colours. Tool cards carry
no product colour; it lives in the logo artwork.

## 5. Netlify

No outside origins but Google Analytics. Any other third-party script, font
or embed needs the owner and a change to the CSP in `_headers`.

**Google Analytics is opt-in** (owner, 3 December 2026). `js/consent.js`,
on every page, loads it only after a visitor clicks Accept on the cookie
banner, and only on `schoolstack.ai`. It loads the Tag Manager container
`GTM-M7FN7F6Q`, which holds schoolstack.ai's own GA4 tag, `G-NG2BR715FQ`
(owner, 4 December 2026; it shared Budget's `G-BYCDHVP29R` until then).
Decline sets `ga-disable-G-NG2BR715FQ` and removes the `_ga` cookies. `verify-consent` drives
the banner; ADR 0020 has the reasons.

One sign-up form: the early list. Do not add a second sign-up form or a
third-party form handler without the owner; the list is a company asset.

Headers, redirects, `/go/` links and served files: see the `netlify-config`
skill. The form itself: see the `early-list-form` skill.

## 6. Working agreements

- Small draft PRs, one open at a time. The owner marks ready and squash-merges.
- Report plainly. No praise for the owner's ideas or messages; say what
  changed, what is true and what is not, and disagree when the facts call
  for it.
- Never invent a product screenshot. If there is no real screenshot, ship
  no screenshot.
- Social/profile URLs cannot be verified from the build sandbox. When adding
  one, say so and ask for a click-through check before merge.
- Before building an unfamiliar feature, search GitHub for two or three
  open-source approaches, compare them, and say in the PR which one you
  follow and why. Most often borrow the pattern, not the package.
- Build only what was asked. Anything extra goes in the PR description as a
  proposal, not in the code. Do not design for cases nobody asked about.
- **Codex reviews every PR.** When you open a draft, post one comment,
  `@codex review`. A PR is not ready until Codex has reviewed its latest
  commit and each finding is fixed or answered on its thread. Report what
  it found, or that it found nothing. A new commit needs a new review.
- **Cursor Bugbot is optional.** Do not wait for it. When it does post a
  finding, fix it or answer it on its thread like any other.

## 7. Product facts copy must not contradict

- **Three tools are promoted: Space, Budget, Access.** Lending Lab is not
  promoted on schoolstack.ai while it gets more work: no card, nav, footer,
  FAQ, metadata or share-card mention. Do not touch the Lending Lab app.
- **Enrollment Audit is not a fourth product.** It is a self-audit of a
  school's recruitment and enrollment. It is not a tool card and not counted
  in "three tools". Never call it free.
- **Who it is for: small schools.** No page names a student range. Space,
  Budget and Access are open to any school.
- **The goal of the page is sign-ups for early access to the full
  product.** Early access is not open. "Sign up for early access" is the
  primary button; the nav link reads "Sign up". Never "Get early access" or
  "early access open" (`ACCESS_CLAIM` fails both, share text included).
  True phrases stay ("Early access news"). The free tools are the secondary
  action. Name only jobs the product does today.
- **Schools on another accounting platform** can move to QuickBooks Online
  with SchoolStack's accounting partner; they email allison@schoolstack.ai.
  Do not name the partner on the site until the owner says so.
- **QuickBooks Online is the accounting system of record.** Never present
  Advanced as required. The owner's guidance for nonprofits: review Advanced
  for the categorization Form 990 preparation needs. The FAQ says so.
- **The QBO integration rolls out with the design partner pilot** and opens
  to all schools with the platform in 2027. **How SchoolStack handles
  cash versus accrual is internal**: never put it on the site. The one
  exception is move 8 of `/launch`, which teaches the general choice to
  founders and says nothing of the product (owner, 6 December 2026).
- **Design partner schools use the platform today, it rolls out in phases,
  and it opens to all schools in 2027.** Say "all schools", not "more
  schools", and keep "closed" off the page. The only count is "Shaped by
  work with more than 150 schools in 2025-26."; use no other without a
  source. Never write "beta" or "closed beta"; "early access" is the word
  (`BETA` fails it). Wherever the film appears, keep the line "Shown:
  SchoolStack today, built with our design partner schools."
- **Space, Budget and Access are free, funded by philanthropy so more
  schools can flourish.** Say "free", not "complimentary" or "at no cost",
  and name the three tools whenever you say it, so it does not read as if
  the platform were free. No page names a price; platform pricing comes in
  2027.
- **Gusto is a planned integration.** SchoolStack does not run payroll and
  does not replace QuickBooks or Gusto. Do not claim Gusto is live, name
  Gusto actions nobody has confirmed, or promise every platform capability
  ships at once. The platform is "in development for 2027".
- **Contact:** every Allison contact link is `allison@schoolstack.ai`.
  Daniel's is `daniel@schoolharbor.com`. LinkedIn and other profile URLs need
  a human click-through before merge (section 6).
- **Who is who:** SchoolStack is a nonprofit venture incubated by Building
  Hope Impact Fund, not a separate legal or tax-exempt entity, so never put
  a 501(c)(3) badge next to the SchoolStack name alone. "A program of" stays
  only in the Terms and Privacy legal text. Daniel Crook is SchoolStack's
  Chief Technology Officer.
- **Ownership and credit.** The source is `docs/brand/suite-language.md` in
  the Space repo.
  - Credit, word for word, in every page footer: "SchoolStack is a
    nonprofit venture incubated by Building Hope Impact Fund." Add nothing
    to it. No footer carries the founder line. Copy that names the owner
    opens with the same sentence.
  - A heading or label over the Building Hope logo reads "Incubated by".
  - Copyright: "© {year} Building Hope Impact Fund. All rights reserved."
    Never name "SchoolStack" as the copyright holder.
  - LICENSE: Building Hope Impact Fund owns the work and holds all rights;
    "Allison Serafin is credited as Founder & Product Developer; the credit
    grants her no license or other right in the repository."
  - Never write "incubated at", "a product of", "built by Allison Serafin",
    "designed and built by", or "Product design by".
- **The privacy policy is a list of facts about the code**: no cookies and
  no outside scripts unless the visitor accepts Google Analytics (its
  `#cookies` section says what it collects), each form's fields listed one
  by one. Only `js/consent.js` may touch cookies. Change the site and
  `privacy.html` together, and have both legal pages reviewed by counsel
  before material changes ship.

## 8. UI state: one attribute per component

A component that changes as a visitor uses it names its state in one
attribute on the page (`data-state`, `data-status`, or a bare attribute such
as `data-stale`). Read that attribute, not a mix of `disabled`, `hidden` and
text. When you add a state, add it to the table in the code and give the
check that covers it a line.

The form's and the calculators' states: see the `early-list-form` and
`calculators` skills. The cookie banner's is `#cookie-consent[data-state]`
in `js/consent.js`: `asking`, then `accepted` or `declined`, and back to
`asking` from "Change cookie choice" on the privacy page. A choice made in
another open tab reaches this one through the `storage` event, so a decline
there stops the tag here. `verify-consent`
and `tools/lib/consent.test.mjs` cover it.

## 9. One name for each thing

Anything a link, a check, a save or a cache finds by name gets one stable
name, never its position or its wording.

- Never delete or link a retired id: keep it on the page and list it in
  `RETIRED_ANCHORS`.
- Each FAQ item's id matches its JSON-LD question's `@id`.
- Local files are written from the site root (`/images/x.png`).
- Scripts and checks find a part by id or `data-*`, never by its style class.

Asset names and versions: see the `brand-assets` skill. Enrollment Audit's
saved names: see the `enrollment-audit` skill.

## 10. The landing page playbook

Check a home page change against `docs/landing-playbook.md`. Where it
disagrees with this file, this file wins: proof and footage stay real, and
pricing waits for the owner.

## 11. The claims standard

Every claim on every SchoolStack site must pass the six tests in
`docs/claims-standard.md`. Walk the page and produce the deliverable; a code
search is not enough. Legal pages go to counsel.
