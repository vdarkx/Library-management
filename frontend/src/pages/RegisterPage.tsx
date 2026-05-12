import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function RegisterPage() {
	const { register, token, user } = useAuth();
	const { showError } = useToast();
	const navigate = useNavigate();
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [busy, setBusy] = useState(false);

	if (token && user) {
		return <Navigate to="/member" replace />;
	}

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		try {
			setBusy(true);
			await register(name, email, password);
			navigate('/member', { replace: true });
		} catch (err) {
			showError(err);
		} finally {
			setBusy(false);
		}
	}

	return (
		<div className="flex min-h-screen items-center justify-center px-4 py-12">
			<div className="w-full max-w-md rounded-3xl border border-parchment-200 bg-white p-8 shadow-glow">
				<h1 className="font-display text-2xl font-semibold text-shelf-900">Join the library</h1>
				<p className="mt-2 text-sm text-shelf-600">
					Public signup creates a member account. Librarians are provisioned by staff.
				</p>
				<form className="mt-8 space-y-4" onSubmit={(e) => void onSubmit(e)}>
					<div>
						<label className="text-sm font-medium text-shelf-800" htmlFor="name">
							Full name
						</label>
						<input
							id="name"
							required
							value={name}
							onChange={(e) => setName(e.target.value)}
							className="mt-1 w-full rounded-xl border border-parchment-200 px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
					</div>
					<div>
						<label className="text-sm font-medium text-shelf-800" htmlFor="email">
							Email
						</label>
						<input
							id="email"
							type="email"
							required
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="mt-1 w-full rounded-xl border border-parchment-200 px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
					</div>
					<div>
						<label className="text-sm font-medium text-shelf-800" htmlFor="password">
							Password (min 6)
						</label>
						<input
							id="password"
							type="password"
							minLength={6}
							required
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className="mt-1 w-full rounded-xl border border-parchment-200 px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
					</div>
					<button
						type="submit"
						disabled={busy}
						className="w-full rounded-xl bg-leaf-600 py-2.5 text-sm font-semibold text-white hover:bg-leaf-500 disabled:opacity-60"
					>
						{busy ? 'Creating…' : 'Create account'}
					</button>
				</form>
				<p className="mt-6 text-center text-sm text-shelf-600">
					Already have access?{' '}
					<Link className="font-semibold text-leaf-700 underline-offset-4 hover:underline" to="/login">
						Sign in
					</Link>
				</p>
			</div>
		</div>
	);
}
