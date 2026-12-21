"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Mode = "login" | "register";

export function IdentityPanel({ initialUser = null }: { initialUser?: { username: string; displayName: string | null } | null }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  useEffect(() => { if (new URLSearchParams(window.location.search).get("mode") === "register") setMode("register"); }, []);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [user, setUser] = useState<{username:string;displayName:string|null}|null>(initialUser);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const payload = mode === "login"
      ? { identifier: String(form.get("identifier") || ""), password: String(form.get("password") || "") }
      : {
          username: String(form.get("username") || ""),
          email: String(form.get("email") || ""),
          displayName: String(form.get("displayName") || ""),
          password: String(form.get("password") || ""),
        };
    try {
      const response = await fetch(`/api/auth/${mode === "login" ? "login" : "register"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessage(result.error || "Не удалось выполнить запрос.");
        return;
      }
      setUser(result.user);
      setMessage(mode === "login" ? "Вы вошли в аккаунт." : "Аккаунт создан.");
      if (mode === "login" && result.isCreator) router.push("/owner-welcome");
      else router.refresh();
    } catch {
      setMessage("Сервис временно недоступен. Попробуйте позже.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
      setUser(null);
      setMessage("Вы вышли из аккаунта.");
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (user) return <section className="notice"><div><strong>{user.displayName || user.username}</strong><p className="muted">Вы вошли как @{user.username}</p></div><button className="button button-ghost" onClick={logout} disabled={busy}>Выйти</button></section>;

  return <section className="feature-card" style={{maxWidth:520}}>
    <div className="filter-row">
      <button type="button" className={mode==="login"?"filter-chip active":"filter-chip"} onClick={()=>{setMode("login");setMessage("");}}>Войти</button>
      <button type="button" className={mode==="register"?"filter-chip active":"filter-chip"} onClick={()=>{setMode("register");setMessage("");}}>Создать аккаунт</button>
    </div>
    <form onSubmit={submit} className="identity-form">
      {mode==="register" ? <>
        <label>Логин<input name="username" minLength={3} maxLength={24} pattern="[A-Za-z0-9_]+" autoComplete="username" required /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Отображаемое имя<input name="displayName" maxLength={60} autoComplete="name" /></label>
      </> : <label>Email или логин<input name="identifier" type="text" autoComplete="username" required placeholder="username или you@example.com" /></label>}
      <label>Пароль<input name="password" type="password" minLength={12} maxLength={128} autoComplete={mode==="login"?"current-password":"new-password"} required /></label>
      {mode==="register" && <p className="muted small">Минимум 12 символов. Используйте уникальный пароль. Вход выполняется по email и паролю.</p>}
      <button className="button" type="submit" disabled={busy}>{busy?"Подождите…":mode==="login"?"Войти в DEPARTMENT":"Создать аккаунт"}</button>
    </form>
    {message && <p role="status" className="muted">{message}</p>}
  </section>;
}
