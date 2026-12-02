"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase/client";
import { sessionDeadline, signedInAt } from "@/lib/session";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  configured: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  configured: false,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const configured = isFirebaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(configured);

  useEffect(() => {
    if (!configured) return;

    const auth = getFirebaseAuth();
    if (!auth) {
      queueMicrotask(() => setLoading(false));
      return;
    }

    let cancelled = false;
    const unsub = onAuthStateChanged(auth, async (u) => {
      const expired =
        u !== null && sessionDeadline(await signedInAt(u)).at <= Date.now();
      // Signed out or switched accounts while waiting: a newer call handles it.
      if (cancelled || auth.currentUser !== u) return;
      if (expired) {
        // Fires this listener again with null.
        await signOut(auth);
        return;
      }
      setUser(u);
      setLoading(false);
    });
    return () => {
      cancelled = true;
      unsub();
    };
  }, [configured]);

  const value = useMemo(
    () => ({
      user,
      loading: configured ? loading : false,
      configured,
    }),
    [user, loading, configured],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
