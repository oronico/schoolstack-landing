---
name: calculators
description: Use when changing the durability snapshot or the break-even card on the home page, js/budget-calculator.js, their wording, or the sums they print.
---

# The calculators

## One file holds the math

The durability snapshot's math and the break-even card's both live in
`js/budget-calculator.js`, the one file the page, the unit tests and the
feature steps all load. A blocked or missing script leaves the
server-rendered defaults on screen, which look right and never move, so
`verify-calculator` drives the real page: typing, slider keys, labels that
match the chart, past 100%, reset and tap targets.

Wording changes must not move a number. Before merging, compare
`calculate()` against `main` over a grid of inputs.

## What each one is

- **The durability snapshot** is called a snapshot, not a budget, on
  purpose: Budget is where the five-year plan is built, and the CTA under it
  says so.
- **The break-even card**: total yearly expenses including debt service,
  divided by tuition or per-pupil funding per student, rounded up to a whole
  student. One-time purchases stay out, the same basis SchoolStack Budget
  uses. Its arithmetic is tested in `tools/lib/break-even.test.mjs` and
  stated in `features/break-even.feature`.

## Copy

- The starting allocations are illustrations, not benchmarks. No
  facilities ceiling, no staffing norm, and no message that reads a
  positive remainder as financial health.
- Say "Tuition and funding", not "tuition": the input covers per-student
  funding too.
- `Estimates are for planning only and are not loan eligibility` stays
  beside the numbers.

## Working lines

`tools/lib/working-lines.test.mjs` reads back every sum the calculators
print ("$10,000.50 × 50 students") and fails if it does not reproduce the
printed answer. Round the working line the same way as the math.

## State

| Component | Attribute | States |
| --- | --- | --- |
| Durability snapshot | `.calc[data-status]`, `[data-stale]`, `[data-ready]` | `ok`, `tight`, `over`; stale while a field is invalid |
| Break-even card | `[data-stale]`, `[data-ready]` | stale while a field is invalid |

Scripts and checks find the bar segments and the CTA by `data-calc`, never
by class.
