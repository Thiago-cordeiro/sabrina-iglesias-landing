"use client";

import { useActionState, useState } from "react";
import styles from "@/styles/admin.module.css";
import { login } from "../auth.actions";

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(login, { error: "" });
  const [email, setEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form className={styles.loginForm} action={formAction} aria-busy={pending} aria-describedby={state.error ? "login-error" : undefined}>
      <div className={styles.field}>
        <label htmlFor="email">E-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" placeholder="seuemail@hofin.com.br" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} readOnly={pending} />
      </div>
      <div className={styles.field}>
        <label htmlFor="password">Senha</label>
        <div className={styles.passwordField}>
          <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Digite sua senha" required maxLength={128} readOnly={pending} />
          <button type="button" aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" />{showPassword && <path d="m3 3 18 18" />}</svg>
          </button>
        </div>
      </div>
      {state.error && <p id="login-error" className={styles.error} role="alert">{state.error}</p>}
      <button type="submit" className={styles.primaryButton} disabled={pending}>{pending ? "Verificando acesso…" : "Entrar no painel"} <span aria-hidden="true">→</span></button>
      <p className={styles.demoNote}><span />Acesso exclusivo para administradores autorizados.</p>
    </form>
  );
}
