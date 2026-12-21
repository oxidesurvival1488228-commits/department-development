# План полной реализации и приёмки

Все направления включены в первый релиз. Последовательность ниже — порядок инженерной реализации и тестирования, а не исключение модулей из релиза.

1. Platform foundation: PostgreSQL, migrations, auth, sessions, OAuth, MFA, RBAC, audit, storage, backups.
2. Marketplace core: prefix manager, categories, search, product publishing, moderation, creator profiles, versioning, licenses.
3. Commerce: basket, orders, payment review, refunds, coupon compatibility, commissions, immutable accounting.
4. Community and Identity: profiles, XP, levels, forum, reactions, support tickets, moderation and notifications.
5. Partners and Promotion: referral attribution, partner tiers, dashboards, knowledge base, anti-fraud, owner campaign controls.
6. D-C and Exchange: ledger, inventory, reservations, item transfers, trade workflow and financial restrictions.
7. Admin and Owner: permission manager, protected owner controls, audit, financial center, backup, maintenance.
8. Remaining ecosystem: academy, labs, free zone, jobs, events, showcase, news, gallery, bug bounty, API, request center.
9. QA/release: unit, integration, E2E, accessibility, mobile, performance, threat model, security review, backup restore, staging, production.

Acceptance criteria for each module: documented permissions, server-side validation, audit coverage, tests, failure handling, migration plan and user-facing Russian copy.
