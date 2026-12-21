# Changelog

All notable changes to MandateBreaker. Versions follow the daily upgrade series.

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
