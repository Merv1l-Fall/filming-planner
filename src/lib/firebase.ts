import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, connectAuthEmulator, type Auth } from "firebase/auth";
import { getFirestore, connectFirestoreEmulator, type Firestore } from "firebase/firestore";

const FIREBASE_CONFIG = {
	apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
	authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
	projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
	storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
	messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
	appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
export const USE_EMULATORS = process.env.NEXT_PUBLIC_USE_EMULATORS === "true";
const EMULATOR_PROJECT_ID = "demo-filming-planner";
const AUTH_EMULATOR_URL = "http://127.0.0.1:9099";
const FIRESTORE_EMULATOR_HOST = "127.0.0.1";
const FIRESTORE_EMULATOR_PORT = 8080;

// Starts Firebase once, and points it at the emulators when asked
function startFirebase(): FirebaseApp {
	if (getApps().length) return getApp();
	const config = USE_EMULATORS
		? { apiKey: "demo-key", authDomain: "localhost", projectId: EMULATOR_PROJECT_ID }
		: FIREBASE_CONFIG;
	const app = initializeApp(config);
	if (USE_EMULATORS) {
		connectAuthEmulator(getAuth(app), AUTH_EMULATOR_URL, { disableWarnings: true });
		connectFirestoreEmulator(getFirestore(app), FIRESTORE_EMULATOR_HOST, FIRESTORE_EMULATOR_PORT);
	}
	return app;
}

// Gives the Auth instance. Only call this in the browser.
export function getFirebaseAuth(): Auth {
	return getAuth(startFirebase());
}

// Gives the Firestore instance. Only call this in the browser.
export function getDb(): Firestore {
	return getFirestore(startFirebase());
}
