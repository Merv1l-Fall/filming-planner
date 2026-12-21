"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { logOut, useUser } from "@/components/AuthGate";
import ProjectCard from "@/components/ProjectCard";
import ProjectEditor from "@/components/ProjectEditor";
import ImportDialog from "@/components/ImportDialog";
import { useProjects } from "@/lib/hooks";
import { createProject } from "@/lib/projects";
import type { Project, ProjectInput } from "@/lib/types";

// Sorts projects: nearest shoot date first, no date last
function byDate(a: Project, b: Project): number {
	return (a.date || "9999").localeCompare(b.date || "9999");
}

// Start screen: the list of projects
export default function HomePage() {
	const user = useUser();
	const router = useRouter();
	const { data: projects, loading, error } = useProjects(user.uid);
	const [showNew, setShowNew] = useState(false);
	const [showImport, setShowImport] = useState(false);

	const active = projects.filter((project) => !project.archived).sort(byDate);
	const archived = projects.filter((project) => project.archived).sort(byDate);

	// Makes a new project and opens it
	async function handleCreate(input: ProjectInput) {
		const projectId = await createProject(user.uid, input);
		router.push(`/project/${projectId}`);
	}

	return (
		<main className="page">
			<header className="home-head">
				<h1>Filming planner</h1>
				<div className="head-actions">
					<button className="btn" type="button" onClick={() => setShowImport(true)}>Import</button>
					<button className="btn primary" type="button" onClick={() => setShowNew(true)}>+ Project</button>
				</div>
			</header>

			{loading && <p className="muted">Loading projects...</p>}
			{error && <p className="error">{error}</p>}
			{!loading && !error && !projects.length && (
				<div className="empty-state">
					<p>No projects yet.</p>
					<p className="muted">Start one with <b>+ Project</b>, or paste one from a planning chat with <b>Import</b>.</p>
				</div>
			)}

			<div className="project-list">
				{active.map((project) => <ProjectCard key={project.id} project={project} />)}
			</div>

			{archived.length > 0 && (
				<>
					<h2 className="list-label">Done</h2>
					<div className="project-list">
						{archived.map((project) => <ProjectCard key={project.id} project={project} />)}
					</div>
				</>
			)}

			<footer className="home-foot">
				<span className="muted small">{user.email ?? "Test user"}</span>
				<button className="link-btn" type="button" onClick={logOut}>Sign out</button>
			</footer>

			{showNew && <ProjectEditor project={null} usedPartIds={[]} onSave={handleCreate} onClose={() => setShowNew(false)} />}
			{showImport && (
				<ImportDialog
					ownerId={user.uid}
					onDone={(projectId) => router.push(`/project/${projectId}`)}
					onClose={() => setShowImport(false)}
				/>
			)}
		</main>
	);
}
