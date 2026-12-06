import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGooglePopup,
  signOutFirebase,
} from '../lib/firebase';
import type { UserProfile } from '../types/college';

const PRIMARY_ADMIN_EMAIL = 'hnsonare12@gmail.com';

interface FirebaseContextValue {
  user: User | null;
  profile: UserProfile | null;
  isAdmin: boolean;
  authReady: boolean;
  authBusy: boolean;
  authError: string | null;
  signIn: () => Promise<User | null>;
  signOut: () => Promise<void>;
  updateOwnProfile: (updates: { displayName?: string; prn?: string; program?: string }) => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue | undefined>(undefined);

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 128);
}

export function FirebaseProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const syncUserProfile = useCallback(async (firebaseUser: User) => {
    const uid = sanitizeId(firebaseUser.uid);
    const email = (firebaseUser.email ?? '').trim().slice(0, 160);
    const displayName = (firebaseUser.displayName ?? email.split('@')[0] ?? 'KZSS Scholar')
      .trim()
      .slice(0, 100);

    const isPrimaryAdmin =
      Boolean(firebaseUser.emailVerified) && email.toLowerCase() === PRIMARY_ADMIN_EMAIL;

    let adminFlag = isPrimaryAdmin;
    if (!adminFlag && firebaseUser.emailVerified) {
      try {
        const adminDoc = await getDoc(doc(db, 'admins', uid));
        if (adminDoc.exists()) {
          adminFlag = true;
        }
      } catch {
        // Non-admin users do not have an admin marker; ignore
      }
    }
    setIsAdmin(adminFlag);

    const userPath = `users/${uid}`;
    try {
      const snap = await getDoc(doc(db, 'users', uid));
      if (snap.exists()) {
        const data = snap.data();
        setProfile({
          uid,
          email: String(data.email ?? email),
          displayName: String(data.displayName ?? displayName),
          role: adminFlag ? 'admin' : ((data.role as UserProfile['role']) ?? 'student'),
          prn: data.prn ? String(data.prn) : undefined,
          program: data.program ? String(data.program) : undefined,
        });
      } else {
        const initialRole = adminFlag ? 'admin' : 'student';
        await setDoc(doc(db, 'users', uid), {
          uid,
          email,
          displayName,
          role: initialRole,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setProfile({
          uid,
          email,
          displayName,
          role: initialRole,
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, userPath);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthError(null);
      if (nextUser) {
        try {
          await syncUserProfile(nextUser);
        } catch (err) {
          setAuthError(
            err instanceof Error ? 'Unable to load user profile.' : 'Authentication sync error.'
          );
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [syncUserProfile]);

  const signIn = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      const cred = await signInWithGooglePopup();
      return cred.user;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in cancelled or failed.';
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError('Google sign-in could not be completed. Please allow popups and try again.');
      }
      return null;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOutFirebase();
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const updateOwnProfile = useCallback(
    async (updates: { displayName?: string; prn?: string; program?: string }) => {
      if (!user) throw new Error('You must be signed in to update your profile.');
      const uid = sanitizeId(user.uid);
      const userPath = `users/${uid}`;
      const payload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
      };
      if (updates.displayName !== undefined) {
        const cleanName = updates.displayName.trim().slice(0, 100);
        if (cleanName.length < 1) throw new Error('Display name is required.');
        payload.displayName = cleanName;
      }
      if (updates.prn !== undefined) {
        payload.prn = updates.prn.trim().toUpperCase().slice(0, 32);
      }
      if (updates.program !== undefined) {
        payload.program = updates.program.trim().slice(0, 120);
      }
      try {
        await updateDoc(doc(db, 'users', uid), payload);
        setProfile((prev) =>
          prev
            ? {
                ...prev,
                ...(updates.displayName !== undefined
                  ? { displayName: String(payload.displayName) }
                  : {}),
                ...(updates.prn !== undefined ? { prn: String(payload.prn) } : {}),
                ...(updates.program !== undefined ? { program: String(payload.program) } : {}),
              }
            : prev
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    },
    [user]
  );

  return (
    <FirebaseContext.Provider
      value={{
        user,
        profile,
        isAdmin,
        authReady,
        authBusy,
        authError,
        signIn,
        signOut,
        updateOwnProfile,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const ctx = useContext(FirebaseContext);
  if (!ctx) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return ctx;
}
