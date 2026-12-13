import { useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signOut as fbSignOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc, onSnapshot } from "firebase/firestore";
import { auth, db, firebaseReady } from "../config/firebase.js";
import { SITE_URL } from "../firebase-config.js";
import { AuthContext, friendlyAuthError } from "./useAuth.js";

const ACTION_CODE_SETTINGS = { url: SITE_URL, handleCodeInApp: false };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [verified, setVerified] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(firebaseReady);

  useEffect(() => {
    if (!firebaseReady) return undefined;
    let unsubProfile = () => {};

    const unsubAuth = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setVerified(u?.emailVerified === true);
      setLoading(false);
      unsubProfile();

      if (u) {
        (async () => {
          const ref = doc(db, "users", u.uid);
          const snap = await getDoc(ref).catch(() => null);
          if (snap && !snap.exists()) {
            await setDoc(ref, { email: u.email, favorites: [] }).catch(() => {});
          }
        })();
        unsubProfile = onSnapshot(
          doc(db, "users", u.uid),
          (d) => setProfile(d.exists() ? d.data() : null),
          () => setProfile(null),
        );
      } else {
        setProfile(null);
      }
    });

    return () => {
      unsubAuth();
      unsubProfile();
    };
  }, []);

  async function signUp(email, password) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, "users", cred.user.uid), { email, favorites: [] });
    await sendEmailVerification(cred.user, ACTION_CODE_SETTINGS);
    return cred.user;
  }

  async function signIn(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  async function resetPassword(email) {
    return sendPasswordResetEmail(auth, email, ACTION_CODE_SETTINGS);
  }

  async function resendVerification() {
    if (auth?.currentUser) {
      await sendEmailVerification(auth.currentUser, ACTION_CODE_SETTINGS);
    }
  }

  async function refreshUser() {
    if (!auth?.currentUser) return;
    await auth.currentUser.reload();
    setVerified(auth.currentUser.emailVerified === true);
  }

  async function signOut() {
    return fbSignOut(auth);
  }

  const favorites = Array.isArray(profile?.favorites) ? profile.favorites : [];
  const isAdmin = profile?.admin === true;

  async function toggleFavorite(arcadeId) {
    if (!user || !verified || !db) return;
    const ref = doc(db, "users", user.uid);
    const next = favorites.includes(arcadeId)
      ? favorites.filter((f) => f !== arcadeId)
      : [...favorites, arcadeId];
    await updateDoc(ref, { favorites: next });
  }

  const value = {
    firebaseReady,
    user,
    profile,
    loading,
    isAdmin,
    verified,
    favorites,
    signUp,
    signIn,
    signOut,
    resetPassword,
    resendVerification,
    refreshUser,
    toggleFavorite,
    friendlyAuthError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
