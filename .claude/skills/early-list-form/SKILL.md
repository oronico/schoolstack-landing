---
name: early-list-form
description: Use when changing the early list (early-access) form, js/signup.js, its fields, its submit states or its thank-you and error panels.
---

# The early list form

## Netlify Forms

The form is Netlify Forms with `name="early-access"`, and its section id is
`#early-access`. Do not rename either: a rename creates a second form in the
dashboard and orphans the first one's notifications. Netlify reads the
field list off the deployed HTML, so a new `<input name>` becomes a stored
column on the next deploy. Submissions live in the Netlify dashboard.

A new field also needs a line in `privacy.html`, in the list marked
`data-form="early-access"` (`data-field`). `verify-content` fails a field
the list does not name.

Do not add a third-party form handler or a second sign-up form without the
owner. Whatever tool sends the emails gets the addresses by export, and
`privacy.html` must name that tool first.

## State

`#signup[data-state]` holds the state:

| From | Event | To |
| --- | --- | --- |
| `idle` | SUBMIT | `submitting` |
| `submitting` | SUCCEED | `submitted` |
| `submitting` | FAIL | `failed` |
| `failed` | SUBMIT | `submitting` |

The form shows exactly what `VIEW[state]` says. `ON[state]` lists the events
each state answers; `send()` ignores any other, which stops a second Enter
press while a request is out. The shape follows xstate/fsm, which ignores
an unknown event rather than throwing. No library is loaded.

The form, the error and the thank-you panel are shown and hidden with the
`hidden` attribute, so the page shows the right one without the stylesheet.
The form does not carry `aria-busy`: it would hold back the button's
"Submitting..." label, the one change a visitor should hear.

`verify-form` drives all four outcomes; `features/signup.feature` states
them.
