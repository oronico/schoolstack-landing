# 0018. The year-end giving guide

Status: accepted. Recorded 22 November 2026, when `giving.html` was added
(owner request: a guide for schools, clean and quick for a busy leader).

## Context

`giving.html`, served at `/giving`, is a guide for school leaders: year-end
giving in one afternoon, built from the owner's guide doc. It shares the
nav and footer with the other pages and meets the same checks.

## Decisions

1. It is linked from the footer's Resources column on every page and listed in
   the sitemap, not from the top menu or the home page: it is seasonal, and
   the home page keeps to less copy (CLAUDE.md §2). People reach it from
   the link the owner shares.
2. The page is six timed steps, each a band with a hairline above it, so a
   reader on a phone always knows where a step ends. The steps at the top
   are jump links. Styles are the `.guide` rules in `css/site.css`, on the
   existing tokens (ADR 0008).
3. Prompts and templates sit in a `<pre>` with a Copy button. A button names
   the `<pre>` it copies by id (`data-copy`). The script in `js/site.js`
   follows GitHub's clipboard-copy-element: `navigator.clipboard.writeText`
   where the browser has it, a selection plus `execCommand('copy')` where it
   does not. The label reads "Copied" for two seconds, and a polite live
   region says so, because a screen reader does not announce a button's
   label changing. If both ways fail, the text stays selected and the button
   reads "Text selected", so the reader can copy it by hand.
   Each button keeps its own label timer and the live region one timer, and
   both restart on a new click, so a second copy shows its full two seconds.
   The live region is cleared and set again after 100 ms, so a screen reader
   announces a repeated copy too.
4. The guide's numbered lists (`.guide-list`) space their items with
   margins, not a grid, so each item keeps its list marker in every browser.
5. Two sets of facts on the page must stay true, with their sources linked
   beside them: the IRS rules in step 6 (a written acknowledgment for a gift
   of $250 or more, a disclosure for a quid pro quo payment over $75), and
   Gmail mail merge needing a paid Google Workspace plan, with its daily
   limits, in step 5.
6. Every send date on the page is a Tuesday in December 2026. Check the
   dates and weekdays before the page is reused for another year.
7. The page has its own link-preview card, `og-giving.png`, built by
   `build-images` from `tools/og-giving.html` in the site card's design
   (ADR 0015).
8. The hero names the worry that stops founders, that asking for money
   feels awkward, before it offers the plan (owner review, November 2026,
   against jobs-to-be-done and demand-side selling).
9. A "Starting after December 1?" note sits under the send dates, because
   partners keep forwarding the page after Giving Tuesday.
10. Step 2 links to SchoolStack Budget through `/go/budget`, for a founder
    who has no cost-per-student figure; the whole ask ladder rests on it.
11. Step 2 names no donation tool. Their pricing changes and several are
    paid by a tip asked of the donor, so the page tells schools what to
    check instead: the cost of each gift, and whether donors see a tip
    request.
12. Step 4 ends with an offer from the owner to read a school's draft
    letter, so a reader can turn into a conversation.
13. Step 2 lists what gifts can fund (owner, November 2026: scholarships,
    supplies, field trips, gas cards, operating costs, special programs)
    and notes that a gift given for a named use must be spent on it.
14. Step 4 teaches a three-part story (before, what changed, what a gift
    makes possible next) with a made-up example, labeled as made-up. The
    page carries no real school's story until a school agrees to share one.
15. "Pass it on" is a `mailto:` link with the subject and the page's URL
    filled in and no address, so a reader forwards it in one tap and the
    page sends nothing itself.
16. The guide prints as a branded document, because schools print it and
    pass it to a board member or a colleague (owner, November 2026:
    "branded and polished for a high end professional brand"). It is
    scoped to `body.guide-page`, because the stylesheet is shared and other
    pages print in full. In print:
    - a named page (`@page guide`) on US Letter, with the guide's name, its
      address and "page X of Y" in the bottom margin of every page;
    - the logo heads page 1 over a navy rule, with the guide's address
      where the nav links were;
    - each step starts on its own page, so a reader can hand out one step;
    - cards sit two across and no card, prompt, callout or table breaks
      across pages;
    - each outside link prints its address beside it (`data-print` on the
      link, a short form chosen by hand), so the page works on paper;
    - `js/site.js` opens every closed `<details>` before printing and
      closes them after, so the example letter prints;
    - the copy buttons, the share band and the footer's sign-up line drop
      out; the closing band keeps its line and adds the address to visit;
      the credit and copyright stay, word for word, on the last page.
    The guide prints on 10 pages. A prompt that does not fit beside its
    step takes the next page whole rather than splitting.
17. The page carries Article JSON-LD for search. Its `image` has no `?v=`,
    because `stamp-versions` stamps attributes, not JSON.

## Update, 30 November 2026: steps that fold

The owner asked for the guide to be easier to follow on a phone ("it's a
lot of information"). The six steps now each sit in a `<details
class="step-fold">`, closed at load, with a numbered badge, the step's title
as its `<h2>`, and its time and one line on what it covers. Each step ends
with a link to the next. A "Show all steps" button opens or closes all six.

1. The pattern is GOV.UK's step-by-step navigation
   (alphagov/govuk_publishing_components): numbered steps, each shown or
   hidden, with a show-all control. Bootstrap's Collapse and Primer's
   disclosure were the other two looked at; both need a script to work at
   all, where `<details>` opens and closes with none. The button is
   `hidden` until `js/site.js` wires it, so a visitor without the script
   never sees a button that does nothing.
2. The jump list at the top of the page went: the folded steps carry the
   same titles and times, one tap away, so the list said everything twice
   (CLAUDE.md §2, less copy).
3. A pinned step tracker was considered and left out. With the steps
   folded, the whole plan fits in about two phone screens, so a tracker
   would repeat what is already on screen.
4. A link to a step, or to anything inside one (`#write`,
   `#prompt-emails`), opens the fold that holds it, on load, on
   `hashchange`, and on a click on a link to the hash already in the
   address bar, which fires no `hashchange`.
5. Printing opens every fold first (the `beforeprint` handler already
   opened every `<details>` but the menu), and the print styles hide the
   fold marks, the Next links and the button.
6. `verify-render` expects at least 2,000 characters of visible copy on
   `/giving`, down from 5,000. The floor is there to catch a page that did
   not load; folded, the guide shows about 2,500 characters before a
   visitor opens a step.
7. Ticking off finished steps was left out of this change: it would keep
   state in the visitor's browser, and the privacy policy, which counsel
   reviews, would have to say so first.
