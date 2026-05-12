import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
	const { login, token, user } = useAuth();
	const { showError } = useToast();
	const navigate = useNavigate();
	const location = useLocation() as { state?: { from?: string } };
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [busy, setBusy] = useState(false);

	if (token && user) {
		return <Navigate to={user.role === 'LIBRARIAN' ? '/admin' : '/member'} replace />;
	}

	async function onSubmit(e: React.FormEvent) {
		e.preventDefault();
		try {
			setBusy(true);
			const role = await login(email, password);
			const from = location.state?.from;
			let dest: string;
			if (role === 'LIBRARIAN') {
				dest = from?.startsWith('/admin') ? from : '/admin';
			} else {
				dest = from?.startsWith('/member') ? from : '/member';
			}
			navigate(dest, { replace: true });
		} catch (err) {
			showError(err);
		} finally {
			setBusy(false);
		}
	}

	return (
		<div className="flex min-h-screen items-center justify-center px-4 py-12">
			<div className="w-full max-w-md rounded-3xl border border-parchment-200 bg-white p-8 shadow-glow">
				<h1 className="font-display text-2xl font-semibold text-shelf-900">Sign in</h1>
				<p className="mt-2 text-sm text-shelf-600">
					Librarians and members use the same login — routing adapts to your role.
				</p>
				<form className="mt-8 space-y-4" onSubmit={(e) => void onSubmit(e)}>
					<div>
						<label className="text-sm font-medium text-shelf-800" htmlFor="email">
							Email
						</label>
						<input
							id="email"
							type="email"
							autoComplete="username"
							required
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="mt-1 w-full rounded-xl border border-parchment-200 px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
					</div>
					<div>
						<label className="text-sm font-medium text-shelf-800" htmlFor="password">
							Password
						</label>
						<input
							id="password"
							type="password"
							autoComplete="current-password"
							required
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className="mt-1 w-full rounded-xl border border-parchment-200 px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
					</div>
					<button
						type="submit"
						disabled={busy}
						className="w-full rounded-xl bg-shelf-900 py-2.5 text-sm font-semibold text-white hover:bg-shelf-800 disabled:opacity-60"
					>
						{busy ? 'Signing in…' : 'Continue'}
					</button>
				</form>
				<p className="mt-6 text-center text-sm text-shelf-600">
					New reader?{' '}
					<Link className="font-semibold text-leaf-700 underline-offset-4 hover:underline" to="/register">
						Create account
					</Link>
				</p>
				<div className="mt-8 rounded-2xl bg-parchment-100 p-4 text-xs text-shelf-700">
					<p className="font-semibold text-shelf-900">Demo</p>
					<p className="mt-2">
						Librarian: librarian@library.com / librarian123
						<br />
						Member: alice@example.com / member123
					</p>
				</div>
			</div>
		</div>
	);
}
