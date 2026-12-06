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

## Update, 6 December 2026: search and the why band

The owner asked for strong SEO and for the page to say why SchoolStack
does this: small schools are small businesses, and SchoolStack's focus
is business skills for K-12 founders, beside communities such as the
National Microschooling Center and the VELA Education Fund.

1. A "Small schools are small businesses" band sits between the hero and
   the moves. It names the two organizations with links to their sites,
   as communities, not partners. The links could not be opened from the
   build sandbox; a person checks them before merge (CLAUDE.md §6).
2. The title, description and share text lead with "how to start a
   school", the words founders search for. The H1 keeps the founder
   voice; the label above it carries the search phrase.
3. The JSON-LD is one graph: Article, BreadcrumbList and FAQPage. Each
   question is one a founder searches, its answer is the page's own
   wording, and its `@id` is the anchor of the section that answers it.
   A unit test fails if a question points at an id the page lacks. Google
   shows FAQ rich results only for a few kinds of site, so the graph is
   for search and answer engines reading the page, not for a rich result.
4. Moves 2, 3, 4, 9 and 10 open with the question they answer, and move
   12's subheads are the questions, so a search snippet can quote the
   answer that follows.
5. The page has its own share card, `og-launch.png`, from
   `tools/og-launch.html` in the giving card's design (ADR 0015).
6. The readiness checklist (item 3) and the giving guide (step 1) link to
   the matching moves, with anchor text that names the topic.

## Update, 6 December 2026: the owner's lines

The owner set lines for a healthy school business on 6 December 2026 and
asked that the guide use only the lines she set, not those still
proposed.

1. Move 10 carries a table of her lines: staffing typically 60% of
   revenue; facility (rent, utilities, shared upkeep charges and property
   taxes) 15% the target and 20% the ceiling; net income 10% or more;
   days of cash on hand 30 the floor, 45 the target, 60 very good; and a
   living wage for the founder from day one, shown as a goal she may
   adopt, not a line she is held to.
2. Move 10 puts the founder in the people line of the budget, which
   follows from paying her as staff.
3. Move 9 counts only students who pay in full toward break-even (owner).
4. Move 12 is "Before you borrow", the owner's name for the check. It
   shows debt service coverage (1.10x minimum, 1.15x workable, 1.20x
   ideal) and 30 days of cash after the loan closes (owner), with the
   planning-only line beside them. The page never says a school is ready
   for a loan; each lender sets its own terms.
5. Each line is shown as a number and a line, never a grade (owner: "a
   measure below its line is something to work on").
6. Lines the owner has not yet accepted stay off the page: counting
   part-pay students, the stress test, what a loan should buy, and the
   names of the stages.
7. The FAQ graph gains two questions, `#lines` and `#coverage`, each
   pointing at its table.
