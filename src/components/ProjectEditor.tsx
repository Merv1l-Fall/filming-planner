"use client";

import { useState, type FormEvent } from "react";
import Modal from "./Modal";
import { DEFAULT_PARTS, makeId } from "@/lib/constants";
import type { Project, ProjectInput, StoryPart } from "@/lib/types";

interface ProjectEditorProps {
	project: Project | null;
	usedPartIds: string[];
	onSave: (input: ProjectInput) => Promise<void>;
	onClose: () => void;
}

// Form for making a new project or editing its name, date and story parts
export default function ProjectEditor({ project, usedPartIds, onSave, onClose }: ProjectEditorProps) {
	const [name, setName] = useState(project?.name ?? "");
	const [date, setDate] = useState(project?.date ?? "");
	const [parts, setParts] = useState<StoryPart[]>(project?.parts ?? DEFAULT_PARTS.map((part) => ({ ...part, id: makeId() })));
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	// Changes one field of one story part
	function changePart(id: string, field: "name" | "goal", value: string) {
		setParts(parts.map((part) => (part.id === id ? { ...part, [field]: value } : part)));
	}

	// Moves a story part up or down
	function movePart(index: number, step: number) {
		const target = index + step;
		if (target < 0 || target >= parts.length) return;
		const next = [...parts];
		[next[index], next[target]] = [next[target], next[index]];
		setParts(next);
	}

	// Removes a story part, unless it still has shots
	function removePart(id: string) {
		if (usedPartIds.includes(id)) return setError("Move or delete the shots in that part first.");
		setParts(parts.filter((part) => part.id !== id));
	}

	// Saves the project and closes the form
	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		const cleanParts = parts.map((part) => ({ ...part, name: part.name.trim(), goal: part.goal.trim() })).filter((part) => part.name);
		if (!name.trim()) return setError("Give the project a name.");
		if (!cleanParts.length) return setError("Add at least one story part.");
		setSaving(true);
		try {
			await onSave({ name: name.trim(), date, parts: cleanParts });
			onClose();
		} catch {
			setError("Couldn't save. Try again.");
			setSaving(false);
		}
	}

	return (
		<Modal title={project ? "Edit project" : "New project"} onClose={onClose}>
			<form className="form" onSubmit={handleSubmit}>
				<label>
					Name
					<input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Lemmy tribute vlog" autoFocus />
				</label>
				<label>
					Shoot date
					<input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
				</label>
				<fieldset className="parts-editor">
					<legend>Story parts</legend>
					{parts.map((part, index) => (
						<div className="part-edit" key={part.id}>
							<div className="part-edit-fields">
								<input type="text" value={part.name} onChange={(e) => changePart(part.id, "name", e.target.value)} placeholder="Part name" aria-label="Part name" />
								<input type="text" value={part.goal} onChange={(e) => changePart(part.id, "goal", e.target.value)} placeholder="Its job in the story" aria-label="Part goal" />
							</div>
							<div className="part-edit-actions">
								<button className="icon-btn" type="button" onClick={() => movePart(index, -1)} aria-label="Move up">↑</button>
								<button className="icon-btn" type="button" onClick={() => movePart(index, 1)} aria-label="Move down">↓</button>
								<button className="icon-btn" type="button" onClick={() => removePart(part.id)} aria-label="Remove part">✕</button>
							</div>
						</div>
					))}
					<button className="btn small" type="button" onClick={() => setParts([...parts, { id: makeId(), name: "", goal: "" }])}>+ Add part</button>
				</fieldset>
				{error && <p className="error">{error}</p>}
				<div className="form-actions">
					<button className="btn primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
				</div>
			</form>
		</Modal>
	);
}
