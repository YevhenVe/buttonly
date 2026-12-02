import {
  deleteDoc,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  runTransaction,
  type DocumentData,
  type UpdateData,
} from "firebase/firestore";
import { getFirebaseDb } from "./client";
import {
  createDefaultPage,
  normalizePageDocument,
  type PageDocument,
  type UsernameDoc,
} from "../types";
import { normalizeUsername } from "../validation";
import { TERMS_VERSION } from "../legal";

function requireDb() {
  const db = getFirebaseDb();
  if (!db) throw new Error("Firebase is not configured");
  return db;
}

function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

/** Stable snapshot for equality (ignore updatedAt). */
export function pageContentKey(page: PageDocument): string {
  // Exclude updatedAt so pure timestamp churn does not count as a change
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { updatedAt, ...rest } = page;
  return JSON.stringify(rest);
}

export async function claimUsernameAndCreatePage(
  uid: string,
  username: string,
  acceptedAt = Date.now(),
): Promise<PageDocument> {
  const db = requireDb();
  const uname = normalizeUsername(username);
  // Only reachable after the sign-up consent checkbox; recorded as proof.
  const page: PageDocument = {
    ...createDefaultPage(uid, uname),
    consent: { version: TERMS_VERSION, acceptedAt },
  };

  await runTransaction(db, async (tx) => {
    const usernameRef = doc(db, "usernames", uname);
    const existing = await tx.get(usernameRef);
    if (existing.exists()) {
      throw new Error("Username is already taken");
    }

    const usernameDoc: UsernameDoc = {
      uid,
      createdAt: Date.now(),
    };

    tx.set(usernameRef, usernameDoc);
    tx.set(doc(db, "pages", uid), stripUndefined(page));
  });

  return page;
}

export async function getPageByUid(uid: string): Promise<PageDocument | null> {
  const db = requireDb();
  const snap = await getDoc(doc(db, "pages", uid));
  if (!snap.exists()) return null;
  return normalizePageDocument(snap.data() as PageDocument);
}

/** uid that claimed this handle, or null when it is free. */
export async function getUsernameOwner(
  username: string,
): Promise<string | null> {
  const db = requireDb();
  const snap = await getDoc(doc(db, "usernames", normalizeUsername(username)));
  return snap.exists() ? (snap.data() as UsernameDoc).uid : null;
}

export async function getPageByUsername(
  username: string,
): Promise<PageDocument | null> {
  const uid = await getUsernameOwner(username);
  return uid ? getPageByUid(uid) : null;
}

/**
 * Build a minimal Firestore update so large base64 fields are only
 * re-uploaded when they actually change (prevents write bandwidth blowups).
 */
export function buildPageUpdate(
  previous: PageDocument | null,
  next: PageDocument,
): UpdateData<DocumentData> {
  const n = stripUndefined(next) as PageDocument;
  const updates: UpdateData<DocumentData> = {
    updatedAt: Date.now(),
    uid: n.uid,
    username: n.username,
    is18Plus: Boolean(n.is18Plus),
    qrCodeEnabled: Boolean(n.qrCodeEnabled),
    theme: n.theme,
    shareEnabled: n.shareEnabled ?? [],
    share: n.share ?? {},
    groups: n.groups ?? [],
    "buttonStyle.borderRadius": n.buttonStyle.borderRadius,
    "buttonStyle.opacity": n.buttonStyle.opacity,
    "buttonStyle.blur": n.buttonStyle.blur,
    "buttonStyle.backgroundColor": n.buttonStyle.backgroundColor ?? "#ffffff",
    "buttonStyle.textColor": n.buttonStyle.textColor ?? "#111111",
    "buttonStyle.squircle": Boolean(n.buttonStyle.squircle),
    "buttonStyle.liquidGlass": Boolean(n.buttonStyle.liquidGlass),
    "profile.displayName": n.profile.displayName,
    "profile.displayNameColor": n.profile.displayNameColor ?? "#111111",
    "profile.description": n.profile.description,
    "profile.descriptionFont": n.profile.descriptionFont ?? "geist",
    "profile.descriptionColor": n.profile.descriptionColor,
    "profile.descriptionBold": Boolean(n.profile.descriptionBold),
    "profile.descriptionItalic": Boolean(n.profile.descriptionItalic),
    "profile.descriptionFontSize": n.profile.descriptionFontSize ?? "md",
    "profile.nameBackground.enabled": Boolean(
      n.profile.nameBackground?.enabled,
    ),
    "profile.nameBackground.color":
      n.profile.nameBackground?.color ?? "#ffffff",
    "profile.descriptionBackground.enabled": Boolean(
      n.profile.descriptionBackground?.enabled,
    ),
    "profile.descriptionBackground.color":
      n.profile.descriptionBackground?.color ?? "#ffffff",
    "groupTitleStyle.background.enabled": Boolean(
      n.groupTitleStyle?.background?.enabled,
    ),
    "groupTitleStyle.background.color":
      n.groupTitleStyle?.background?.color ?? "#ffffff",
    "background.type": n.background.type,
    "background.color": n.background.color,
    "background.blur": n.background.blur,
    "background.zoom":
      typeof n.background.zoom === "number" ? n.background.zoom : 100,
  };

  const prevAvatar = previous?.profile.avatarDataUrl ?? null;
  const nextAvatar = n.profile.avatarDataUrl ?? null;
  if (prevAvatar !== nextAvatar) {
    updates["profile.avatarDataUrl"] = nextAvatar;
  }

  const prevBg = previous?.background.imageDataUrl ?? null;
  const nextBg = n.background.imageDataUrl ?? null;
  if (prevBg !== nextBg) {
    updates["background.imageDataUrl"] = nextBg;
  }

  return updates;
}

/**
 * Save page. Prefer delta updates so avatar/background base64
 * are not rewritten on every slider tick.
 */
export async function savePage(
  page: PageDocument,
  previous: PageDocument | null = null,
): Promise<void> {
  const db = requireDb();
  const ref = doc(db, "pages", page.uid);

  if (!previous) {
    // First write / unknown previous: full set (still needed for brand-new docs)
    await setDoc(
      ref,
      stripUndefined({
        ...page,
        updatedAt: Date.now(),
      }),
      { merge: true },
    );
    return;
  }

  // Skip network entirely if content identical
  if (pageContentKey(previous) === pageContentKey(page)) {
    return;
  }

  const updates = buildPageUpdate(previous, page);
  await updateDoc(ref, updates);
}

export async function patchPage(
  uid: string,
  partial: Partial<PageDocument>,
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "pages", uid), {
    ...stripUndefined(partial),
    updatedAt: Date.now(),
  });
}

/**
 * Deletes the public page. The usernames/{name} doc is kept on purpose:
 * handles are never re-issued, so old links can't point to someone else.
 */
export async function deletePage(uid: string): Promise<void> {
  await deleteDoc(doc(requireDb(), "pages", uid));
}

export async function userHasPage(uid: string): Promise<boolean> {
  const page = await getPageByUid(uid);
  return page !== null;
}
