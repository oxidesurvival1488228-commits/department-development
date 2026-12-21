"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

const ArrivalShader = dynamic(() => import("@/components/owner-arrival-shader"), {
  ssr: false,
  loading: () => null,
});

const ArrivalMetalMark = dynamic(() => import("@/components/owner-metal-mark"), { ssr: false, loading: () => null });

export function OwnerArrival({ displayName }: { displayName: string }) {
  const router = useRouter();
  useEffect(() => {
    const timer = window.setTimeout(() => router.replace("/admin"), 6200);
    return () => window.clearTimeout(timer);
  }, [router]);

  return (
    <section className="owner-arrival">
      <ArrivalShader />
      <div className="owner-arrival-card">
        <div className="owner-arrival-mark" aria-label="DEPARTMENT"><span>D</span><div className="owner-metal-mark"><ArrivalMetalMark /></div></div>
        <div className="owner-arrival-kicker">OWNER IDENTITY VERIFIED · THE CREATOR ACTIVE</div>
        <h1 className="owner-arrival-title">Добро пожаловать,<br/><em>Создатель.</em></h1>
        <p className="owner-arrival-copy">
          {displayName}, DEPARTMENT распознал вашу подтверждённую личность.
          Права THE CREATOR активированы. Экосистема ждёт ваших решений.
        </p>
        <div className="owner-arrival-actions">
          <Link href="/admin" className="button">Открыть Owner Control Center ↗</Link>
          <Link href="/" className="button button-ghost">Войти в экосистему</Link>
        </div>
        <div className="owner-arrival-foot">DEPARTMENT DEVELOPMENT · THE CREATOR · 001</div>
        <div className="owner-arrival-progress" aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}
