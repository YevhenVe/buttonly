import {
  applyActionCode,
  confirmPasswordReset,
  verifyPasswordResetCode,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  EmailAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  deleteUser,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { errorCode } from "./authErrors";
import { getFirebaseAuth } from "./client";

function requireAuth() {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase is not configured");
  return auth;
}

/**
 * Creates the account and mails a confirmation link. The public handle is
 * claimed separately, once the address is confirmed — Firestore rules
 * reject the claim until then, which is what blocks scripted sign-ups.
 * The wanted handle is kept as displayName, so the claim step can offer it
 * after a reload, in another tab or on another device.
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  username: string,
): Promise<User> {
  const auth = requireAuth();
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  await sendEmailVerification(cred.user);
  // Best-effort: without it the user just types the name again.
  await updateProfile(cred.user, { displayName: username }).catch(() => {});
  return cred.user;
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<User> {
  const auth = requireAuth();
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function signInWithGoogle(): Promise<User> {
  const auth = requireAuth();
  const provider = new GoogleAuthProvider();
  const cred = await signInWithPopup(auth, provider);
  return cred.user;
}

/** Succeeds for unknown emails too, so it never reveals who has an account. */
export async function sendPasswordReset(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(requireAuth(), email);
  } catch (err: unknown) {
    if (errorCode(err) !== "auth/user-not-found") throw err;
  }
}

/** Email the reset link belongs to; does not use the link up. */
export async function checkResetCode(code: string): Promise<string> {
  return verifyPasswordResetCode(requireAuth(), code);
}

export async function resetPassword(
  code: string,
  password: string,
): Promise<void> {
  await confirmPasswordReset(requireAuth(), code, password);
}

/**
 * Uses up an emailed link that confirms or restores an address. Returns true
 * when this browser is signed in to an account that is now confirmed.
 */
export async function applyEmailCode(code: string): Promise<boolean> {
  const auth = requireAuth();
  await applyActionCode(auth, code);
  await auth.authStateReady();
  if (!auth.currentUser) return false;
  // The link already worked: a failed refresh must not look like a bad link.
  return refreshVerification(auth.currentUser).catch(() => false);
}

export async function resendVerification(user: User): Promise<void> {
  await sendEmailVerification(user);
}

/**
 * Re-reads the account after the user opens the emailed link. The ID token
 * must be force-refreshed too: `reload()` alone updates `user.emailVerified`
 * but leaves the cached token claiming `email_verified: false`, which is
 * what Firestore rules actually read.
 */
export async function refreshVerification(user: User): Promise<boolean> {
  await user.reload();
  await user.getIdToken(true);
  return user.emailVerified;
}

/** True when the account signs in with email + password (not Google). */
export function usesPassword(user: User): boolean {
  return user.providerData.some((p) => p.providerId === "password");
}

/**
 * Firebase refuses to delete an account without a recent sign-in, so the
 * user proves it again: password accounts type it, Google opens a popup.
 */
export async function reauthenticate(
  user: User,
  password?: string,
): Promise<void> {
  if (usesPassword(user)) {
    const cred = EmailAuthProvider.credential(user.email ?? "", password ?? "");
    await reauthenticateWithCredential(user, cred);
  } else {
    await reauthenticateWithPopup(user, new GoogleAuthProvider());
  }
}

/** Deletes the Firebase Auth account; the user is signed out by Firebase. */
export async function deleteAuthUser(user: User): Promise<void> {
  await deleteUser(user);
}

export async function logOut(): Promise<void> {
  const auth = requireAuth();
  await signOut(auth);
}
