# Проверки

Локально:
```bash
npm install
npm run typecheck
npm test
npm run build
```

Before release add:
- Integration tests against ephemeral PostgreSQL.
- E2E tests for guest/member/creator/moderator/admin/owner.
- Negative authorization tests for every privileged operation.
- Webhook replay/idempotency tests.
- Concurrency tests for order creation, stock/entitlement issuance and ledger posting.
- Upload validation and private download tests.
- Accessibility checks and mobile viewport tests.
- Load tests for catalog/search/checkout.
- Backup restoration drill and incident-response tabletop.
