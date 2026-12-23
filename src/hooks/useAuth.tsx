import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '@/firebase/config';

interface AuthContextValue {
  user: User | null;
  isAdmin: boolean;
  isDemoAdmin: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  enterDemoAdmin: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const DEMO_ADMIN_KEY = 'rc_demo_admin_session';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isDemoAdmin, setIsDemoAdmin] = useState(() => {
    if (isFirebaseConfigured) return false;
    return sessionStorage.getItem(DEMO_ADMIN_KEY) === 'true';
  });
  const [loading, setLoading] = useState(isFirebaseConfigured);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setIsAdmin(false);
        setLoading(false);
        return;
      }

      try {
        // Check custom claim first
        const token = await currentUser.getIdTokenResult();
        if (token.claims.admin === true) {
          setIsAdmin(true);
        } else if (db) {
          // Check /admins/{uid} document
          const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
          setIsAdmin(adminDoc.exists());
        } else {
          setIsAdmin(false);
        }
      } catch {
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error(
        'Firebase is not yet configured in .env. Use Preview Admin Mode below to explore the dashboard, or add your Firebase keys to enable live authentication.'
      );
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    const token = await cred.user.getIdTokenResult();
    let authorized = token.claims.admin === true;
    if (!authorized && db) {
      const adminDoc = await getDoc(doc(db, 'admins', cred.user.uid));
      authorized = adminDoc.exists();
    }
    if (!authorized) {
      await signOut(auth);
      throw new Error('This account is not authorized as a Ruchi Creation administrator.');
    }
    setIsAdmin(true);
  };

  const logout = async () => {
    if (isDemoAdmin) {
      sessionStorage.removeItem(DEMO_ADMIN_KEY);
      setIsDemoAdmin(false);
      return;
    }
    if (auth) {
      await signOut(auth);
    }
    setIsAdmin(false);
  };

  const enterDemoAdmin = () => {
    if (isFirebaseConfigured) return;
    sessionStorage.setItem(DEMO_ADMIN_KEY, 'true');
    setIsDemoAdmin(true);
  };

  return (
    <AuthContext.Provider
      value={{ user, isAdmin, isDemoAdmin, loading, login, logout, enterDemoAdmin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
