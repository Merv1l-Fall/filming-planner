"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import StoryStrip from "@/components/StoryStrip";
import ShotRow from "@/components/ShotRow";
import ShotEditor from "@/components/ShotEditor";
import ProjectEditor from "@/components/ProjectEditor";
import { useProject, useShots } from "@/lib/hooks";
import { addShot, deleteProject, deleteShot, updateProject, updateShot } from "@/lib/projects";
import { projectToJson } from "@/lib/projectJson";
import { formatShootDate } from "@/lib/dates";
import type { Shot, ShotInput } from "@/lib/types";

const NOTES_DELAY_MS = 800;

// What the shot form is doing: closed, adding to a part, or editing a shot
type ShotForm = { mode: "closed" } | { mode: "add"; partId: string } | { mode: "edit"; shot: Shot };

// One project: story strip, shots by part, and notes
export default function ProjectPage() {
	const { id } = useParams<{ id: string }>();
	const router = useRouter();
	const { data: project, loading, error } = useProject(id);
	const { data: shots } = useShots(id);
	const [activePartId, setActivePartId] = useState("");
	const [hideDone, setHideDone] = useState(false);
	const [shotForm, setShotForm] = useState<ShotForm>({ mode: "closed" });
	const [showEdit, setShowEdit] = useState(false);
	const [notes, setNotes] = useState<string | null>(null);
	const [status, setStatus] = useState("");
	const [sureDelete, setSureDelete] = useState(false);
	const sectionRefs = useRef<Map<string, HTMLElement>>(new Map());
	const notesTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

	// Lights up the story part you're scrolled to
	useEffect(() => {
		if (!project) return;
		const observer = new IntersectionObserver((entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting) setActivePartId(entry.target.id.replace("part-", ""));
			});
		}, { rootMargin: "-30% 0px -60% 0px" });
		sectionRefs.current.forEach((section) => observer.observe(section));
		return () => observer.disconnect();
	}, [project]);

	if (loading) return <main className="page"><p className="muted">Loading...</p></main>;
	if (error || !project) {
		return (
			<main className="page">
				<p className="error">{error || "This project doesn't exist anymore."}</p>
				<Link href="/" className="btn">Back to projects</Link>
			</main>
		);
	}

	const done = shots.filter((shot) => shot.done).length;
	const mustLeft = shots.filter((shot) => shot.must && !shot.done).length;
	const percent = shots.length ? Math.round((done / shots.length) * 100) : 0;
	const partIds = project.parts.map((part) => part.id);

	// Shots in a part. Shots whose part was removed show in the first part.
	function shotsInPart(partId: string): Shot[] {
		return shots.filter((shot) => shot.partId === partId || (partId === partIds[0] && !partIds.includes(shot.partId)));
	}

	// Scrolls to a story part when you tap it in the strip
	function scrollToPart(partId: string) {
		setActivePartId(partId);
		sectionRefs.current.get(partId)?.scrollIntoView({ behavior: "smooth", block: "start" });
	}

	// Shows a short message, then clears it
	function flash(message: string) {
		setStatus(message);
		setTimeout(() => setStatus(""), 2500);
	}

	// Saves a change to a shot and shows an error if it fails
	async function saveShotChange(shotId: string, data: Partial<ShotInput>) {
		try {
			await updateShot(id, shotId, data);
		} catch {
			flash("Couldn't save. Check your connection.");
		}
	}

	// Saves the shot form, adding or editing
	async function handleSaveShot(input: ShotInput) {
		if (shotForm.mode === "edit") return updateShot(id, shotForm.shot.id, input);
		const nextOrder = shots.reduce((max, shot) => Math.max(max, shot.order), 0) + 1;
		return addShot(id, input, nextOrder);
	}

	// Saves notes a moment after you stop typing
	function handleNotesChange(value: string) {
		setNotes(value);
		setStatus("Typing...");
		if (notesTimer.current) clearTimeout(notesTimer.current);
		notesTimer.current = setTimeout(async () => {
			try {
				await updateProject(id, { notes: value });
				flash("Notes saved");
			} catch {
				flash("Couldn't save notes.");
			}
		}, NOTES_DELAY_MS);
	}

	// Copies the project as JSON, so it can be pasted into a chat
	async function handleCopyJson() {
		if (!project) return;
		try {
			await navigator.clipboard.writeText(projectToJson(project, shots));
			flash("Copied as JSON");
		} catch {
			flash("Couldn't copy. Your browser blocked it.");
		}
	}

	// Moves the project to Done, or back
	async function handleArchive() {
		if (!project) return;
		try {
			await updateProject(id, { archived: !project.archived });
			flash(project.archived ? "Moved back to active" : "Marked as done");
		} catch {
			flash("Couldn't save. Try again.");
		}
	}

	// Deletes the project after a second tap
	async function handleDelete() {
		if (!sureDelete) return setSureDelete(true);
		try {
			await deleteProject(id, shots);
			router.push("/");
		} catch {
			flash("Couldn't delete. Try again.");
		}
	}

	return (
		<main className="page project-page">
			<Link href="/" className="back">← Projects</Link>
			<header className="project-head">
				<span className="muted small">{formatShootDate(project.date)}</span>
				<h1>{project.name}</h1>
				<div className="progress"><span style={{ width: `${percent}%` }} /></div>
				<div className="meta">
					<span>{done} of {shots.length} shots</span>
					{mustLeft > 0 && <b>{mustLeft} must-get{mustLeft > 1 ? "s" : ""} left</b>}
				</div>
			</header>

			<div className="sticky">
				<StoryStrip parts={project.parts} shots={shots} activePartId={activePartId || partIds[0]} onSelect={scrollToPart} />
				<div className="filter-row">
					<button className="tag toggle" type="button" aria-pressed={hideDone} onClick={() => setHideDone(!hideDone)}>Hide done</button>
					{status && <span className="muted small" role="status">{status}</span>}
				</div>
			</div>

			{project.parts.map((part) => {
				const partShots = shotsInPart(part.id);
				const visible = hideDone ? partShots.filter((shot) => !shot.done) : partShots;
				return (
					<section
						key={part.id}
						id={`part-${part.id}`}
						className="part"
						ref={(el) => {
							if (el) sectionRefs.current.set(part.id, el);
							else sectionRefs.current.delete(part.id);
						}}
					>
						<div className="part-head">
							<h2>{part.name}</h2>
							<span className="muted small">{partShots.filter((shot) => shot.done).length}/{partShots.length}</span>
						</div>
						{part.goal && <p className="part-goal">{part.goal}</p>}
						<ul className="shots">
							{visible.map((shot) => (
								<ShotRow
									key={shot.id}
									shot={shot}
									onToggleDone={() => saveShotChange(shot.id, { done: !shot.done })}
									onToggleMust={() => saveShotChange(shot.id, { must: !shot.must })}
									onEdit={() => setShotForm({ mode: "edit", shot })}
								/>
							))}
						</ul>
						{hideDone && partShots.length > 0 && !visible.length && <p className="muted small">All done here.</p>}
						<button className="add-shot" type="button" onClick={() => setShotForm({ mode: "add", partId: part.id })}>+ Add shot</button>
					</section>
				);
			})}

			<section className="notes">
				<h2>Notes</h2>
				<textarea
					value={notes ?? project.notes}
					onChange={(e) => handleNotesChange(e.target.value)}
					placeholder="Anything to remember for this shoot"
					rows={4}
					aria-label="Project notes"
				/>
			</section>

			<div className="project-actions">
				<button className="btn" type="button" onClick={() => setShowEdit(true)}>Edit project</button>
				<button className="btn" type="button" onClick={handleCopyJson}>Copy as JSON</button>
				<button className="btn" type="button" onClick={handleArchive}>{project.archived ? "Move back to active" : "Mark as done"}</button>
				<button className={`btn ${sureDelete ? "danger" : ""}`} type="button" onClick={handleDelete}>
					{sureDelete ? "Tap again to delete" : "Delete project"}
				</button>
			</div>

			{shotForm.mode !== "closed" && (
				<ShotEditor
					parts={project.parts}
					shot={shotForm.mode === "edit" ? shotForm.shot : null}
					startPartId={shotForm.mode === "add" ? shotForm.partId : partIds[0]}
					onSave={handleSaveShot}
					onDelete={shotForm.mode === "edit" ? () => deleteShot(id, shotForm.shot.id) : null}
					onClose={() => setShotForm({ mode: "closed" })}
				/>
			)}
			{showEdit && (
				<ProjectEditor
					project={project}
					usedPartIds={shots.map((shot) => shot.partId)}
					onSave={(input) => updateProject(id, input)}
					onClose={() => setShowEdit(false)}
				/>
			)}
		</main>
	);
}
