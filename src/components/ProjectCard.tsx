"use client";

import Link from "next/link";
import { useShots } from "@/lib/hooks";
import { formatShootDate } from "@/lib/dates";
import type { Project } from "@/lib/types";

// A card on the start screen showing one project and how far along it is
export default function ProjectCard({ project }: { project: Project }) {
	const { data: shots } = useShots(project.id);
	const done = shots.filter((shot) => shot.done).length;
	const percent = shots.length ? Math.round((done / shots.length) * 100) : 0;

	return (
		<Link href={`/project/${project.id}`} className={`project-card ${project.archived ? "archived" : ""}`}>
			<span className="muted small">{formatShootDate(project.date)}</span>
			<span className="project-card-name">{project.name}</span>
			<span className="progress"><span style={{ width: `${percent}%` }} /></span>
			<span className="muted small">{done} of {shots.length} shots</span>
		</Link>
	);
}
