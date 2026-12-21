import type { Project, ProjectJson, Shot } from "./types";

const MAX_SHOTS = 450;

// Checks that a value is a list of strings
function isStringList(value: unknown): value is string[] {
	return Array.isArray(value) && value.every((item) => typeof item === "string");
}

// Reads pasted JSON and checks it has the right shape. Throws a readable error if not.
export function parseProjectJson(text: string): ProjectJson {
	let data: unknown;
	try {
		data = JSON.parse(text);
	} catch {
		throw new Error("That isn't valid JSON. Check that you copied the whole block.");
	}
	const project = data as ProjectJson;
	if (!project || typeof project !== "object") throw new Error("The JSON should be one project object.");
	if (typeof project.name !== "string" || !project.name.trim()) throw new Error("The project needs a \"name\".");
	if (project.date !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(project.date)) throw new Error("\"date\" should look like 2026-12-26.");
	if (!Array.isArray(project.parts) || !project.parts.length) throw new Error("The project needs at least one item in \"parts\".");
	let shotCount = 0;
	project.parts.forEach((part, partIndex) => {
		if (typeof part?.name !== "string" || !part.name.trim()) throw new Error(`Part ${partIndex + 1} needs a "name".`);
		(part.shots ?? []).forEach((shot, shotIndex) => {
			shotCount += 1;
			const where = `${part.name}, shot ${shotIndex + 1}`;
			if (typeof shot?.text !== "string" || !shot.text.trim()) throw new Error(`${where} needs a "text".`);
			if (shot.types !== undefined && !isStringList(shot.types)) throw new Error(`${where}: "types" should be a list of words.`);
			if (shot.for !== undefined && !isStringList(shot.for)) throw new Error(`${where}: "for" should be a list of words.`);
		});
	});
	if (shotCount > MAX_SHOTS) throw new Error(`That's ${shotCount} shots. The limit is ${MAX_SHOTS} per import.`);
	return project;
}

// Turns a project and its shots into the same JSON format Import uses
export function projectToJson(project: Project, shots: Shot[]): string {
	const json: ProjectJson = {
		name: project.name,
		date: project.date || undefined,
		notes: project.notes || undefined,
		parts: project.parts.map((part) => ({
			name: part.name,
			goal: part.goal,
			shots: shots.filter((shot) => shot.partId === part.id).map((shot) => ({
				text: shot.text,
				note: shot.note || undefined,
				types: shot.types,
				for: shot.purposes,
				must: shot.must,
				done: shot.done,
			})),
		})),
	};
	return JSON.stringify(json, null, "\t");
}
