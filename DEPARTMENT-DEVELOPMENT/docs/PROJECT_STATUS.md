# Статус DEPARTMENT DEVELOPMENT V1

## Подтверждено в ветке feature/department-v1-liquid-glass
- Next.js App Router, React, TypeScript, Prisma и PostgreSQL schema.
- Новая адаптивная главная страница Dark Premium / Liquid Glass.
- Четыре темы интерфейса: DEPARTMENT, DARK, BLACK, WHITE; выбор хранится в браузере.
- Анимация переходов между страницами с поддержкой prefers-reduced-motion.
- Каталог, аккаунт, регистрация и вход по email/паролю.
- Основной вход в V1 — email + пароль; Google OAuth не требуется и не показывается в интерфейсе.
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
- Owner privileges are assigned only by the explicitly confirmed GitHub Actions bootstrap workflow; public registration never grants THE_CREATOR from a submitted email.
- Successful THE_CREATOR login routes to the protected creator welcome animation.
- The account page shows Owner Control Center when THE_CREATOR is present.
- Homepage hero lazy-loads ShaderGradient on React Three Fiber v9; the welcome scene uses Paper MeshGradient and LiquidMetal monogram shaders.
- CSS liquid-glass surfaces remain the cross-browser, reduced-motion-safe baseline. The original dashersw/liquid-glass-js demo captures the whole page with html2canvas and maintains WebGL render loops; it was not mounted globally because that would add avoidable capture cost and lifecycle risk in this Next.js app.
- Google OAuth credentials are not required for the current email/password login flow.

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

## Security hardening (2026-12-21)

- Added baseline HTTP security headers globally: HSTS, frame denial, MIME sniffing protection, strict referrer policy, and DNS prefetch control.
- Kept a Content Security Policy out of this pass because the app uses shader/WebGL assets and inline framework resources; a restrictive policy must be introduced with browser-level validation rather than guessed.
- Latest CI run for commit `53854922b2c70b9d73e360b52777503d52c38c60` completed successfully across Prisma validation, TypeScript, tests, and build. The security-header change is a newer commit and must pass its own CI before it is treated as verified.
- The separate Vercel V1 Preview deployment is READY; deployment access protection may still require an authorized Vercel session.


## Visual redesign pass — 2026-12-21

- Reworked the shared visual system with a dark premium palette, clearer contrast, glass surfaces, responsive spacing, card states, and motion.
- Reorganized the global navigation around the four primary destinations; secondary modules are grouped under “Ещё”.
- Added a Paper Design LiquidMetal brand mark to the global header.
- Enhanced the ShaderGradient hero scene with staged floating code/tool/product fragments and a reduced-motion preference for the shader.
- Added client-side search and category filtering to the forum topic list.
- These changes are committed on `feature/department-v1-liquid-glass`; production has not been changed.
- Preview build and CI are pending verification. This pass does not complete all planned forum capabilities (reactions, subscriptions, notifications, reports, advanced moderation) or turn every content-first module into a fully operational service.
