import {
	collection,
	doc,
	query,
	where,
	orderBy,
	onSnapshot,
	addDoc,
	updateDoc,
	deleteDoc,
	writeBatch,
	type Unsubscribe,
} from "firebase/firestore";
import { getDb } from "./firebase";
import { makeId } from "./constants";
import type { Project, ProjectInput, ProjectJson, Shot, ShotInput } from "./types";

const PROJECTS = "projects";
const SHOTS = "shots";

// Path to a project's shots
function shotsPath(projectId: string): string {
	return `${PROJECTS}/${projectId}/${SHOTS}`;
}

// Listens to all projects owned by a user
export function subscribeToProjects(ownerId: string, onData: (projects: Project[]) => void, onError: (error: Error) => void): Unsubscribe {
	const projectsQuery = query(collection(getDb(), PROJECTS), where("ownerId", "==", ownerId));
	return onSnapshot(projectsQuery, (snapshot) => {
		const projects = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Project);
		onData(projects);
	}, (error) => {
		console.error("Error while loading projects:", error);
		onError(error);
	});
}

// Listens to one project
export function subscribeToProject(projectId: string, onData: (project: Project | null) => void, onError: (error: Error) => void): Unsubscribe {
	return onSnapshot(doc(getDb(), PROJECTS, projectId), (snapshot) => {
		onData(snapshot.exists() ? ({ id: snapshot.id, ...snapshot.data() } as Project) : null);
	}, (error) => {
		console.error("Error while loading project:", error);
		onError(error);
	});
}

// Listens to the shots in a project, in order
export function subscribeToShots(projectId: string, onData: (shots: Shot[]) => void, onError: (error: Error) => void): Unsubscribe {
	const shotsQuery = query(collection(getDb(), shotsPath(projectId)), orderBy("order"));
	return onSnapshot(shotsQuery, (snapshot) => {
		const shots = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }) as Shot);
		onData(shots);
	}, (error) => {
		console.error("Error while loading shots:", error);
		onError(error);
	});
}

// Creates a new, empty project and returns its id
export async function createProject(ownerId: string, input: ProjectInput): Promise<string> {
	try {
		const data: Omit<Project, "id"> = { ...input, ownerId, notes: "", archived: false, createdAt: Date.now() };
		const ref = await addDoc(collection(getDb(), PROJECTS), data);
		return ref.id;
	} catch (error) {
		console.error("Error while creating project:", error);
		throw error;
	}
}

// Saves changes to a project
export async function updateProject(projectId: string, data: Partial<Omit<Project, "id" | "ownerId">>): Promise<void> {
	try {
		await updateDoc(doc(getDb(), PROJECTS, projectId), data);
	} catch (error) {
		console.error("Error while saving project:", error);
		throw error;
	}
}

// Deletes a project and all of its shots
export async function deleteProject(projectId: string, shots: Shot[]): Promise<void> {
	try {
		const batch = writeBatch(getDb());
		shots.forEach((shot) => batch.delete(doc(getDb(), shotsPath(projectId), shot.id)));
		await batch.commit();
		await deleteDoc(doc(getDb(), PROJECTS, projectId));
	} catch (error) {
		console.error("Error while deleting project:", error);
		throw error;
	}
}

// Adds a shot at the end of the list
export async function addShot(projectId: string, input: ShotInput, order: number): Promise<void> {
	try {
		await addDoc(collection(getDb(), shotsPath(projectId)), { ...input, order });
	} catch (error) {
		console.error("Error while adding shot:", error);
		throw error;
	}
}

// Saves changes to a shot
export async function updateShot(projectId: string, shotId: string, data: Partial<ShotInput>): Promise<void> {
	try {
		await updateDoc(doc(getDb(), shotsPath(projectId), shotId), data);
	} catch (error) {
		console.error("Error while saving shot:", error);
		throw error;
	}
}

// Deletes one shot
export async function deleteShot(projectId: string, shotId: string): Promise<void> {
	try {
		await deleteDoc(doc(getDb(), shotsPath(projectId), shotId));
	} catch (error) {
		console.error("Error while deleting shot:", error);
		throw error;
	}
}

// Creates a project and all its shots from imported JSON, returns the new id
export async function importProject(ownerId: string, json: ProjectJson): Promise<string> {
	try {
		const batch = writeBatch(getDb());
		const projectRef = doc(collection(getDb(), PROJECTS));
		const parts = json.parts.map((part) => ({ id: makeId(), name: part.name, goal: part.goal ?? "" }));
		batch.set(projectRef, {
			ownerId,
			name: json.name,
			date: json.date ?? "",
			notes: json.notes ?? "",
			parts,
			archived: false,
			createdAt: Date.now(),
		});
		let order = 0;
		json.parts.forEach((part, index) => {
			(part.shots ?? []).forEach((shot) => {
				order += 1;
				const shotRef = doc(collection(getDb(), shotsPath(projectRef.id)));
				batch.set(shotRef, {
					partId: parts[index].id,
					text: shot.text,
					note: shot.note ?? "",
					types: shot.types ?? [],
					purposes: shot.for ?? [],
					must: shot.must ?? false,
					done: shot.done ?? false,
					order,
				});
			});
		});
		await batch.commit();
		return projectRef.id;
	} catch (error) {
		console.error("Error while importing project:", error);
		throw error;
	}
}
