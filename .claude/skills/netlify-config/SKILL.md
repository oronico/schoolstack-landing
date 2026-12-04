---
name: netlify-config
description: Use when editing _headers, _redirects, robots.txt or llms.txt, adding a /go/ link, or adding a top-level file or folder that is not a page or an asset.
---

# Netlify config

## Headers

`_headers` carries the CSP and cache rules. It allows no outside origin
but Google Tag Manager and Google Analytics: `*.googletagmanager.com` for
the scripts, and
`*.google-analytics.com` and `*.analytics.google.com` for its requests
(ADR 0020).
The CSP is applied at the Netlify edge, so neither local development nor
the diff shows it blocking the site's own files. After any change, run
`node tools/verify-headers.mjs`.

## Redirects

- `www` is canonicalised to the apex.
- Tool links go through `/go/*`, and those rules are **302 on purpose**. A
  301 is cached by the browser, so only the first click per person would
  reach the CDN, and Netlify Analytics counts clicks from CDN logs.
  `verify-content` fails a `/go/` rule that is not a 302, and
  `verify-render` fails a `/go/` link with no rule.
- `/go/lending-lab` and `/go/screener` stay although nothing links them:
  links already shared must keep working. They are the only rules allowed
  to have no link on the site.

## Repo files are not served

Netlify publishes the repo root. `_redirects` forces the repo's own files
(`CLAUDE.md`, `docs/`, `tools/`, `.claude/` and the rest) to `404.html`
with `404!`. A new top-level file or folder that is not a page or an asset
needs a line there too.

## llms.txt

Describes the site for AI tools, in the llmstxt.org format. It links the
tools by their own domains, never `/go/`, so a crawler is not counted as a
click. Keep its facts in step with section 7 of CLAUDE.md.
