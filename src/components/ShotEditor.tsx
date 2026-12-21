"use client";

import { useState, type FormEvent } from "react";
import Modal from "./Modal";
import TagPicker from "./TagPicker";
import { SHOT_PURPOSES, SHOT_TYPES } from "@/lib/constants";
import type { Shot, ShotInput, StoryPart } from "@/lib/types";

interface ShotEditorProps {
	parts: StoryPart[];
	shot: Shot | null;
	startPartId: string;
	onSave: (input: ShotInput) => Promise<void>;
	onDelete: (() => Promise<void>) | null;
	onClose: () => void;
}

// Form for adding a new shot or editing one
export default function ShotEditor({ parts, shot, startPartId, onSave, onDelete, onClose }: ShotEditorProps) {
	const [text, setText] = useState(shot?.text ?? "");
	const [note, setNote] = useState(shot?.note ?? "");
	const [partId, setPartId] = useState(shot?.partId ?? startPartId);
	const [types, setTypes] = useState<string[]>(shot?.types ?? []);
	const [purposes, setPurposes] = useState<string[]>(shot?.purposes ?? []);
	const [must, setMust] = useState(shot?.must ?? false);
	const [saving, setSaving] = useState(false);
	const [sureDelete, setSureDelete] = useState(false);
	const [error, setError] = useState("");

	// Saves the shot and closes the form
	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		if (!text.trim()) return setError("Write what the shot is.");
		setSaving(true);
		try {
			await onSave({ text: text.trim(), note: note.trim(), partId, types, purposes, must, done: shot?.done ?? false });
			onClose();
		} catch {
			setError("Couldn't save. Try again.");
			setSaving(false);
		}
	}

	// Deletes the shot after a second tap
	async function handleDelete() {
		if (!onDelete) return;
		if (!sureDelete) return setSureDelete(true);
		try {
			await onDelete();
			onClose();
		} catch {
			setError("Couldn't delete. Try again.");
		}
	}

	return (
		<Modal title={shot ? "Edit shot" : "New shot"} onClose={onClose}>
			<form className="form" onSubmit={handleSubmit}>
				<label>
					Shot
					<input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="What to film" autoFocus />
				</label>
				<label>
					Note
					<textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Framing, who to ask, reminders" rows={2} />
				</label>
				<label>
					Story part
					<select value={partId} onChange={(e) => setPartId(e.target.value)}>
						{parts.map((part) => <option key={part.id} value={part.id}>{part.name}</option>)}
					</select>
				</label>
				<TagPicker label="Type" options={SHOT_TYPES} selected={types} onChange={setTypes} />
				<TagPicker label="For" options={SHOT_PURPOSES} selected={purposes} onChange={setPurposes} accent />
				<label className="check-label">
					<input type="checkbox" checked={must} onChange={(e) => setMust(e.target.checked)} />
					Must-get
				</label>
				{error && <p className="error">{error}</p>}
				<div className="form-actions">
					{onDelete && (
						<button className={`btn ${sureDelete ? "danger" : ""}`} type="button" onClick={handleDelete}>
							{sureDelete ? "Tap again to delete" : "Delete"}
						</button>
					)}
					<button className="btn primary" type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
				</div>
			</form>
		</Modal>
	);
}
