# Развёртывание на Vercel

## Подготовка
1. Создайте проект Vercel и импортируйте Git-репозиторий либо загрузите исходники в репозиторий.
2. Framework preset: Next.js.
3. Build command: `npm run build`.
4. Установите Node.js 20 или совместимую поддерживаемую версию в настройках проекта.
5. Добавьте production environment variables из `.env.example`.

## База данных
- Используйте PostgreSQL-провайдера с поддержкой production workloads.
- Для serverless-соединений используйте pooler и отдельный direct URL для миграций, если этого требует провайдер.
- Не запускайте миграции одновременно из нескольких deployment jobs.
- Проверьте backup/restore и ограничения соединений.

## Перед production
- Подключить домен и TLS.
- Настроить OAuth callback URLs для production и preview отдельно.
- Включить MFA для owner/team accounts.
- Хранить secrets только в Vercel Environment Variables/secret manager.
- Проверить preview deployment access; не использовать production данные в previews.
- Подключить error monitoring, rate limiting, bot protection и audit alerts.
- Провести полный тест восстановления БД и приватных файлов.

Vercel hosting не заменяет платёжного провайдера, юридическую проверку, контроль доступа к данным и резервное копирование.
