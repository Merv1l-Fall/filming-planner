"use client";

import { useEffect, useState } from "react";
import type { Unsubscribe } from "firebase/firestore";
import { subscribeToProject, subscribeToProjects, subscribeToShots } from "./projects";
import type { Project, Shot } from "./types";

interface LiveData<T> {
	data: T;
	loading: boolean;
	error: string;
}

const LOAD_ERROR = "Couldn't load your data. Check your connection.";
const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 1500;

// Listens to live data and tries again a few times if it fails.
// A new project can be read a moment before the server has saved it, which fails once.
function useLiveData<T>(key: string, empty: T, subscribe: (onData: (data: T) => void, onError: () => void) => Unsubscribe): LiveData<T> {
	const [state, setState] = useState<LiveData<T>>({ data: empty, loading: true, error: "" });

	useEffect(() => {
		let unsubscribe: Unsubscribe | null = null;
		let retryTimer: ReturnType<typeof setTimeout> | null = null;
		let attempts = 0;

		// Starts listening, and plans a retry on error
		function listen() {
			unsubscribe = subscribe((data) => {
				attempts = 0;
				setState({ data, loading: false, error: "" });
			}, () => {
				attempts += 1;
				if (attempts <= MAX_RETRIES) {
					retryTimer = setTimeout(listen, RETRY_DELAY_MS);
				} else {
					setState((old) => ({ ...old, loading: false, error: LOAD_ERROR }));
				}
			});
		}

		listen();
		return () => {
			if (retryTimer) clearTimeout(retryTimer);
			if (unsubscribe) unsubscribe();
		};
	}, [key]);

	return state;
}

// Keeps a live list of the user's projects
export function useProjects(ownerId: string): LiveData<Project[]> {
	return useLiveData<Project[]>(ownerId, [], (onData, onError) => subscribeToProjects(ownerId, onData, onError));
}

// Keeps one project up to date
export function useProject(projectId: string): LiveData<Project | null> {
	return useLiveData<Project | null>(projectId, null, (onData, onError) => subscribeToProject(projectId, onData, onError));
}

// Keeps a project's shots up to date
export function useShots(projectId: string): LiveData<Shot[]> {
	return useLiveData<Shot[]>(projectId, [], (onData, onError) => subscribeToShots(projectId, onData, onError));
}
