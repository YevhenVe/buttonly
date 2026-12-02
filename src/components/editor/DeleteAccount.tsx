"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import { usePageEditor } from "@/context/PageEditorProvider";
import { revalidatePage } from "@/app/actions/revalidate";
import {
  deleteAuthUser,
  reauthenticate,
  usesPassword,
} from "@/lib/firebase/auth";
import { authErrorMessage } from "@/lib/firebase/authErrors";
import { deletePage } from "@/lib/firebase/pages";
import {
  clearLoginFailures,
  formatCountdown,
  recordLoginFailure,
  useLoginLock,
} from "@/lib/loginThrottle";
import { clearDraft } from "@/lib/session";
import styles from "./editor.module.css";

/**
 * Permanently deletes the page and the sign-in account. The username stays
 * reserved forever so old links never lead to someone else's page.
 */
export function DeleteAccount() {
  const { user } = useAuth();
  const { page } = usePageEditor();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lockSeconds = useLoginLock();

  if (!user || !page) return null;
  const needsPassword = usesPassword(user);
  const canDelete =
    confirmText.trim().toLowerCase() === page.username &&
    (!needsPassword || (password.length > 0 && lockSeconds === 0));

  const close = () => {
    setOpen(false);
    setConfirmText("");
    setPassword("");
    setError(null);
  };

  const onDelete = async () => {
    setBusy(true);
    setError(null);
    try {
      // Fresh sign-in first, so nothing is deleted if it fails.
      await reauthenticate(user, password).catch((err: unknown) => {
        if (needsPassword) recordLoginFailure(err);
        throw err;
      });
      if (needsPassword) clearLoginFailures();
      const token = await user.getIdToken();
      await deletePage(user.uid);
      // Drop the cached public page; best-effort, the data is already gone.
      await revalidatePage(page.username, token).catch(() => {});
      await deleteAuthUser(user);
      clearDraft();
      // Full reload on purpose: router navigation would race AuthGuard's
      // redirect to /login and keep stale editor state in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    } catch (err: unknown) {
      setError(authErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <div className={styles.section}>
      <h3 className={styles.sectionTitle}>Delete account</h3>
      <p className={styles.hint}>
        Permanently deletes your page, links, images and sign-in account. This
        cannot be undone. Your username stays reserved and cannot be reused.
      </p>
      <button
        type="button"
        className={`${styles.btn} ${styles.btnDanger}`}
        onClick={() => setOpen(true)}
      >
        Delete account
      </button>

      {open ? (
        <div className={styles.modalBackdrop}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
          >
            <h3 id="delete-account-title" className={styles.sectionTitle}>
              Delete your account?
            </h3>
            <div className={styles.field}>
              <label htmlFor="delete-confirm">
                Type <strong>{page.username}</strong> to confirm
              </label>
              <input
                id="delete-confirm"
                className={styles.input}
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                autoComplete="off"
              />
            </div>
            {needsPassword ? (
              <div className={styles.field}>
                <label htmlFor="delete-password">Password</label>
                <input
                  id="delete-password"
                  className={styles.input}
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            ) : (
              <p className={styles.hint}>
                You will be asked to sign in with Google once more.
              </p>
            )}
            {needsPassword && lockSeconds > 0 ? (
              <p className={styles.error}>
                Too many wrong attempts. Try again in{" "}
                {formatCountdown(lockSeconds)}.
              </p>
            ) : error ? (
              <p className={styles.error}>{error}</p>
            ) : null}
            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.btn}
                onClick={close}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`${styles.btn} ${styles.btnDanger}`}
                disabled={!canDelete || busy}
                onClick={() => void onDelete()}
              >
                {busy ? "Deleting…" : "Delete forever"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
