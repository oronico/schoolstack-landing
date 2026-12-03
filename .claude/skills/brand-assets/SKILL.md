---
name: brand-assets
description: Use when adding or changing logos, icons, favicons, the mark, the link-preview card, inline SVG icons, or any file in /assets or /images.
---

# Brand assets

## The mark

Three stacked bars on an off-white ground (`#FAF9F7`), left-aligned, tight
gaps, filling about 80% of the box. The geometry is copied from Budget's
favicon so the products read as one family; the numbers live in
`tools/build-images.mjs` and stay in sync with Space and Budget. The 16px
and 32px tab icons are drawn on whole pixels so the bars stay sharp
(ADR 0015). SchoolStack is the parent brand, so it carries all three
founding hues.

## The wordmark

Owner-supplied artwork, outlined paths in
`assets/logos/schoolstack-logo.<hash>.svg`, with a white-on-navy twin for
the footer. The site loads no font for it. Its bars are tighter and longer
than the icon geometry; the icons keep the family geometry until the owner
says otherwise.

The horizontal logo shows at one size, `--logo-h` (32px tall, 203px wide),
in the nav, the footer and Enrollment Audit's masthead: the design kit's
minimum is 200px wide. Only the nav may narrow it, on screens under 360px.

## Product logos

The kit's lockups: the wordmark in navy, the product name under it in the
product's dark shade, bars in its three shades (`products` in Space's
`shared/design-tokens.json`). Space and Budget come from their repos.
Access was outlined from the kit's Montserrat ExtraBold at 100 units, ink
top-left at (400, 197), with kerning. If Access's repo gains its own file,
use that instead.

## Icons

Every inline icon follows section G of the suite design system: 16, 20 or
24px beside text, 32 or 48px for an illustration, square, a 2px stroke with
round caps and joins (Lucide's), and level with its text. `verify-render`
measures them.

## Names and versions

- A file in `/assets` is named for its content hash (first 8 hex digits of
  its sha256). `_headers` caches `/assets/*` for a year as immutable, so an
  edited file must take a new name.
- The icons, the link-preview card and the images in `/images` keep fixed
  names and carry `?v=` with the same 8-digit hash. Run
  `node tools/stamp-versions.mjs` after replacing one; never type a version.

## Building

`node tools/build-images.mjs` regenerates the icons and the share card and
exits non-zero if the brand fonts did not load. Never ship a card rendered
in a fallback face.

Never invent a product screenshot.
