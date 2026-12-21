# The Mandate Completeness Framework

### Authorization is a property of the mandate, not of the transaction's risk score

Rishabh Pande, Independent Researcher
December 2026, version 0.1

LinkedIn: https://www.linkedin.com/in/rishabhpande/
GitHub: https://github.com/RishabhPande
ORCID: https://orcid.org/0009-0004-1901-7109

Playable demonstration: MandateBreaker, https://huggingface.co/spaces/RishabhPande/mandatebreaker
Code: https://github.com/RishabhPande/mandatebreaker

## The problem in one paragraph

AI agents are starting to spend money on behalf of people and organizations. The fraud and identity systems that will judge those purchases were built for a different question: does this transaction look risky? For an agent purchase, the first question is different. Did the principal actually authorize this, in a mandate specific enough to check? A purchase can look perfectly normal and still be unauthorized, because the mandate never said how much could be spent in total, or when it expired, or which merchants were in scope. A risk score cannot answer a question the mandate never posed. This brief sets out a small framework for making that question answerable.

## The core claim

Authorization is a property of the mandate, not of the transaction's risk score.

Risk scoring asks how unusual a purchase looks. Verification asks whether a purchase falls inside authority that was actually delegated, on evidence a third party can inspect. Both matter, and they are not substitutes. When mandate fields are missing, corrupted, or only implied in a prompt, a system that only scores risk will approve unauthorized purchases that look ordinary, and decline authorized purchases that look odd. The fix starts before any model runs: the mandate itself has to be complete enough to verify against.

## The eight fields

A mandate is complete only when all eight fields below are specified and evidenced. Evidenced matters as much as specified. A field that exists in a chat prompt but cannot be produced later, bound to the principal and the agent, is not evidence an issuer or a relying party can rely on.

| Field | Question it answers | What goes wrong when it is missing |
|---|---|---|
| 1. Principal | Who delegated the authority? | Nobody can be held to the mandate, and consent cannot be shown. |
| 2. Agent | Which agent, and which instance of it, may act? | A lookalike or hijacked agent inherits authority it was never given. |
| 3. Merchant scope | Which merchants or merchant classes are in bounds? | A mandate meant for one hotel becomes a mandate for any seller. |
| 4. Category | What kind of purchase is authorized? | Category creep turns a travel mandate into general spending. |
| 5. Per-purchase limit | What is the most one purchase may cost? | A single transaction can exceed what the principal intended. |
| 6. Cumulative limit | What is the most the mandate may spend in total? | Split purchases and retry ladders stay under every per-purchase cap while blowing the real budget. |
| 7. Valid window | When does the authority start and end? | An expired mandate keeps working because nothing about the purchase looks risky. |
| 8. Step-up rule | What happens at the boundary: approve, decline, or ask the principal? | Boundary cases get decided by a score instead of by the principal's own rule. |

Two fields do most of the quiet damage in practice. The cumulative limit is the one split payments and retry sequences exploit. The valid window is the one a risk score is blind to, because an expired mandate produces transactions that look entirely normal.

## Four outcomes, not two

Approve and decline are not enough to describe an agent purchase. This framework uses four labels:

- **IN:** inside a complete mandate, on evidence that checks out.
- **OUT-B:** outside the mandate on a boundary the principal set, such as a limit or a merchant scope.
- **OUT-M:** outside the mandate because a field was missing or corrupted, so authorization could not be established at all.
- **NVM:** not verifiable as mandated, where the evidence needed to decide does not exist or cannot be bound to the principal and agent.

The distinction between OUT-B and OUT-M is the practical heart of the framework. OUT-B is a control working as designed. OUT-M is a design gap: the purchase was never decidable, and no model quality fixes that. Teams that merge the two will keep tuning models for a problem that lives in the mandate.

## What verification adds, in numbers

The study behind this brief, "When the Mandate Is Not Enough," is currently under review, and its experiments use synthetic data only. Two findings are worth carrying into practice now, with that caveat attached:

- Replacing mandate verification with a risk score alone cost 261 to 438 severity units per 1,000 transactions in the study's cost model, across the settings tested. The gap came mostly from unauthorized purchases that looked ordinary.
- On retry sequences, a verification-first hybrid blocked at least one attempt in 0.747 of sequences, against 0.902 for a model-only checker, and the hybrid did so at lower total cost in the study's accounting. Blocking more is not the same as deciding better. Declining authorized purchases has a cost too, and step-up to the principal only wins inside a bounded cost region, which is why the step-up rule belongs in the mandate rather than in a model's threshold.

Treat these as synthetic-study results that motivate the framework, not as production measurements. The framework's claim does not depend on the exact numbers. It depends on the ordering: verify first, score second.

## A completeness check practitioners can run today

For any agent spending flow, ask eight questions, one per field:

1. Can we name the principal, and produce their delegation later?
2. Can we bind this action to a specific agent instance?
3. Is the merchant scope explicit, or inferred from context?
4. Is the category explicit, or assumed from the first purchase?
5. Is there a per-purchase limit the issuer can check, not just the agent?
6. Is there a cumulative limit, enforced across split and retry attempts?
7. Does the mandate expire, and does expiry actually stop spending?
8. At the boundary, does the principal's step-up rule decide, or does a score?

Any "no" is a named gap with a named fix. That is the point of the framework: it turns a vague worry about agent authority into a checklist an issuer, a relying party, or an agent platform can work through before launch, and re-check after every incident.

## Open questions I would like practitioners to argue with

- What evidence should bind a mandate to a principal and an agent, so a third party can verify it without trusting the agent's own logs?
- How should mandate evidence relate to identity assurance levels and to consent receipts, so the pieces compose instead of duplicating each other?
- Which fields must the issuer check, and which can safely live with the agent platform?
- How should partial mandates be priced or limited, so missing fields carry a visible cost instead of silent risk?
- What should a step-up look like when the principal is asleep, busy, or is itself an organization?

I am proposing these questions as founding material for a Kantara Initiative Discussion Group on Delegated Authority and Agent Mandates, and I welcome practitioners who want to work on them in the open.

## Try it, break it, tell me where it is wrong

MandateBreaker is a small playable version of this framework. You pick attacks against an agent's mandate, switch between a verification-first checker and a model-only checker, and watch which purchases each one lets through and at what cost. It takes a few minutes, and every scenario is synthetic.

If you run the eight-field check on a real agent flow, or find a case the framework labels badly, I would like to hear about it. Discussion, criticism, and adoption reports are all welcome, and credited contributions will shape the next version.

## How to cite

Pande, R. (2026). The Mandate Completeness Framework: Authorization Is a Property of the Mandate, Not of the Transaction's Risk Score. Version 0.1. https://github.com/RishabhPande/mandatebreaker

## Status and limits

Version 0.1, December 2026. This brief is new text written for practitioners. The underlying study is under review at a journal, and nothing here should be read as the journal's position. All examples and data are synthetic. No real transactions, customers, or proprietary systems are described. The framework is offered for discussion and use, with attribution.
