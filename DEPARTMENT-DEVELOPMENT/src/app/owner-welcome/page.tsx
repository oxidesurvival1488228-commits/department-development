import Link from "next/link";
import { redirect } from "next/navigation";
import { OwnerArrival } from "@/components/owner-arrival";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata = { title: "Добро пожаловать, Создатель" };

export default async function OwnerWelcomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/account");
  if (!user.roles.includes("THE_CREATOR")) redirect("/");
  return <OwnerArrival displayName={user.displayName || user.username} />;
}
