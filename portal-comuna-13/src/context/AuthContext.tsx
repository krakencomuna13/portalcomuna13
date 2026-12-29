'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { getAuth, onAuthStateChanged, signInWithPopup, GoogleAuthProvider, signOut, User } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { app } from '@/lib/firebase/config';

let auth: ReturnType<typeof getAuth> | null = null;
try {
  if (process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
    auth = getAuth(app);
  }
} catch {
  auth = null;
}
const db = getFirestore(app);

type UserRole = 'superadmin' | 'turista' | 'comercio';

interface AuthUser {
  user: User;
  rol: UserRole;
}

const AuthContext = createContext<{ currentUser: AuthUser | null }>({ currentUser: null });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    return if (!auth) { setLoading(false); return; } const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setCurrentUser(null);
        return;
      }

      // Lógica de roles
      let rol: UserRole = 'turista';
      if (firebaseUser.email === 'portalcomuna13@gmail.com') {
        rol = 'superadmin';
      } else {
        const userDoc = await getDoc(doc(db, 'usuarios', firebaseUser.uid));
        if (userDoc.exists()) {
          rol = userDoc.data().rol;
        } else {
          await setDoc(doc(db, 'usuarios', firebaseUser.uid), { rol: 'turista', email: firebaseUser.email });
        }
      }
      setCurrentUser({ user: firebaseUser, rol });
    });
  }, []);

  return <AuthContext.Provider value={{ currentUser }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
