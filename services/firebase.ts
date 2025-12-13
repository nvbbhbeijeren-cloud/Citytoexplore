
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import 'firebase/compat/firestore';
import 'firebase/compat/storage';
import 'firebase/compat/analytics';

// Jouw specifieke Firebase configuratie voor 'citytoexplore-db127'
const firebaseConfig = {
  apiKey: "AIzaSyAdvMizwLA7j9ac_DDP79sM44c5I9_YB0I",
  authDomain: "citytoexplore-db127.firebaseapp.com",
  projectId: "citytoexplore-db127",
  storageBucket: "citytoexplore-db127.firebasestorage.app",
  messagingSenderId: "1091521302686",
  appId: "1:1091521302686:web:34e6df060f76567579eb8f",
  measurementId: "G-BTYKNE09CE"
};

// Initialize Firebase
// Check if already initialized
const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(firebaseConfig);

// Initialize Analytics (safely)
let analytics = null;
if (typeof window !== 'undefined' && firebase.analytics) {
  try {
    analytics = firebase.analytics();
  } catch (err) {
    console.warn("Firebase Analytics not supported in this environment:", err);
  }
}

// Initialize Services (Namespaced)
export const auth = firebase.auth();
export const db = firebase.firestore();
export const storage = firebase.storage();
export const googleProvider = new firebase.auth.GoogleAuthProvider();

export default app;
