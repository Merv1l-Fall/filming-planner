"use client";

import type { Shot, StoryPart } from "@/lib/types";

interface StoryStripProps {
	parts: StoryPart[];
	shots: Shot[];
	activePartId: string;
	onSelect: (partId: string) => void;
}

// The bar of story parts at the top. Each block fills up as its shots get done.
export default function StoryStrip({ parts, shots, activePartId, onSelect }: StoryStripProps) {
	return (
		<nav className="strip" aria-label="Story parts">
			{parts.map((part) => {
				const partShots = shots.filter((shot) => shot.partId === part.id);
				const done = partShots.filter((shot) => shot.done).length;
				const fill = partShots.length ? Math.round((done / partShots.length) * 100) : 0;
				return (
					<button
						key={part.id}
						type="button"
						className={`strip-part ${part.id === activePartId ? "active" : ""} ${partShots.length ? "" : "empty"}`}
						aria-current={part.id === activePartId}
						aria-label={`${part.name}, ${done} of ${partShots.length} shots done`}
						onClick={() => onSelect(part.id)}
					>
						<span className="strip-block"><span className="strip-fill" style={{ height: `${fill}%` }} /></span>
						<span className="strip-name">{part.name}</span>
					</button>
				);
			})}
		</nav>
	);
}
