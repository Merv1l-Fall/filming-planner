"use client";

import { useState } from "react";

interface TagPickerProps {
	label: string;
	options: string[];
	selected: string[];
	accent?: boolean;
	onChange: (selected: string[]) => void;
}

// A row of tags you can turn on and off, plus a box to add your own
export default function TagPicker({ label, options, selected, accent, onChange }: TagPickerProps) {
	const [custom, setCustom] = useState("");
	const allOptions = [...options, ...selected.filter((tag) => !options.includes(tag))];

	// Turns one tag on or off
	function toggle(tag: string) {
		onChange(selected.includes(tag) ? selected.filter((t) => t !== tag) : [...selected, tag]);
	}

	// Adds a tag that isn't in the list
	function addCustom() {
		const tag = custom.trim();
		if (tag && !selected.includes(tag)) onChange([...selected, tag]);
		setCustom("");
	}

	return (
		<fieldset className="tag-picker">
			<legend>{label}</legend>
			<div className="tag-row">
				{allOptions.map((tag) => (
					<button
						key={tag}
						type="button"
						className={`tag toggle ${accent ? "accent" : ""}`}
						aria-pressed={selected.includes(tag)}
						onClick={() => toggle(tag)}
					>
						{tag}
					</button>
				))}
			</div>
			<div className="inline-add">
				<input
					type="text"
					value={custom}
					placeholder="Add your own"
					aria-label={`Add your own ${label.toLowerCase()}`}
					onChange={(e) => setCustom(e.target.value)}
					onKeyDown={(e) => {
						if (e.key === "Enter") {
							e.preventDefault();
							addCustom();
						}
					}}
				/>
				<button className="btn small" type="button" onClick={addCustom}>Add</button>
			</div>
		</fieldset>
	);
}
