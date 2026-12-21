# Вход владельца в DEPARTMENT V1

## Обычный вход
1. Откройте Preview: https://department-developmentv1-f61pe0ilv-blacks-projects-d0e86018.vercel.app
2. Перейдите на `/account`.
3. Создайте аккаунт на свой email и задайте уникальный пароль длиной не менее 12 символов.
4. Войдите в созданный аккаунт.

Регистрация автоматически выдаёт только роль MEMBER. Она не делает пользователя администратором.

## Однократное назначение владельца THE_CREATOR
Назначение владельца выполняется отдельно и требует доступа к PostgreSQL проекта. Не выдавайте роль через браузер или клиентский код.

1. Установите Node.js 20+ и Vercel CLI, войдите в Vercel под аккаунтом с доступом к проекту.
2. Склонируйте репозиторий и перейдите в папку `DEPARTMENT-DEVELOPMENT`.
3. Свяжите CLI с проектом `department-developmentv1` в team `blacks-projects-d0e86018`:
   `vercel link --project department-developmentv1 --scope blacks-projects-d0e86018`
4. Получите Preview-переменные в локальный файл, который не нужно коммитить:
   `vercel env pull .env --environment=preview`
5. Убедитесь, что `.env` содержит `DATABASE_URL` и `DATABASE_URL_UNPOOLED` для нужной Preview-БД. Затем примените миграции:
   `npx prisma migrate deploy`
6. Укажите email того аккаунта, который вы только что зарегистрировали.

macOS / Linux:
```bash
OWNER_EMAIL="your-email@example.com" BOOTSTRAP_CONFIRM="CREATE_OWNER" npm run owner:bootstrap
```

Windows PowerShell:
```powershell
$env:OWNER_EMAIL = "your-email@example.com"
$env:BOOTSTRAP_CONFIRM = "CREATE_OWNER"
npm run owner:bootstrap
```

Скрипт назначит THE_CREATOR, только если эта роль ещё никому не принадлежит. Если владелец уже назначен другому аккаунту, операция будет остановлена. Событие записывается в audit log.

## Вход в админ-панель
1. Войдите на `/account` тем же email и паролем.
2. Откройте `/admin`.
3. В профиле должна отображаться роль `THE_CREATOR`.

Если нет доступа, проверьте, что bootstrap выполнялся с email именно этого аккаунта и что локальный `.env` указывает на ту же Preview-БД.

## Безопасность
- Не отправляйте пароль, DATABASE_URL, OAuth secret или другие ключи в чат и не коммитьте `.env`.
- Не запускайте bootstrap на production базе: скрипт меняет права реального аккаунта.
- Для входа через Google отдельно настройте GOOGLE_CLIENT_ID и GOOGLE_CLIENT_SECRET в Vercel и добавьте точный callback URL в Google Cloud Console.
