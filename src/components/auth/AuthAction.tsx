"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import {
  applyEmailCode,
  checkResetCode,
  resetPassword,
} from "@/lib/firebase/auth";
import { authErrorMessage } from "@/lib/firebase/authErrors";
import { FirebaseMissing } from "@/components/ui/FirebaseMissing";
import styles from "@/app/auth.module.css";

/** Handles links from Firebase Auth emails. `continueUrl` is ignored on purpose. */
export function AuthAction() {
  const { configured } = useAuth();
  const params = useSearchParams();
  const mode = params.get("mode");
  const code = params.get("oobCode");

  if (!configured) return <FirebaseMissing />;
  if (code && mode === "resetPassword") return <ResetPassword code={code} />;
  if (code && (mode === "verifyEmail" || mode === "verifyAndChangeEmail")) {
    return (
      <EmailAction
        code={code}
        title="Confirm your email"
        text="Press the button to confirm this email address."
        button="Confirm email"
        done="Your email is confirmed."
      />
    );
  }
  if (code && mode === "recoverEmail") {
    return (
      <EmailAction
        code={code}
        title="Restore your email"
        text="Press the button to undo the change of your sign-in email. If you did not request it, reset your password afterwards."
        button="Restore email"
        done="Your previous email is restored."
      />
    );
  }
  return <BadLink message="This link is incomplete or not valid." />;
}

function BadLink({ message }: { message: string }) {
  return (
    <div className={styles.card}>
      <h1>Link not valid</h1>
      <p role="alert">{message}</p>
      <p className={styles.footer}>
        <Link href="/login">Go to log in</Link>
      </p>
    </div>
  );
}

function ResetPassword({ code }: { code: string }) {
  const [email, setEmail] = useState<string | null>(null);
  const [linkError, setLinkError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let cancelled = false;
    checkResetCode(code).then(
      (value) => {
        if (!cancelled) setEmail(value);
      },
      (err: unknown) => {
        if (!cancelled) setLinkError(authErrorMessage(err));
      },
    );
    return () => {
      cancelled = true;
    };
  }, [code]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await resetPassword(code, password);
      setDone(true);
    } catch (err: unknown) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (linkError) return <BadLink message={linkError} />;
  if (!email) return <p>Checking your link…</p>;
  if (done) {
    return (
      <div className={styles.card}>
        <h1>Password changed</h1>
        <p role="status">You can now log in with your new password.</p>
        <p className={styles.footer}>
          <Link href="/login">Log in</Link>
        </p>
      </div>
    );
  }

  return (
    <form className={styles.card} onSubmit={(e) => void onSubmit(e)}>
      <h1>Reset your password</h1>
      <p>
        for <strong>{email}</strong>
      </p>
      <div className={styles.field}>
        <label htmlFor="new-password">New password</label>
        <input
          id="new-password"
          className={styles.input}
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      <button className={styles.btn} type="submit" disabled={busy}>
        {busy ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}

/** Applied on a click, not on load: mail scanners open links by themselves. */
function EmailAction({
  code,
  title,
  text,
  button,
  done,
}: {
  code: string;
  title: string;
  text: string;
  button: string;
  done: string;
}) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ signedIn: boolean } | null>(null);

  const onConfirm = async () => {
    setBusy(true);
    setError(null);
    try {
      setResult({ signedIn: await applyEmailCode(code) });
    } catch (err: unknown) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.card}>
      <h1>{title}</h1>
      <p role={result ? "status" : undefined}>{result ? done : text}</p>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      {result ? (
        <p className={styles.footer}>
          {/* /signup asks for a username, or opens the dashboard if taken. */}
          <Link href={result.signedIn ? "/signup" : "/login"}>
            {result.signedIn ? "Continue" : "Log in"}
          </Link>
        </p>
      ) : (
        <button
          type="button"
          className={styles.btn}
          disabled={busy}
          onClick={() => void onConfirm()}
        >
          {busy ? "Working…" : button}
        </button>
      )}
    </div>
  );
}
