"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithGoogle, signUpWithEmail } from "@/lib/firebase/auth";
import { authErrorMessage } from "@/lib/firebase/authErrors";
import { claimUsernameAndCreatePage, userHasPage } from "@/lib/firebase/pages";
import { normalizeUsername, usernameError } from "@/lib/validation";
import { useAuth } from "@/context/AuthProvider";
import { FirebaseMissing } from "@/components/ui/FirebaseMissing";
import { VerifyEmailNotice } from "@/components/auth/VerifyEmailNotice";
import { ConsentCheckbox } from "@/components/legal/ConsentCheckbox";
import {
  MarketingShell,
  marketingStyles as shell,
} from "@/components/marketing/MarketingShell";
import styles from "../auth.module.css";

function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 33 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.2 6.1 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 16 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.2 6.1 29.4 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3-11.3-7.4l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.3 4.1-4.1 5.5l.1.1 6.3 5.3C39.2 37.3 44 33 44 24c0-1.2-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}

export default function SignupPage() {
  const { user, loading, configured } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [agreed, setAgreed] = useState(false);
  // Set by VerifyEmailNotice: reload() mutates the same User object, so the
  // context alone never re-renders this page.
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (loading || !user) return;
    void userHasPage(user.uid).then((has) => {
      if (has) router.replace("/dashboard");
    });
  }, [user, loading, router]);

  if (!configured) return <FirebaseMissing />;

  // Signed in but no page yet → only the username step is left.
  const hasAccount = !!user;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!agreed) return;
    setBusy(true);
    setError(null);
    try {
      if (user) {
        const unameErr = usernameError(username);
        if (unameErr) throw new Error(unameErr);
        await claimUsernameAndCreatePage(user.uid, normalizeUsername(username));
        router.replace("/dashboard");
        return;
      }
      // Username is validated again after confirmation, before the claim.
      await signUpWithEmail(email, password);
    } catch (err: unknown) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const onGoogle = async () => {
    if (!agreed) return;
    setBusy(true);
    setError(null);
    try {
      const unameErr = usernameError(username);
      if (unameErr) throw new Error(unameErr);
      const u = await signInWithGoogle();
      if (!(await userHasPage(u.uid))) {
        await claimUsernameAndCreatePage(u.uid, normalizeUsername(username));
      }
      router.replace("/dashboard");
    } catch (err: unknown) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <MarketingShell active="signup">
      <div className={`${shell.panel} ${shell.panelNarrow}`}>
        {user && !user.emailVerified && !verified ? (
          <VerifyEmailNotice user={user} onVerified={() => setVerified(true)} />
        ) : (
          <form className={styles.card} onSubmit={(e) => void onSubmit(e)}>
            <h1>{hasAccount ? "Choose a username" : "Create your page"}</h1>
            <p>
              Pick a unique username. Your public link will be{" "}
              <strong>/{username || "you"}</strong>
            </p>

            <div className={styles.field}>
              <label htmlFor="username">Username</label>
              <input
                id="username"
                className={styles.input}
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                placeholder="yourname"
                required
                minLength={3}
                maxLength={20}
                pattern="[a-z0-9_]{3,20}"
                autoComplete="username"
              />
            </div>

            {!hasAccount ? (
              <>
                <div className={styles.field}>
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    className={styles.input}
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className={styles.field}>
                  <label htmlFor="password">Password</label>
                  <input
                    id="password"
                    className={styles.input}
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </>
            ) : null}

            <ConsentCheckbox checked={agreed} onChange={setAgreed} />

            {error ? <p className={styles.error}>{error}</p> : null}

            <button
              className={styles.btn}
              type="submit"
              disabled={busy || !agreed}
            >
              {busy ? "Working…" : hasAccount ? "Continue" : "Sign up"}
            </button>

            {!hasAccount ? (
              <>
                <p className={styles.divider}>or</p>
                <button
                  type="button"
                  className={`${styles.btn} ${styles.btnGoogle}`}
                  disabled={busy || !agreed}
                  onClick={() => void onGoogle()}
                >
                  <GoogleGlyph />
                  Sign up with Google
                </button>
              </>
            ) : null}

            <p className={styles.footer}>
              Already have an account? <Link href="/login">Log in</Link>
            </p>
          </form>
        )}
      </div>
    </MarketingShell>
  );
}
