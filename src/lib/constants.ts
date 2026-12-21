import type { StoryPart } from "./types";

// Shot types you can tag a shot with
export const SHOT_TYPES = ["Wide", "Close-up", "Talking head", "POV", "B-roll", "Timelapse", "Detail"];

// What a shot is for, beyond its story part
export const SHOT_PURPOSES = ["Thumbnail", "Short", "Sets up later", "Payoff", "Transition"];

// The story parts a new project starts with
export const DEFAULT_PARTS: Omit<StoryPart, "id">[] = [
	{ name: "Hook", goal: "Why keep watching?" },
	{ name: "Setup", goal: "What's going on, and what's at stake." },
	{ name: "Main moment", goal: "The thing the video is about." },
	{ name: "Ending", goal: "The payoff and how it felt." },
];

// Makes a short random id for story parts
export function makeId(): string {
	return crypto.randomUUID().slice(0, 8);
}
