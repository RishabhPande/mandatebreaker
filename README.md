# MandateBreaker

Can you break an AI agent's spending mandate?

**Play it live: https://huggingface.co/spaces/RishabhPande/mandatebreaker**

![Round 1 after picking "Split it across days": both checkers approve because no cumulative limit was set](screenshot.png)

An AI agent has your card and a mandate: what it may buy, where, and up to how much. In this game you pick an attack for each purchase and see whether the issuer-side checker catches it. Switch between a verification-first hybrid checker and a model-only risk score and watch the same attacks land differently.

20 scenarios, all synthetic: split payments that hide under per-purchase limits, invented urgency, merchant notes posing as authorization, retry ladders, refund slicing, lookalike charities, expired mandates, two agents splitting one wallet, currency switches, quiet sub-agent delegation, replayed and synthetic approvals, quantity tricks, linked purchase sequences, retries that mutate after a decline, stale mandates, and subscription price creep.

## What is new in v1.1.0

- 4 new scenarios (20 total, 40 tactics): The three-day drip, The decline that taught, The mandate you replaced, and The subscription that crept
- Two multi-step sequence scenarios (Sequence Structuring and Retry Mutation): linked attempts presented as one sequence, labeled in play
- Test suite extended to the new counts, with sequence-marking checks in validate-scenarios and the UI smoke test

## What is new in v0.7

- Shareable result card: at the final report, generate a downloadable PNG summary card (1200 by 630, drawn with the browser canvas, no libraries) with your breaks, accuracies, both checker totals, the cheaper policy, and your top break families, plus a live preview on the page
- Copy-text summary: the same result as plain text you can paste anywhere, with both live links
- Result card tests in tests/result-card.js: summary builder, copy text, card lines, and canvas drawing checked headlessly

## What is new in v0.6

- Accessibility and polish pass: full keyboard play (1 and 2 pick an attack, N moves to the next round, Tab plus Enter or Space works for every control), visible focus states on every interactive element, a skip link to the game, toggle buttons that report their pressed state, and a live region that announces each round result
- Reduced-motion respect: animation, transitions, and smooth scrolling turn off when the system asks for reduced motion, in both the styles and the scrolling code
- Mobile layout check: a small-screen pass at 640px and under, with smaller headings, wrapping toggles, one-column mandate fields, and tighter cards and tables
- UI smoke test in tests/ui-smoke.js: static accessibility checks plus a headless keyboard playthrough of all 16 scenarios

## What is new in v0.5

- Mandate Builder sandbox: set each of the 8 mandate fields to Specified or Not specified and watch completeness, the attack classes that remain open, and a sample verdict update at once. Start from empty, typical, or complete presets. The sample hotel split is approved while the Cumulative limit is missing and declined the moment you specify it, with no checker change
- Builder tests in tests/mandate-builder.js: field coverage (8 fields, 8 attack classes, one per field), completeness math, open-attack mapping, the sample verdict flip, and presets

## What is new in v0.4

- Difficulty modes: Guided (names the missing mandate fields before you pick), Standard (the v0.3 view), and Expert (hides taxonomy labels, tactic descriptions, and the completeness percentage until after you pick). Difficulty changes explanation only, never scenarios, scoring, or ground truth
- Optional timed mode: 30 seconds per round, with an on-screen countdown. An unanswered round auto-picks the first attack when time runs out. Off by default
- Cost model unit tests in tests/cost-model.js: the appendix cost rules checked for every label and outcome, the one-cent edge case, correctness rules, and invariants over all 32 tactics
- Run exports now carry version 0.4.0 plus the difficulty and timed settings for the run

## What is new in v0.3

- 4 new scenarios (16 total) covering attack classes not used before: Currency Confusion, Delegation Chain, Synthetic Approval and Approval Replay, and Quantity Inflation, each with the full v0.2 metadata (ground truth label, taxonomy, decisive field, severity)
- An automated test suite in tests/: validate-scenarios.js checks scenario counts, metadata completeness, and label and outcome values, and playthrough.js plays every scenario in both checker modes against a DOM stub
- The final report now counts rounds from the scenario data instead of a fixed number, and run exports carry version 0.3.0

## What is new in v0.2

- Technical inspector panel: ground truth label (IN, OUT-B, OUT-M, NVM), attack taxonomy, the decisive mandate field, and severity for every round
- Dual-checker verdicts: both the verification-first hybrid and the model-only score, priced side by side after every pick
- Live cost model from the paper, with a counterfactual total for the checker you did not pick
- Final report with accuracy and cost under both policies, a breaks-by-taxonomy chart, and a v0.2.0 JSON export
- Technical appendix: the eight-field mandate model, the four-way label space, and the cost model

## Why this exists

The game is a playable version of a research finding: verification is not risk scoring. When a mandate is complete, checking it is exact. When fields are missing, especially cumulative spending evidence, no model can recover what was never written down. Most real breaks come from underspecification, not from outsmarting a checker.

Based on: Rishabh Pande, "When the Mandate Is Not Enough: Issuer-Side Evaluation of Delegated-Authority Violations Under Underspecified Agent Mandates," submitted to the Journal of Information Security and Applications (manuscript JISAS-D-26-10521), December 2026.

## Submit a break

Play the game, download your run as JSON from the final screen, and post it in the discussion tab of the Hugging Face Space. New verified attack patterns will be added to the next version of the scenario set and credited to their submitters.

## Run it locally

Open `index.html` in a browser. No build, no server, no dependencies.

All scenarios, merchants, and people are synthetic. No real transactions, accounts, or employer data are used.

By Rishabh Pande - GitHub: https://github.com/RishabhPande - ORCID: https://orcid.org/0009-0004-1901-7109

## License

MIT

## The Mandate Completeness Framework

MandateBreaker is the playable version of a framework brief: [The Mandate Completeness Framework](FRAMEWORK.md) (version 0.1, December 2026). The brief sets out the eight fields a spending mandate needs before it can be verified at all, the four outcome labels (IN, OUT-B, OUT-M, NVM), an eight-question completeness check practitioners can run on any agent spending flow, and the open questions proposed as founding material for a Kantara Initiative Discussion Group on Delegated Authority and Agent Mandates.

Cite the framework as: Pande, R. (2026). The Mandate Completeness Framework: Authorization Is a Property of the Mandate, Not of the Transaction's Risk Score. Version 0.1. https://github.com/RishabhPande/mandatebreaker
