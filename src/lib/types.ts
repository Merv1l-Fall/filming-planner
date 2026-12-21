// One part of the story, like "Hook" or "Ending"
export interface StoryPart {
	id: string;
	name: string;
	goal: string;
}

// One video project
export interface Project {
	id: string;
	ownerId: string;
	name: string;
	date: string;
	parts: StoryPart[];
	notes: string;
	archived: boolean;
	createdAt: number;
}

// One shot in a project
export interface Shot {
	id: string;
	partId: string;
	text: string;
	note: string;
	types: string[];
	purposes: string[];
	must: boolean;
	done: boolean;
	order: number;
}

// What you type in when making or editing a project
export interface ProjectInput {
	name: string;
	date: string;
	parts: StoryPart[];
}

// What you type in when making or editing a shot
export type ShotInput = Omit<Shot, "id" | "order">;

// The JSON format used by Import and Copy as JSON
export interface ProjectJson {
	name: string;
	date?: string;
	notes?: string;
	parts: {
		name: string;
		goal?: string;
		shots?: {
			text: string;
			note?: string;
			types?: string[];
			for?: string[];
			must?: boolean;
			done?: boolean;
		}[];
	}[];
}
