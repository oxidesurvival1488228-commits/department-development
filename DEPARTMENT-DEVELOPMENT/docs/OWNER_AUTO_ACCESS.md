# Owner access without Google

DEPARTMENT V1 uses email + password for normal registration and sign-in. Google OAuth is not required.

## First owner account

1. Open the V1 Preview and go to `/account`.
2. Choose **Создать аккаунт**.
3. Register with the email configured in Vercel as the sensitive `DEPARTMENT_OWNER_EMAIL` value. Choose a strong unique password and keep it private.
4. After the account exists, open the GitHub repository → **Actions** → **Bootstrap THE CREATOR owner** → **Run workflow**.
5. Enter the same owner email and type `CREATE_OWNER` in the confirmation field.
6. Run the workflow. It will refuse to replace an existing THE_CREATOR account and records an audit event.
7. Sign in on V1 using the same email and password. Open `/admin`.

The workflow requires the repository's protected GitHub Actions secrets `DATABASE_URL` and `DATABASE_URL_UNPOOLED`. Do not put database credentials in chat or commit them to the repository.

## Security notes

- Email + password proves control of the DEPARTMENT account, not independently ownership of the mailbox. Keep the password private and use a strong unique password.
- The protected owner role is assigned through a repository workflow with explicit confirmation, not by trusting an email field in a public registration request.
- The owner role cannot be replaced by the workflow if another account already owns it.
- `/admin`, `/owner`, and financial mutations enforce permissions server-side.
- The Google OAuth route files may remain in the codebase for later optional use, but the account interface does not require or advertise Google sign-in.
- This workflow is for the V1 Preview branch. The existing production site remains untouched.
