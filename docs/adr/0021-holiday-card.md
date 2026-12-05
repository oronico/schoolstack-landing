# 0021. The holiday card

Status: accepted. Recorded 5 December 2026, when `holiday.html` was added
(owner request: a digital holiday card from SchoolStack).

## Context

`holiday.html`, served at `/holiday`, is a holiday card the owner sends as a
link. It shares the nav and footer with the other pages and meets the same
checks.

## Decisions

1. It is reached only from the link the owner shares: no nav, footer,
   sitemap or `llms.txt` entry. It carries `noindex`, because a seasonal
   greeting is not something a search should land on.
2. Four bands, ink and paper in turn, so no two ink bands touch: an ink
   hero with snowflakes, "Our year" on paper, "Our favorite things" on ink,
   and "Thank you" on paper above the ink footer. The heading stops at
   `--step-4`, the top of the type scale; the snowflakes and the ink ground
   carry the splash.
3. Every line in "Our year" restates something the site already says: the
   one school count, the three free tools, the design partner pilot and
   its QuickBooks rollout, Enrollment Audit and the giving guide. The
   favorites are the house's own words: the founder's payroll question,
   break-even and the campaign line. The words are founder-facing
   (CLAUDE.md §2), and the sign-off is "Stay ready."
4. The snowflake is Lucide's, a winter sign rather than one holiday's.
   The hero keeps two of its six on phones, below the text.
5. The page has its own link-preview card, `og-holiday.png`, built by
   `build-images` from `tools/og-holiday.html` in the site card's design
   (ADR 0015). The same image can go in an email or a post.
