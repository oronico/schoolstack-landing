# 0021. The holiday card

Status: accepted. Recorded 5 December 2026, when `holiday.html` was added
(owner request: a digital holiday card from SchoolStack, emailed out, with
movement and pizzazz).

## Context

Two holiday cards the owner emails as links (owner, 5 December 2026: "one
card for schools and one card for colleagues"): `holiday.html` at
`/holiday` for school leaders, and `holiday-colleagues.html` at
`/holiday/colleagues` for colleagues, partners and funders. They share
`js/holiday.js`, the `.holiday-*` styles and the gift artwork, and the nav and footer of the other pages, and meet
the same checks.

## Decisions

1. The cards differ only in words. The schools card thanks school leaders
   and looks ahead to the platform; the colleagues card thanks colleagues
   who trust parents to choose, and leaves out the founder-facing platform
   line (CLAUDE.md §2, the partner pyramid). Each has its own share image
   and email GIF. Both are reached only from the owner's email: no nav,
   footer, sitemap or `llms.txt` entry, and both carry `noindex`.
2. Four bands: the ink hero, "Yours, free" (the three free tools, as
   the home page's tool cards, closing on the 2027 platform line), "Our
   year" and "Thank you" above the ink footer. The colleagues card asks them to pass the tools on.
   Under the tool cards, "Also from this year" links Enrollment Audit and
   the year-end giving guide (owner, 5 December 2026). The word "free"
   stays with the three tools: CLAUDE.md section 7 keeps it off
   Enrollment Audit. Each of the two carries a 32px line icon (owner, 5
   December 2026): a checked clipboard and a heart.
3. The card arrives in an envelope (owner, 5 December 2026): a paper
   envelope with an accent flap, sealed with the mark. A tap on the seal,
   or six seconds, opens it: the flap folds back, the card slides out and
   the envelope zooms away. Then the hero moves (owner: "no movement, no
   pizzazz").
   Confetti in the mark's three colours, shaped like its bars, bursts from
   the envelope and from the sign-off, on a
   fixed canvas under the nav. A few snowflakes are tiny marks (owner:
   "make it SchoolStack fun").
   Snow falls on a canvas drawn by `js/holiday.js`. The mark's three bars
   drop in and stack into a gift, a bow pops on top, then "Happy holidays"
   pops in word by word. The snow stops when the hero is off screen or
   the tab is hidden.
4. Two owner-approved breaks from the house style, on these pages only:
   - The two hero words are display type up to 7.5rem, above `--step-4`.
     The `h1` stays at `--step-4`; the size sits on `.holiday-word`.
   - The white wordmark shows at about three times `--logo-h` under
     "From all of us at", and the navy wordmark is printed on the envelope
     (owner: "make SchoolStack bigger").
   - The gift is the mark's artwork, so it carries the mark's blue and
     green in the SVG, as the logo does.
5. "Our year" opens on a map of the year's school visits: a silent
   seven-second loop cut from the owner's board film (5 December 2026),
   cropped to the map alone, so no school photo, child or count from the
   film is on the page. It plays only while in view, and holds its last
   frame as a still for `prefers-reduced-motion` and without script.
   Two numbers under it are the owner's counts (5 December 2026),
   used on the cards only: 130 unique school consultation meetings in
   2026, and 30 small schools visited across the country. The
   numbers count up when the band scrolls into view, and the design
   partner line rises in. The page calls nothing a gift (owner, 5 December
   2026): the tools were already free, so the word oversold them. The
   owner cut the "Our favorite things" band the same day.
6. With `prefers-reduced-motion: reduce`, nothing moves: the snow is one
   still frame and the numbers stay put. Without script, the numbers show
   in full.
7. State lives in one attribute per part (CLAUDE.md §8):
   - `#holiday-hero[data-state]`: no attribute in the markup; script sets
     `sealed`, the seal or the timer sets `opening`, then `open`. The hero
     animations run only once it is not `sealed` or `opening`.
   - `#year[data-state]`: `shown`, or `waiting` until it scrolls into view.
8. Email cannot run the page, so `tools/build-holiday-gif.mjs` records the
   hero with Playwright and turns it into `images/holiday-card.gif`
   (600x400, under 2 MB, one per card: `holiday-card.gif` and
   `holiday-card-colleagues.gif`) with ffmpeg. The GIF opens on the finished
   card, because Outlook on the desktop shows only the first frame, then
   replays the envelope opening and the build, and loops. It leaves out
   "Tap the seal to open", which a GIF cannot honor. The email links the GIF to `/holiday`.
   The tool runs by hand, not in CI, and needs Playwright and ffmpeg.
   Neither is a dependency, since adding one needs the owner (CLAUDE.md
   section 3). To run it, install both without saving:
   `npm i --no-save playwright@1.49.1 && npx playwright install chromium`,
   then `node tools/build-holiday-gif.mjs`.
9. The page has its own link-preview card, `og-holiday.png`, built by
   `build-images` from `tools/og-holiday.html` (ADR 0015).
