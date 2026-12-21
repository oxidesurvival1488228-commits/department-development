import { IdentityPanel } from "@/components/identity-panel";
import { getCurrentUser } from "@/lib/auth";
import { OrderHistory } from "@/components/order-history";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = await getCurrentUser();
  return <div className="container narrow-page">
    <div className="eyebrow">DEPARTMENT IDENTITY</div>
    <h1>Ваше пространство.</h1>
    <p className="muted">Единый аккаунт для модулей DEPARTMENT DEVELOPMENT.</p>
    <IdentityPanel initialUser={user ? { username: user.username, displayName: user.displayName } : null} />
    {user && <><p className="small muted">Роли аккаунта: {user.roles.join(", ") || "MEMBER"}</p><OrderHistory /></>}
  </div>;
}
