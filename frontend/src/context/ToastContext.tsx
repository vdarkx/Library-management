import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
	type ReactNode,
} from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { ApiError } from '../api/client';

type ToastKind = 'success' | 'error' | 'info';

type Toast = { id: number; message: string; kind: ToastKind };

type ToastApi = {
	show: (message: string, kind?: ToastKind) => void;
	showError: (err: unknown) => void;
};

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
	const [toasts, setToasts] = useState<Toast[]>([]);

	const remove = useCallback((id: number) => {
		setToasts((t) => t.filter((x) => x.id !== id));
	}, []);

	const show = useCallback((message: string, kind: ToastKind = 'info') => {
		const id = Date.now() + Math.random();
		setToasts((t) => [...t, { id, message, kind }]);
		window.setTimeout(() => remove(id), 4200);
	}, [remove]);

	const showError = useCallback(
		(err: unknown) => {
			if (err instanceof ApiError) {
				let msg = err.message;
				const fe = err.body?.fieldErrors;
				if (fe && Object.keys(fe).length > 0) {
					const detail = Object.entries(fe)
						.map(([k, v]) => `${k}: ${v}`)
						.join(' · ');
					msg = `${msg} (${detail})`;
				}
				show(msg, 'error');
				return;
			}
			const msg =
				err !== null &&
				typeof err === 'object' &&
				'message' in err &&
				typeof (err as { message: unknown }).message === 'string'
					? (err as { message: string }).message
					: 'Something went wrong';
			show(msg, 'error');
		},
		[show]
	);

	const value = useMemo(() => ({ show, showError }), [show, showError]);

	return (
		<ToastContext.Provider value={value}>
			{children}
			<div
				className="pointer-events-none fixed bottom-6 right-6 z-[100] flex max-w-md flex-col gap-2"
				aria-live="polite"
			>
				{toasts.map((t) => (
					<div
						key={t.id}
						className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-glow backdrop-blur-sm ${toastStyles(t.kind)}`}
					>
						{toastIcon(t.kind)}
						<p className="flex-1 text-sm font-medium leading-snug">{t.message}</p>
						<button
							type="button"
							className="rounded-lg p-1 opacity-60 hover:opacity-100"
							onClick={() => remove(t.id)}
							aria-label="Dismiss"
						>
							×
						</button>
					</div>
				))}
			</div>
		</ToastContext.Provider>
	);
}

function toastStyles(kind: ToastKind): string {
	switch (kind) {
		case 'success':
			return 'border-leaf-500/30 bg-white/95 text-shelf-900';
		case 'error':
			return 'border-red-300/60 bg-red-50/95 text-red-950';
		default:
			return 'border-shelf-700/20 bg-white/95 text-shelf-900';
	}
}

function toastIcon(kind: ToastKind) {
	const cls = 'mt-0.5 h-5 w-5 shrink-0';
	switch (kind) {
		case 'success':
			return <CheckCircle2 className={`${cls} text-leaf-600`} aria-hidden />;
		case 'error':
			return <AlertCircle className={`${cls} text-red-600`} aria-hidden />;
		default:
			return <Info className={`${cls} text-accent-500`} aria-hidden />;
	}
}

export function useToast(): ToastApi {
	const ctx = useContext(ToastContext);
	if (!ctx) {
		throw new Error('useToast must be used within ToastProvider');
	}
	return ctx;
}
