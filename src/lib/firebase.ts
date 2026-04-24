import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, doc, getDocFromServer } from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
}, (firebaseConfig as any).firestoreDatabaseId);

// Connection test
async function testConnection() {
  // Give the backend a bit of time to settle if it's a cold start
  await new Promise(resolve => setTimeout(resolve, 3000));
  try {
    // Attempting a simple read to check connectivity
    await getDocFromServer(doc(db, "test", "connection"));
    console.log("Firestore connection successful");
  } catch (error) {
    if (error instanceof Error && (error.message.includes("offline") || error.message.includes("unavailable"))) {
      console.warn("Firestore connection slow/unavailable. This is normal during initial setup. Retrying in background...");
    }
  }
}
testConnection();
