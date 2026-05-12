import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

type ModalProps = {
	open: boolean;
	title: string;
	onClose: () => void;
	children: ReactNode;
	footer?: ReactNode;
};

export function Modal({ open, title, onClose, children, footer }: ModalProps) {
	useEffect(() => {
		if (!open) {
			return;
		}
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onClose();
			}
		};
		document.addEventListener('keydown', onKey);
		const prev = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		return () => {
			document.removeEventListener('keydown', onKey);
			document.body.style.overflow = prev;
		};
	}, [open, onClose]);

	if (!open) {
		return null;
	}

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<button
				type="button"
				className="absolute inset-0 bg-shelf-950/40 backdrop-blur-[2px]"
				aria-label="Close dialog"
				onClick={onClose}
			/>
			<div
				role="dialog"
				aria-modal="true"
				className="relative z-10 w-full max-w-lg rounded-2xl border border-parchment-200 bg-parchment-50 shadow-glow"
			>
				<div className="flex items-start justify-between gap-4 border-b border-parchment-200 px-6 py-4">
					<h2 className="font-display text-xl font-semibold tracking-tight text-shelf-900">{title}</h2>
					<button
						type="button"
						onClick={onClose}
						className="rounded-lg p-2 text-shelf-700 hover:bg-parchment-100"
						aria-label="Close"
					>
						<X className="h-5 w-5" />
					</button>
				</div>
				<div className="px-6 py-5">{children}</div>
				{footer ? (
					<div className="flex justify-end gap-2 border-t border-parchment-200 bg-parchment-100/50 px-6 py-4">
						{footer}
					</div>
				) : null}
			</div>
		</div>
	);
}
