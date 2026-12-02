"use client";

import { useSyncExternalStore } from "react";
import { errorCode } from "./firebase/authErrors";

/**
 * Password-attempt limit for this browser. It slows down guessing at the
 * keyboard and is NOT a security boundary: anyone can clear storage or call
 * Firebase directly, so real brute-force protection stays on Firebase's side.
 */
const STORAGE_KEY = "Buttonly_login_attempts";
const ATTEMPTS_PER_LOCK = 5;
const LOCK_MINUTES = [1, 5, 15];

interface Attempts {
  failures: number;
  lockedUntil: number;
}

const NONE: Attempts = { failures: 0, lockedUntil: 0 };
/** Used when the browser blocks localStorage. */
let memory: Attempts = NONE;

function read(): Attempts {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return memory;
  }
  if (!raw) return NONE;
  try {
    const { failures, lockedUntil } = JSON.parse(raw) as Attempts;
    return Number.isFinite(failures) && Number.isFinite(lockedUntil)
      ? { failures, lockedUntil }
      : NONE;
  } catch {
    return NONE;
  }
}

function write(next: Attempts): void {
  memory = next;
  try {
    if (next.failures === 0) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* storage blocked — memory still holds the count for this tab */
  }
}

/** Counts wrong credentials only; network and other errors are ignored. */
export function recordLoginFailure(err: unknown): void {
  const wrongCredentials = [
    "auth/invalid-credential",
    "auth/wrong-password",
    "auth/user-not-found",
  ].includes(errorCode(err));
  if (!wrongCredentials) return;

  const prev = read();
  const failures = prev.failures + 1;
  if (failures % ATTEMPTS_PER_LOCK !== 0) {
    write({ ...prev, failures });
    return;
  }
  const level = Math.min(failures / ATTEMPTS_PER_LOCK, LOCK_MINUTES.length) - 1;
  write({ failures, lockedUntil: Date.now() + LOCK_MINUTES[level]! * 60_000 });
}

export function clearLoginFailures(): void {
  write(NONE);
}

/** Seconds until the next attempt is allowed; 0 when not locked. */
export function loginLockSeconds(): number {
  return Math.max(0, Math.ceil((read().lockedUntil - Date.now()) / 1000));
}

function subscribe(onChange: () => void): () => void {
  const timer = setInterval(onChange, 1000);
  window.addEventListener("storage", onChange);
  return () => {
    clearInterval(timer);
    window.removeEventListener("storage", onChange);
  };
}

/** Live countdown version of loginLockSeconds(). */
export function useLoginLock(): number {
  return useSyncExternalStore(subscribe, loginLockSeconds, () => 0);
}

/** 65 → "1:05" */
export function formatCountdown(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
