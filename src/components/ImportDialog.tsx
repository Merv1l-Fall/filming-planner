"use client";

import { useState, type FormEvent } from "react";
import Modal from "./Modal";
import { parseProjectJson } from "@/lib/projectJson";
import { importProject } from "@/lib/projects";

interface ImportDialogProps {
	ownerId: string;
	onDone: (projectId: string) => void;
	onClose: () => void;
}

// Lets you paste a project as JSON (from a planning chat) and saves it
export default function ImportDialog({ ownerId, onDone, onClose }: ImportDialogProps) {
	const [text, setText] = useState("");
	const [error, setError] = useState("");
	const [saving, setSaving] = useState(false);

	// Checks the JSON and creates the project
	async function handleSubmit(e: FormEvent) {
		e.preventDefault();
		setError("");
		try {
			const json = parseProjectJson(text);
			setSaving(true);
			const projectId = await importProject(ownerId, json);
			onDone(projectId);
		} catch (error) {
			setError(error instanceof Error && !("code" in error) ? error.message : "Couldn't save the project. Try again.");
			setSaving(false);
		}
	}

	return (
		<Modal title="Import project" onClose={onClose}>
			<form className="form" onSubmit={handleSubmit}>
				<label>
					Paste the project JSON
					<textarea className="code" value={text} onChange={(e) => setText(e.target.value)} rows={10} spellCheck={false} placeholder={'{ "name": "...", "parts": [ ... ] }'} />
				</label>
				{error && <p className="error">{error}</p>}
				<div className="form-actions">
					<button className="btn primary" type="submit" disabled={saving || !text.trim()}>{saving ? "Importing..." : "Import"}</button>
				</div>
			</form>
		</Modal>
	);
}
