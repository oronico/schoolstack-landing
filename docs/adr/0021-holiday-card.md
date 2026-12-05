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
2. The card is one `.card` with an accent border on a paper band, so the
   ink footer is the only ink band on the page.
3. The words are founder-facing (CLAUDE.md §2): thanks for the year's work,
   hope for full seats, and the house sign-off "Stay ready." No count, no
   claim and no call to action beyond the footer's.
4. The snowflake is Lucide's, a winter sign rather than one holiday's.
5. The page has its own link-preview card, `og-holiday.png`, built by
   `build-images` from `tools/og-holiday.html` in the site card's design
   (ADR 0015). The same image can go in an email or a post.
