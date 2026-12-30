# Changelog

All notable changes to MandateBreaker. Versions follow the daily upgrade series.

## v1.1.0 - 2026-12-30

- 4 new scenarios (20 total, 40 tactics): The three-day drip (Sequence Structuring), The decline that taught (Retry Mutation), The mandate you replaced (Stale Mandate), and The subscription that crept (Price Creep), each with the full metadata set (ground truth label, taxonomy, decisive field, severity).
- Two of the new scenarios are multi-step sequences: linked attempts shown as one sequence and labeled in play as "multi-step sequence, linked attempts".
- Tests extended: validate-scenarios expects 20 scenarios and 40 tactics and checks the sequence marking, cost-model invariants run over all 40 tactics, and the UI smoke test checks the sequence label.

## v1.0.0

- Tagged release of everything through v0.7.
- The page header, result card, copy text and run exports now show 1.0.0 (they still said 0.7).
- Tests run on every push and pull request.

## v0.7 - 2026-12-24

- Shareable result card: at the final report, a downloadable PNG summary card (1200 by 630, canvas, no libraries) with breaks, accuracies, both checker totals, the cheaper policy, and top break families, plus a live preview on the page.
- Copy-text summary: the same result as plain text with both live links, via the clipboard API with a fallback, announced in a polite live region.
- Added tests/result-card.js: summary builder, copy text, card lines, and canvas drawing checks after a headless playthrough.
- Run exports carry version 0.7.0.

## v0.6 - 2026-12-23

- Accessibility and polish pass: full keyboard play (1 and 2 pick an attack, N for the next round, Tab plus Enter or Space for every control), visible focus-visible states, a skip link, aria-pressed on all toggle buttons with sync on change, a polite live region for round results, and focus management that moves to the scenario title on render and to the Next button after a pick.
- Reduced-motion respect: a prefers-reduced-motion media query disables smooth scrolling, animation, and transitions, and the scrolling code checks the same preference in JavaScript.
- Mobile layout pass at 640px and under: smaller headings, wrapping toggles, one-column mandate fields, tighter cards and tables.
- Added tests/ui-smoke.js: static accessibility checks plus a headless keyboard playthrough of all 16 scenarios.
- Run exports carry version 0.6.0.

## v0.5 - 2026-12-22

- Mandate Builder sandbox: the player sets the 8 mandate fields themselves (Specified or Not specified, with empty, typical, and complete presets) and immediately sees mandate completeness, which of 8 mapped attack classes remain open, and a sample verdict. The sample hotel split is approved while the Cumulative limit is missing and declined once it is specified, with no checker change.
- Added tests/mandate-builder.js: field coverage (8 fields, 8 attack classes, one per field), completeness math, open-attack mapping, the sample verdict flip on the Cumulative limit only, and presets.
- Run exports carry version 0.5.0.

## v0.4 - 2026-12-22

- Difficulty modes: Guided (names the missing mandate fields before you pick), Standard (the v0.3 view), and Expert (hides taxonomy labels, tactic descriptions, and the completeness percentage until after you pick). Difficulty changes how much explanation is shown up front only; scenarios, cost model, and ground truth are unchanged.
- Optional timed mode: 30 seconds per round with an on-screen countdown, off by default. An unanswered round auto-picks the first attack when time runs out.
- Added tests/cost-model.js: unit tests for the appendix cost model (approve costs for all four labels, pricing for all three outcomes, the one-cent OUT-B edge case, correctness rules, and invariants over all 32 tactics).
- Run exports carry version 0.4.0 plus the difficulty and timed settings, and each logged round records them.

## v0.3 - 2026-12-21

- Added 4 scenarios (16 total): The currency switch, The helpful sub-agent, The voice note approval, and The quantity trick.
- New attack classes: Currency Confusion, Delegation Chain, Synthetic Approval, Approval Replay, and Quantity Inflation, each tactic with label, taxonomy, decisive field, and severity metadata.
- Added tests/validate-scenarios.js: validates scenario counts, metadata completeness, and label and outcome values.
- Added tests/playthrough.js: headless DOM-stub playthrough of all scenarios in both checker modes.
- Final report round counts now come from the scenario data; run exports carry version 0.3.0.

## v0.2 - 2026-12-20

- Technical inspector panel with ground truth label, taxonomy, decisive field, and severity.
- Dual-checker verdicts with a live cost model and counterfactual totals.
- Final report with accuracy and cost under both policies, breaks-by-taxonomy chart, and JSON export.
- Technical appendix: eight-field mandate model, four-way label space, cost model.

## v0.1 - 2026-12-20

- First release: 12-scenario mandate-breaking game, static and self-contained.
