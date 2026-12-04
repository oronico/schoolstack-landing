---
name: enrollment-audit
description: Use when touching Enrollment Audit (enrollment/index.html, css/enrollment.css, js/enrollment-audit.js): its scoring, seat math, saved files, storage keys, styles or touch targets.
---

# Enrollment Audit

Enrollment Audit, served at `/enrollment/`, is a stand-alone tool with its
own masthead, stylesheet and small footer. It does not share the site nav
and footer, but it meets every other rule: the brand faces through
`--font-display` and `--font-body`, no outside origins but Google Analytics
after Accept, the cookie banner, `/go/` routes for
tool links, the planning-only disclaimer, and the content, render and
accessibility checks (`TOOL_PAGES` in `verify-content`). Its five stage
colours and answer colours carry meaning, so it keeps its own styles. Its
type steps match the site's.

## Math lives in one file, with tests

Scoring, the plan, the seat math and saved files live in
`js/enrollment-audit.js`, loaded by the page and by
`tools/lib/enrollment-audit.test.mjs`. The page's own script only draws and
saves. A change to any of them goes in that file with a test beside it.
One test opens a saved file written out by hand. Never edit it to make a
change pass: visitors keep those files.

## Saved names never change

- The tool was once called Enrollment Path. The browser storage key
  (`ss-enrollment-path-v2`) and the saved-file tag
  (`schoolstack-enrollment-path`) keep the old name, so older saves still
  open. Do not change them.
- Grades are stored by id (`prek`, `k-2`, `3-5`, `6-8`, `9-12`), never by
  label, so a label can be reworded without losing a saved choice. Older
  saves are read through `OLD_GRADE_LABELS`, frozen at the words they used;
  do not edit it when a label changes.

## Data stays in the browser

Answers are saved in the visitor's browser (localStorage) and nothing is
sent. The share-your-numbers block posts to an Airtable form and is off
(`SHARE_ENABLED=false`). Turning it on needs the owner's approval, a
matching change to `privacy.html` and to the tool's footer line.

## Touch screens

On a touch screen, controls are at least 44px tall and fields use 16px text,
from one `(pointer: coarse)` block. `verify-a11y` opens the page at 390px as
a touch screen and fails anything smaller. Keep that block whole.

## Where it is linked

The main nav, the phone menu, the footer's Resources column, its own ink
band on the home page after the calculator (with a real screenshot of the
example audit's scorecard), and a link under the break-even result. Its logo
file is kept for later use.
