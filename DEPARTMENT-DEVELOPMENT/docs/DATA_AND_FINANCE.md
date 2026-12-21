# Data and finance invariants

- RUB values are integer kopecks (BigInt in DB); D-C is a separate integer unit.
- Never calculate money with floating point.
- Ledger entries are immutable; corrections are compensating entries.
- Unique idempotency keys and DB transactions prevent duplicate financial postings.
- Order paid status only after trusted provider confirmation/reconciliation or documented manual review.
- A screenshot is not payment confirmation.
- Do not treat D-C as RUB or a bank deposit.
- Do not implement real RUB escrow or automatic seller payouts without an appropriate contracted provider and legal model.
- Persist the commission rate and calculation snapshot on the order at purchase time.
