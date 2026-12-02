import type { User } from "firebase/auth";
import type { PageDocument } from "./types";

/** Sign out after this long without activity in the dashboard. */
export const IDLE_LIMIT_MS = 30 * 60 * 1000;
/** Sign out this long after signing in, even when active. */
export const MAX_SESSION_MS = 7 * 24 * 60 * 60 * 1000;
/** Warn this long before either limit. */
export const WARNING_MS = 2 * 60 * 1000;

const ACTIVITY_KEY = "Buttonly_last_activity";
const DRAFT_KEY = "Buttonly_draft";

/** Used when the browser blocks localStorage. */
let memoryActivity = 0;

/** Shared by all tabs, so activity in one keeps the others signed in. */
function lastActivity(): number {
  try {
    const stored = Number(window.localStorage.getItem(ACTIVITY_KEY));
    return Math.max(memoryActivity, Number.isFinite(stored) ? stored : 0);
  } catch {
    return memoryActivity;
  }
}

export function recordActivity(): void {
  memoryActivity = Date.now();
  try {
    window.localStorage.setItem(ACTIVITY_KEY, String(memoryActivity));
  } catch {
    /* storage blocked — memory still tracks this tab */
  }
}

/** When the user actually signed in (token refreshes do not move it). */
export async function signedInAt(user: User): Promise<number> {
  try {
    return Date.parse((await user.getIdTokenResult()).authTime);
  } catch {
    // Offline with an expired token: fall back to the local record.
    return Date.parse(user.metadata.lastSignInTime ?? "") || 0;
  }
}

export interface SessionDeadline {
  at: number;
  /** True when the 7-day limit comes first: activity cannot extend it. */
  isMax: boolean;
}

export function sessionDeadline(startedAt: number): SessionDeadline {
  // A fresh sign-in counts as activity, whatever an old session left behind.
  const idleAt = Math.max(lastActivity(), startedAt) + IDLE_LIMIT_MS;
  const maxAt = startedAt + MAX_SESSION_MS;
  return maxAt <= idleAt
    ? { at: maxAt, isMax: true }
    : { at: idleAt, isMax: false };
}

/** Unsaved editor changes, kept in this tab so a sign-out cannot lose them. */
export function saveDraft(page: PageDocument): void {
  try {
    window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify(page));
  } catch {
    /* quota or blocked storage — the draft is best-effort */
  }
}

/** The stored draft, only if it belongs to this user's page. */
export function readDraft(page: PageDocument): PageDocument | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as PageDocument;
    return draft.uid === page.uid && draft.username === page.username
      ? draft
      : null;
  } catch {
    return null;
  }
}

export function clearDraft(): void {
  try {
    window.sessionStorage.removeItem(DRAFT_KEY);
  } catch {
    /* storage blocked — nothing to clear */
  }
}
