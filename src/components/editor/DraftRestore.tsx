"use client";

import { usePageEditor } from "@/context/PageEditorProvider";
import styles from "./editor.module.css";

/** Offers unsaved changes left by a timed-out session or a page reload. */
export function DraftRestore() {
  const { pendingDraft, restoreDraft, discardDraft } = usePageEditor();
  if (!pendingDraft) return null;

  return (
    <div className={styles.modalBackdrop}>
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="draft-restore-title"
      >
        <h3 id="draft-restore-title" className={styles.sectionTitle}>
          Restore unsaved changes?
        </h3>
        <p className={styles.hint}>
          You have changes that were not saved. Restoring puts them back in the
          editor; nothing is published until you press Save.
        </p>
        <div className={styles.modalActions}>
          <button type="button" className={styles.btn} onClick={discardDraft}>
            Discard
          </button>
          <button
            type="button"
            className={styles.btn}
            autoFocus
            onClick={restoreDraft}
          >
            Restore
          </button>
        </div>
      </div>
    </div>
  );
}
