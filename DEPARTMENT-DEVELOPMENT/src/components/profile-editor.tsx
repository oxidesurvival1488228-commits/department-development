"use client";

import { useState } from "react";
import Image from "next/image";
import { Save, UserRound, CheckCircle2 } from "lucide-react";

type Profile = { username: string; displayName: string; avatarUrl: string; bannerUrl: string; bio: string };

export function ProfileEditor({ initialProfile }: { initialProfile: Profile }) {
  const [profile, setProfile] = useState(initialProfile);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  function update(key: keyof Profile, value: string) { setProfile(current => ({ ...current, [key]: value })); setMessage(""); setError(""); }
  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setMessage(""); setError("");
    try {
      const response = await fetch("/api/account/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(profile) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Не удалось сохранить профиль.");
      setProfile(result.user); setMessage("Изменения профиля сохранены.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Ошибка сохранения."); }
    finally { setSaving(false); }
  }
  return <section className="profile-editor">
    <div className="account-section-head"><div><div className="eyebrow">IDENTITY CUSTOMIZATION</div><h2>Настройка профиля</h2><p className="muted">Ваш публичный образ в DEPARTMENT DEVELOPMENT.</p></div><span className="profile-editor-icon"><UserRound size={20}/></span></div>
    <form onSubmit={save}>
      <div className="profile-cover-preview" style={profile.bannerUrl ? { backgroundImage: `linear-gradient(90deg,rgba(5,10,20,.72),rgba(5,10,20,.12)),url("${profile.bannerUrl}")` } : undefined}>
        <div className="profile-avatar-preview">{profile.avatarUrl ? <Image unoptimized src={profile.avatarUrl} alt="Предпросмотр аватара" width={72} height={72}/> : <UserRound size={34}/>}</div><span>ПРЕДПРОСМОТР ПРОФИЛЯ</span>
      </div>
      <div className="profile-editor-grid">
        <label>Имя пользователя<input value={profile.username} onChange={e=>update("username",e.target.value)} minLength={3} maxLength={24} pattern="[A-Za-z0-9_.-]+" required/><small>3–24 символа: латиница, цифры, точка, дефис и подчёркивание.</small></label>
        <label>Отображаемое имя<input value={profile.displayName} onChange={e=>update("displayName",e.target.value)} maxLength={48} placeholder="Как вас видят участники"/></label>
        <label>Ссылка на аватар<input type="url" value={profile.avatarUrl} onChange={e=>update("avatarUrl",e.target.value)} placeholder="https://…"/><small>Прямая ссылка на изображение.</small></label>
        <label>Ссылка на обложку<input type="url" value={profile.bannerUrl} onChange={e=>update("bannerUrl",e.target.value)} placeholder="https://…"/></label>
        <label className="profile-bio-field">О себе<textarea value={profile.bio} onChange={e=>update("bio",e.target.value)} maxLength={500} rows={4} placeholder="Расскажите о себе, интересах и проектах…"/><small>{profile.bio.length}/500</small></label>
      </div>
      <div className="profile-editor-footer">{message && <span className="profile-save-success"><CheckCircle2 size={16}/>{message}</span>}{error && <span className="profile-save-error">{error}</span>}<button className="button" type="submit" disabled={saving}><Save size={16}/>{saving ? "Сохраняем…" : "Сохранить профиль"}</button></div>
    </form>
  </section>;
}
