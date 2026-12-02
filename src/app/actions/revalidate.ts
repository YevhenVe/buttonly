"use server";

import { revalidateTag } from "next/cache";
import { getUsernameOwner } from "@/lib/firebase/pages";
import { isValidUsername, normalizeUsername } from "@/lib/validation";

/**
 * Resolves a Firebase ID token to its uid via the Auth REST API.
 * Uses only the public web API key, so no service-account secret is needed;
 * Google rejects expired, forged or revoked tokens.
 */
async function uidFromIdToken(idToken: string): Promise<string | null> {
  const key = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!key) return null;
  const res = await fetch(
    `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
      cache: "no-store",
    },
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { users?: { localId?: string }[] };
  return data.users?.[0]?.localId ?? null;
}

/**
 * Invalidates the per-user cache tag used by the public page
 * (`page-${username}`, see `src/app/[username]/page.tsx`).
 *
 * Called by the dashboard right after a successful Firestore write. Server
 * actions are public endpoints, so the caller must prove with an ID token
 * that it owns the handle; anything else is silently ignored.
 */
export async function revalidatePage(
  username: string,
  idToken: string,
): Promise<void> {
  if (typeof username !== "string" || typeof idToken !== "string") return;
  const uname = normalizeUsername(username);
  if (!isValidUsername(uname) || !idToken) return;

  const [uid, owner] = await Promise.all([
    uidFromIdToken(idToken),
    getUsernameOwner(uname),
  ]);
  if (!uid || uid !== owner) return;

  // "max" gives stale-while-revalidate: stale content is served while fresh
  // data is fetched in the background on the next visit to the page.
  revalidateTag(`page-${uname}`, "max");
}
