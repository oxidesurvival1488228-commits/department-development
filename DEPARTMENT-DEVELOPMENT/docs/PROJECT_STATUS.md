# Статус DEPARTMENT DEVELOPMENT V1

## Подтверждено в ветке feature/department-v1-liquid-glass
- Next.js App Router, React, TypeScript, Prisma и PostgreSQL schema.
- Новая адаптивная главная страница Dark Premium / Liquid Glass.
- Четыре темы интерфейса: DEPARTMENT, DARK, BLACK, WHITE; выбор хранится в браузере.
- Анимация переходов между страницами с поддержкой prefers-reduced-motion.
- Каталог, аккаунт, регистрация и вход по email/паролю.
- Google OAuth callback и стартовый маршрут реализованы; вход через Google требует GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET в окружении.
- Страница вакансий: публикация на модерацию, просмотр опубликованных вакансий и отклики.
- Форум: страницы обсуждений и ответы авторизованных пользователей.
- Административная модерация вакансий и товаров, inbox поддержки, обзор метрик; доступ проверяется серверными ролями.
- Базовая схема RBAC, audit log, финансовый ledger и модели партнёрской программы.
- CI: Prisma validation, TypeScript, тесты и production build успешно прошли на коммите aeee3d13e86a0db8c643b0150c6005ad7c8d9954.
- Preview Vercel для этого коммита имеет состояние READY.

## Не считать завершённым
- Подключение и проверка production PostgreSQL, выполнение миграций и создание владельца в реальной БД.
- Google OAuth в работающем окружении до настройки OAuth credentials.
- Полноценные кабинеты партнёров, комиссии и реферальные выплаты.
- Полный маркетплейс: checkout, платежи, возвраты, лицензии и защищённая выдача файлов.
- Wallet / Exchange: реальные операции, лимиты, reconciliation и финансовые проверки.
- Полный Owner Control Center, управление ролями и индивидуальными разрешениями.
- 2FA/passkeys, E2E, нагрузочные и независимые security-тесты.
- Реальные платежи и выплаты без провайдера, юридической проверки и соответствующей инфраструктуры.

Это рабочая развиваемая V1-сборка, но не коммерческий production-релиз. Все внешние секреты и доступы должны задаваться владельцем в защищённых настройках, не в чате.


## Owner onboarding and visual refresh
- Reserved owner identity is stored as a sensitive Preview environment variable in Vercel; it is not committed to the public repository.
- Owner privileges are assigned only after Google reports the exact email as verified.
- First verified owner OAuth sign-in routes to a protected creator welcome animation.
- The account page shows Owner Control Center when THE_CREATOR is present.
- Homepage hero lazy-loads ShaderGradient on React Three Fiber v9; the welcome scene uses Paper MeshGradient and LiquidMetal monogram shaders.
- CSS liquid-glass surfaces remain the cross-browser, reduced-motion-safe baseline. The original dashersw/liquid-glass-js demo captures the whole page with html2canvas and maintains WebGL render loops; it was not mounted globally because that would add avoidable capture cost and lifecycle risk in this Next.js app.
- Google OAuth client credentials are not currently present in the Vercel project. Add them privately using `docs/OWNER_AUTO_ACCESS.md` before attempting owner login.

## V1 content and owner-finance pass (2026-12-21)

- Account UI now presents email + password only; Google OAuth is optional dormant code and is not required for sign-in.
- Creator role bootstrap is documented through the protected GitHub Actions workflow. The designated email is configured in Vercel as a sensitive environment variable; the role is not granted from a client-submitted email.
- Partner landing page now explains referral profile creation, attribution, program workflow, anti-abuse rules, and the current limitation that real commissions await a verified payment flow.
- The module directory now links to dedicated pages for Academy, Labs, Free Zone, Events, Showcase, News, Gallery, Bug Bounty, API, Exchange, Custom Development, and Promotion Center.
- Global footer includes creator contact channels: VK @leaders and Discord username kirill23092014.
- Owner D-C control supports credit/debit by account email or username, immutable ledger entries, audit records, insufficient-balance checks, account-level transaction locking, and client/server idempotency keys.
- Member wallet totals now aggregate the full ledger; the activity list remains capped to the latest 100 entries.
- `/owner` now enforces THE_CREATOR at the page boundary and exposes owner wallet controls.
- Vercel Preview build for commit `3ff382604941bd82d026f23c510334204bdd6186` completed READY; CI run `50818045309` completed successfully. A later Preview build is running for the final idempotency and lint cleanup commit.
- New module information pages are content-complete but do not imply unavailable integrations: API keys, event registration, file uploads, live news CMS, external payouts, and D-C cash exchange remain unconnected until their respective services and workflows are implemented.
- Production domain and the legacy Vercel project remain untouched.