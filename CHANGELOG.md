# Changelog

## 0.2.5 — 2026-12-12

- Avoid scanning every review and rewriting toolbar styles on each timer tick. Test pagination with 50 reviews.

## 0.2.4 — 2026-12-12

- Cancel capture when switching tabs, including a quick switch back.
- Keep the original review in any language. Skip capture if the translation panel lacks the original.
- Add regression tests for both cases.

## 0.2.3 — 2026-12-12

- Prepare the first public MIT-licensed source release.
- Add original icons, privacy policy, public documentation and reproducible allowlisted ZIP packaging.
- Add portable synthetic DOM and background-worker tests and GitHub Actions checks/releases.
- Preserve the tested capture behavior from 0.2.2.

## 0.2.2 — 2026-12-12

- Recognize individual reviews without a `reviews-list` parent.
- Capture immediately when a page contains a single review.

## 0.2.1 — 2026-10-17

- Reveal collapsed original text and preserve inherited text/icon appearance.
- Reject captures when original text has no visible text rectangles or is clipped.

## 0.2.0 — 2026-10-17

- Select reviews through the DOM, temporarily hide unwanted fields, capture a single card and restore the page.

Earlier versions were local prototypes, not public Git releases. Their dates reflect the development chat, not a retroactively recreated Git history.
