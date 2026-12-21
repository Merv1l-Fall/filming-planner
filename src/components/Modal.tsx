"use client";

import { useEffect, useRef, type ReactNode } from "react";

interface ModalProps {
	title: string;
	onClose: () => void;
	children: ReactNode;
}

// A dialog on top of the page. Render it only while it should be open.
export default function Modal({ title, onClose, children }: ModalProps) {
	const dialogRef = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const dialog = dialogRef.current;
		if (dialog && !dialog.open) dialog.showModal();
	}, []);

	return (
		<dialog ref={dialogRef} className="modal" onClose={onClose} aria-label={title}>
			<div className="modal-head">
				<h2>{title}</h2>
				<button className="icon-btn" type="button" onClick={onClose} aria-label="Close">✕</button>
			</div>
			{children}
		</dialog>
	);
}
