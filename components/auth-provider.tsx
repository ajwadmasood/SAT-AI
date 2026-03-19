"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { User, browserLocalPersistence, onAuthStateChanged, setPersistence } from "firebase/auth";
import { auth, hasFirebaseConfig } from "@/lib/firebase";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  hasConfig: boolean;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  hasConfig: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth || !hasFirebaseConfig) {
      setLoading(false);
      return;
    }

    setPersistence(auth, browserLocalPersistence).catch(() => {
      // Keep auth usable even if the browser rejects persistence changes.
    });

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, hasConfig: hasFirebaseConfig }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
