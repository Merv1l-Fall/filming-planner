"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { GoogleAuthProvider, onAuthStateChanged, signInAnonymously, signInWithPopup, signOut, type User } from "firebase/auth";
import { getFirebaseAuth, USE_EMULATORS } from "@/lib/firebase";

const UserContext = createContext<User | null>(null);

// Gives the signed-in user. Only use inside AuthGate.
export function useUser(): User {
	const user = useContext(UserContext);
	if (!user) throw new Error("useUser must be used inside AuthGate");
	return user;
}

// Signs the user out
export async function logOut(): Promise<void> {
	try {
		await signOut(getFirebaseAuth());
	} catch (error) {
		console.error("Error while signing out:", error);
		throw error;
	}
}

// Shows a sign-in screen until the user is signed in
export default function AuthGate({ children }: { children: ReactNode }) {
	const [user, setUser] = useState<User | null>(null);
	const [checking, setChecking] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		return onAuthStateChanged(getFirebaseAuth(), (current) => {
			setUser(current);
			setChecking(false);
		});
	}, []);

	// Opens the Google sign-in popup
	async function handleGoogleSignIn() {
		setError("");
		try {
			await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
		} catch (error) {
			console.error("Error while signing in:", error);
			setError("Sign-in didn't work. Try again.");
		}
	}

	// Signs in as a test user (emulator only)
	async function handleTestSignIn() {
		try {
			await signInAnonymously(getFirebaseAuth());
		} catch (error) {
			console.error("Error while signing in:", error);
			setError("Test sign-in didn't work. Are the emulators running?");
		}
	}

	if (checking) return <main className="center"><p className="muted">Loading...</p></main>;

	if (!user) {
		return (
			<main className="center signin">
				<h1>Filming planner</h1>
				<p className="muted">Plan your shots by story part, then tick them off on the day.</p>
				<button className="btn primary" type="button" onClick={handleGoogleSignIn}>Sign in with Google</button>
				{USE_EMULATORS && <button className="btn" type="button" onClick={handleTestSignIn}>Test sign-in (emulator)</button>}
				{error && <p className="error">{error}</p>}
			</main>
		);
	}

	return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}
