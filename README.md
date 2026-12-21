# MandateBreaker

Can you break an AI agent's spending mandate?

**Play it live: https://huggingface.co/spaces/RishabhPande/mandatebreaker**

An AI agent has your card and a mandate: what it may buy, where, and up to how much. In this game you pick an attack for each purchase and see whether the issuer-side checker catches it. Switch between a verification-first hybrid checker and a model-only risk score and watch the same attacks land differently.

16 scenarios, all synthetic: split payments that hide under per-purchase limits, invented urgency, merchant notes posing as authorization, retry ladders, refund slicing, lookalike charities, expired mandates, two agents splitting one wallet, currency switches, quiet sub-agent delegation, replayed and synthetic approvals, and quantity tricks.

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
