import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBHK9wvfOPGKCMhSt-5_oauUhazdZ_IHNI",
  authDomain: "health-planner-bf930.firebaseapp.com",
  projectId: "health-planner-bf930",
  storageBucket: "health-planner-bf930.firebasestorage.app",
  messagingSenderId: "986258950789",
  appId: "1:986258950789:web:9b4549bdc5d74e0522f7ec",
  measurementId: "G-SM27R7PK8H",
};

const app = initializeApp(firebaseConfig);

// ป้องกัน error analytics ตอน dev ที่ไม่ใช่ https
isSupported().then((ok) => {
  if (ok) getAnalytics(app);
});

export const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  const res = await signInWithPopup(auth, googleProvider);
  return res.user; // { uid, displayName, email, photoURL, ... }
}

export async function signOutUser() {
  await signOut(auth);
}

export function onAuth(cb) {
  return onAuthStateChanged(auth, cb);
}
