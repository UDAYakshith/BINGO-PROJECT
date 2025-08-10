import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithRedirect, getRedirectResult, signOut } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAxwhrU5YLrhUp9HGzMB2OLq_SNtqWFrL0",
  authDomain: `${import.meta.env.VITE_FIREBASE_PROJECT_ID || "bingo-51d5f"}.firebaseapp.com`,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "bingo-51d5f",
  storageBucket: `${import.meta.env.VITE_FIREBASE_PROJECT_ID || "bingo-51d5f"}.firebasestorage.app`,
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:562999965333:web:047265229368366570cd9c",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => {
  return signInWithRedirect(auth, googleProvider);
};

export const handleAuthRedirect = async () => {
  try {
    const result = await getRedirectResult(auth);
    return result;
  } catch (error) {
    console.error("Auth redirect error:", error);
    throw error;
  }
};

export const signOutUser = () => {
  return signOut(auth);
};
