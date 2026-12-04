# 0020. Google Analytics and the cookie choice

Status: accepted. Recorded 3 December 2026.

## Context

The owner asked for Google Analytics on every SchoolStack site, in one
property, with a cookie banner and a rewritten privacy policy (3 December
2026). Budget already reported to GA4 behind an opt-in banner. Until then
this site set no cookies and its CSP allowed no outside origin.

## Decisions

1. One property: Budget's, `G-BYCDHVP29R`. GA4 sets its `_ga` cookies on
   the parent domain, `.schoolstack.ai`, so a visitor who moves from here to
   budget.schoolstack.ai and has accepted on both counts as one person with
   no cross-domain linker. Each site still asks on its own, because each
   keeps the choice in its own origin's `localStorage`.
2. Opt-in, as Budget is. `js/consent.js` loads `gtag.js` only after Accept,
   never before, so a visitor who declines or ignores the banner makes no
   request to Google at all. The choice is stored under `cookie_consent`,
   the key Budget uses.
3. The tag runs only when the host is exactly `schoolstack.ai`
   (`collectsOn`). `_redirects` sends `www` to the apex, deploy previews run
   on `netlify.app`, and the checks run on `127.0.0.1`; none of them should
   report into the production property.
4. Decline sets `ga-disable-G-BYCDHVP29R`, which stops a tag already loaded
   on the page, and expires every `_ga` and `_ga_*` cookie on the host and on
   `.schoolstack.ai` (`stopTag`). That also clears a cookie Budget set for a
   visitor who accepted there: the latest choice wins.
5. The banner is built by the script rather than written into each page, so
   the nav-and-footer drift check has nothing new to compare, and a browser
   without the script shows nothing and loads nothing. Its state is one
   attribute, `#cookie-consent[data-state]`, moved only by `next()` over the
   `ON` table, the shape of the early list form (CLAUDE.md section 8).
   A choice made in another tab arrives as `ACCEPTED_ELSEWHERE` or
   `DECLINED_ELSEWHERE` from the window's `storage` event, so a visitor who
   declines on the privacy page in one tab stops collection in every open
   tab, not only the one they clicked in (Codex, PR #150). Those two events
   change the state but never write the choice back.
6. The pattern is borrowed (CLAUDE.md section 6). orestbida/cookieconsent
   and Klaro both load the tracked script only after consent, clear its
   cookies on refusal, and offer a link that reopens the choice. Budget's
   `CookieConsent.tsx` does the same in React. This follows them without the
   package: the repo takes no runtime dependency, and the whole job is under
   two hundred lines.
7. `css/consent.css` uses literal brand colours, not tokens, because it is
   loaded by both `css/site.css` pages and Enrollment Audit, whose
   stylesheet names its tokens differently. The banner is always the ink
   panel, so it reads the same in Enrollment Audit's dark theme.
8. The banner sits at `z-index: 90`, under the nav's 100, so an open phone
   menu draws over it. At 300 it hid the menu's last link on a 500px-tall
   screen and `verify-render` failed.
9. The CSP names the hosts Google's GA4 guide lists:
   `https://*.googletagmanager.com` for scripts, images and requests, and
   `https://*.google-analytics.com` and `https://*.analytics.google.com` for
   images and requests. `cspFaults()` still fails a bare `*`.
10. The site loads Tag Manager, not GA4 directly (owner, 4 December 2026).
    `js/consent.js` loads container `GTM-PNCLBJ6B` after Accept and
    configures no GA4 tag itself; the container holds schoolstack.ai's own
    GA4 tag, `G-NG2BR715FQ`. This replaces decision 1: schoolstack.ai no
    longer shares Budget's property, at the owner's request, and decision 4
    now names `G-NG2BR715FQ`. The shared `_ga` cookie on `.schoolstack.ai`
    still lets each property see a returning visitor as one person. Setting
    the tag in both places would count every visit twice. Decline sets
    `ga-disable-G-NG2BR715FQ`, the ID of the GA4 tag in the container,
    because a GA4 tag honours that switch however it was loaded.
    The CSP is unchanged, so a tag added to the container from any vendor
    but Google is blocked in the browser until `_headers`, `privacy.html`
    and this ADR say otherwise.
