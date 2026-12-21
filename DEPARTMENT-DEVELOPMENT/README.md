# DEPARTMENT DEVELOPMENT
**BUILD. CREATE. DEVELOP.**

Расширенный исходный проект цифровой экосистемы DEPARTMENT DEVELOPMENT.

## Быстрый запуск
```bash
npm install
cp .env.example .env.local
npm run dev
```
Откройте http://localhost:3000.

## Технологии
- Next.js App Router, React, TypeScript
- PostgreSQL + Prisma
- Vercel deployment configuration
- Vitest для unit-тестов
- Русскоязычный интерфейс, Dark Premium / Liquid Glass

## Перед первым запуском БД
1. Создайте PostgreSQL database.
2. Заполните `DATABASE_URL` и `DIRECT_URL` в `.env.local`.
3. `npm run db:generate`
4. `npm run db:migrate`

## Критически важно
Архив — расширенная инженерная основа и функциональный frontend-прототип. В нём есть рабочая навигация, каталог с фильтрами, демонстрационная корзина и структурированные доменные контракты. Реальная авторизация, сохранение данных, платежи, выплаты, внешние интеграции и защищённые административные операции требуют подключения инфраструктуры и дальнейшей реализации. Не используйте демонстрационные данные как реальные финансовые записи.

См. `docs/PROJECT_STATUS.md`, `docs/SECURITY.md`, `docs/VERCEL_DEPLOYMENT.md`.
