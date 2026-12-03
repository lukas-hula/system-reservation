
import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator } from "firebase/firestore";
import { getAuth, connectAuthEmulator } from "firebase/auth";

/**
 * Konfigurace vašeho Firebase projektu: system-reservation-8557b
 */
const firebaseConfig = {
  apiKey: "AIzaSyBUHfV1W0jMCQgTqI7fWqd7DlJ6KzM4Qq4",
  authDomain: "system-reservation-8557b.firebaseapp.com",
  projectId: "system-reservation-8557b",
  storageBucket: "system-reservation-8557b.firebasestorage.app",
  messagingSenderId: "223048329089",
  appId: "1:223048329089:web:83c1c310dad7b47c5c6a80",
  measurementId: "G-R7DWNL3GP0"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Local development (`npm run dev`) talks to the Firestore and Auth emulators,
// never to production. Set VITE_FIRESTORE_EMULATOR=off in .env.local to opt out.
if (import.meta.env.DEV && import.meta.env.VITE_FIRESTORE_EMULATOR !== "off") {
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
}
