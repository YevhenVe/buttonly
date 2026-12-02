"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { logOut } from "@/lib/firebase/auth";
import { formatCountdown } from "@/lib/loginThrottle";
import {
  recordActivity,
  sessionDeadline,
  signedInAt,
  WARNING_MS,
} from "@/lib/session";
import styles from "@/components/editor/editor.module.css";

/** Pointer moves fire constantly; one write per this interval is enough. */
const ACTIVITY_THROTTLE_MS = 15_000;
const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "wheel"];

interface Warning {
  seconds: number;
  isMax: boolean;
}

/** Signs the user out on inactivity or at the session limit, with a warning. */
export function SessionTimeout() {
  const { user } = useAuth();
  const [warning, setWarning] = useState<Warning | null>(null);
  const [maxDismissed, setMaxDismissed] = useState(false);

  useEffect(() => {
    if (!user) return;
    let startedAt: number | null = null;
    let expired = false;
    let cancelled = false;
    let lastRecorded = 0;

    /** Returns true while the session is alive and not in the warning window. */
    const check = (): boolean => {
      if (startedAt === null || expired) return false;
      const { at, isMax } = sessionDeadline(startedAt);
      const left = at - Date.now();
      if (left <= 0) {
        expired = true;
        void logOut();
        return false;
      }
      if (left > WARNING_MS) {
        setWarning(null);
        return true;
      }
      setWarning({ seconds: Math.ceil(left / 1000), isMax });
      return false;
    };

    // Check first: after sleep, the first mouse move must not revive an
    // expired session. During the warning only the button extends it.
    const onActivity = () => {
      const now = Date.now();
      if (now - lastRecorded < ACTIVITY_THROTTLE_MS) return;
      if (!check()) return;
      lastRecorded = now;
      recordActivity();
    };

    void signedInAt(user).then((time) => {
      if (cancelled) return;
      startedAt = time;
      onActivity();
    });

    const timer = setInterval(check, 1000);
    document.addEventListener("visibilitychange", check);
    for (const name of ACTIVITY_EVENTS) {
      window.addEventListener(name, onActivity, { passive: true });
    }
    return () => {
      cancelled = true;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      for (const name of ACTIVITY_EVENTS) {
        window.removeEventListener(name, onActivity);
      }
    };
  }, [user]);

  if (!warning || (warning.isMax && maxDismissed)) return null;

  const onStay = () => {
    if (warning.isMax) {
      setMaxDismissed(true);
    } else {
      recordActivity();
      setWarning(null);
    }
  };

  return (
    <div className={styles.modalBackdrop}>
      <div
        className={styles.modal}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="session-timeout-title"
        aria-describedby="session-timeout-text"
      >
        <h3 id="session-timeout-title" className={styles.sectionTitle}>
          {warning.isMax ? "Your session is ending" : "Are you still there?"}
        </h3>
        <p id="session-timeout-text" className={styles.hint}>
          {warning.isMax
            ? "For your security, please save your changes and sign in again."
            : "You will be signed out because of inactivity. Unsaved changes are kept in this tab."}
        </p>
        <p aria-hidden="true">
          Signing out in <strong>{formatCountdown(warning.seconds)}</strong>
        </p>
        <div className={styles.modalActions}>
          <button
            type="button"
            className={styles.btn}
            onClick={() => void logOut()}
          >
            Log out
          </button>
          <button type="button" className={styles.btn} autoFocus onClick={onStay}>
            {warning.isMax ? "Continue editing" : "Stay signed in"}
          </button>
        </div>
      </div>
    </div>
  );
}
