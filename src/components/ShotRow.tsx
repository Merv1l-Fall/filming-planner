"use client";

import type { Shot } from "@/lib/types";

interface ShotRowProps {
	shot: Shot;
	onToggleDone: () => void;
	onToggleMust: () => void;
	onEdit: () => void;
}

// One shot: tick box, text with tags, and a must-get star
export default function ShotRow({ shot, onToggleDone, onToggleMust, onEdit }: ShotRowProps) {
	return (
		<li className={`shot ${shot.done ? "done" : ""}`}>
			<button
				className="check"
				type="button"
				onClick={onToggleDone}
				aria-pressed={shot.done}
				aria-label={shot.done ? `Mark "${shot.text}" as not done` : `Mark "${shot.text}" as done`}
			>
				<span>{shot.done ? "✓" : ""}</span>
			</button>
			<button className="shot-body" type="button" onClick={onEdit} aria-label={`Edit "${shot.text}"`}>
				<span className="shot-text">{shot.text}</span>
				{shot.note && <span className="shot-note">{shot.note}</span>}
				{(shot.types.length > 0 || shot.purposes.length > 0) && (
					<span className="tags">
						{shot.types.map((tag) => <span className="tag" key={`t-${tag}`}>{tag}</span>)}
						{shot.purposes.map((tag) => <span className="tag accent" key={`p-${tag}`}>{tag}</span>)}
					</span>
				)}
			</button>
			<button
				className={`icon-btn star ${shot.must ? "on" : ""}`}
				type="button"
				onClick={onToggleMust}
				aria-pressed={shot.must}
				aria-label="Must-get"
			>
				★
			</button>
		</li>
	);
}
