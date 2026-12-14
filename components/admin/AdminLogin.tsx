"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import logoWhite from "@/assets/landing/whiff-logo-white.webp";
import { AdminError, adminJson } from "./adminApi";
import styles from "./admin.module.css";

export default function AdminLogin({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await adminJson("/api/admin/session", { method: "POST", body: { password } });
      router.refresh();
    } catch (caught) {
      setError(caught instanceof AdminError ? caught.message : "Sign in failed. Try again.");
      setBusy(false);
    }
  }

  return (
    <main className={styles.loginPage}>
      <Image src={logoWhite} alt="Whiff" className={styles.loginLogo} sizes="140px" preload />
      <form className={styles.loginCard} onSubmit={submit}>
        <div>
          <h1 className={styles.loginTitle}>Admin sign in</h1>
          <p className={styles.loginHint}>
            Manage the vibes, packs and best sellers on the bundle page.
          </p>
        </div>
        {configured ? (
          <>
            <label className={styles.field}>
              <span className={styles.fieldLabel}>Password</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </label>
            {error ? (
              <p className={styles.error} role="alert">
                {error}
              </p>
            ) : null}
            <button className={styles.primary} type="submit" disabled={busy || !password}>
              {busy ? "Signing in..." : "Sign in"}
            </button>
          </>
        ) : (
          <p className={styles.error} role="alert">
            Admin is not configured. Set ADMIN_PASSWORD and ADMIN_SECRET in the environment.
          </p>
        )}
      </form>
    </main>
  );
}
