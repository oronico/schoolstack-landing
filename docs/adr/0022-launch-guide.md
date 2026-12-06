# 0022. The before-you-open guide

Status: accepted. Recorded 6 December 2026, when `launch.html` was added
(owner request: a guide for K-12 founders on the business moves to make
before opening a school).

## Context

`launch.html`, served at `/launch`, answers the questions founders ask
before they open: LLC or nonprofit, fiscal year, accounting software, a
chart of accounts, reconciling, W-2 or 1099, cash or accrual, tuition,
a budget, a five-year model, and bank or SBA loans. The owner named the
job (6 December 2026, after Clayton Christensen and Bob Moesta): founders
do not care about accounting; they want no friction now and nothing to fix
later, and they do not know what they do not know.

## Decisions

1. Each move is framed by the fix it saves. The fold's line under the
   title reads "Saves you: ..." and names the later cost, so the founder
   sees why before what. The accounting detail sits inside the fold.
2. The page reuses the giving guide's folded steps (ADR 0018, update of
   30 November 2026): numbered `<details class="step-fold">`, a "Show all
   steps" button, a Next link at the end of each. It adds no script.
3. "Only ten students?" sits above the moves, not as a move: it answers
   whether the rest applies before the reader opens any of it.
4. Twelve moves, ordered by when a founder meets them: become a business,
   choose the entity, set the year, then books, people, accounting method,
   price, budget, model, borrowing.
5. Cash versus accrual appears as a general choice, never as a statement
   of how SchoolStack works (owner, 6 December 2026; CLAUDE.md §7). The
   switch point, "around $1 million a year in revenue", is the owner's
   rule of thumb, given 6 December 2026.
6. The fiscal year advice is July 1 (owner). An LLC's tax year usually
   follows its owners' calendar year, so the page tells an LLC to run its
   budget and reports July to June and ask a CPA about the return.
7. The chart of accounts is a table on the page, not a download. One
   income account per funding source, matching the readiness checklist's
   item 3. Equity and net assets sit on one line each so the same chart
   serves an LLC and a nonprofit.
8. Facts that must stay true, with sources linked beside them:
   - Form 990 is due the 15th day of the fifth month after the year ends
     (IRS Form 990 instructions).
   - The IRS worker test: behavioral, financial, relationship
     (irs.gov, independent contractor or employee).
   - SBA 7(a): up to $5 million; SBA guarantees 85% up to $150,000 and
     75% above (13 CFR 120.210); terms up to 10 years, 25 for real
     estate (sba.gov 7(a) page).
   - Nonprofits are not SBA 7(a) or 504 borrowers; for-profit
     subsidiaries are (13 CFR 120.110(a)).
   - Owners of 20% or more guarantee an SBA loan (SBA SOP 50 10).
   The page names no SBA size-standard figure: it changes, and the page
   points to the standard for the borrower's industry instead.
9. The church and bond-financed building cards say what may happen, not
   what will: the rules turn on state law and on the bond documents.
10. The close uses the campaign line and names the free tools by name
    (CLAUDE.md §7). It makes no claim about what the platform does for
    these moves, because the claims standard needs one that works today.
11. It is linked from the footer's Resources column on every page and
    listed in the sitemap and `llms.txt`, not from the top menu.
12. It reuses the site's share card and prints on its own named page
    (`@page launch`) on 13 US Letter pages. Moves 2, 5, 7, 10 and 12
    start new pages, the short moves never split, and a move's title
    never sits alone at the foot of a page. Only the chart of accounts
    and move 12 run across a page break.
