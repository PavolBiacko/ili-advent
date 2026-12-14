"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

export default function LoginForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    setError(false);
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }).catch(() => null);
    if (res?.ok) {
      const { role } = await res.json();
      router.replace(role === "admin" ? "/admin" : "/");
      router.refresh();
      return;
    }
    setBusy(false);
    setError(true);
  };

  return (
    <main className="login-page">
      <div className="login-lang">
        <LanguageSwitcher />
      </div>
      <form className={"login-card" + (error ? " shake" : "")} onSubmit={submit}>
        <div className="login-gift" aria-hidden="true">
          <span className="login-gift-lid" />
          <span className="login-gift-box" />
          <span className="login-gift-heart">❤</span>
        </div>
        <h1 className="script-title">{t("title")}</h1>
        <p className="login-sub">{t("login.subtitle")}</p>

        <label className="field-label">
          {t("login.username")}
          <input
            className="field"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </label>

        <label className="field-label">
          {t("login.password")}
          <span className="password-wrap">
            <input
              className="field"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? t("login.hidePassword") : t("login.showPassword")}
            >
              {showPassword ? "🙈" : "👁"}
            </button>
          </span>
        </label>

        {error && <p className="form-error" role="alert">{t("login.error")}</p>}

        <button className="btn btn-primary btn-block" disabled={busy}>
          {busy ? t("login.loading") : t("login.submit") + " 🎁"}
        </button>
      </form>
    </main>
  );
}
