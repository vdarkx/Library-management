import { useCallback, useEffect, useState } from 'react';
import { Mail, Plus, User } from 'lucide-react';
import { apiJson } from '../api/client';
import type { IssueRecord, Member } from '../types';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';

export function MembersPage() {
	const { show, showError } = useToast();
	const [members, setMembers] = useState<Member[]>([]);
	const [loading, setLoading] = useState(true);
	const [modalOpen, setModalOpen] = useState(false);
	const [name, setName] = useState('');
	const [email, setEmail] = useState('');
	const [password, setPassword] = useState('');
	const [submitting, setSubmitting] = useState(false);
	const [expandedId, setExpandedId] = useState<number | null>(null);
	const [loansByMember, setLoansByMember] = useState<Record<number, IssueRecord[]>>({});
	const [loadingLoans, setLoadingLoans] = useState<number | null>(null);

	const refresh = useCallback(async () => {
		const data = await apiJson<Member[]>('/members');
		setMembers(data);
	}, []);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			try {
				setLoading(true);
				await refresh();
			} catch (e) {
				if (!cancelled) {
					showError(e);
				}
			} finally {
				if (!cancelled) {
					setLoading(false);
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [refresh, showError]);

	async function register(e: React.FormEvent) {
		e.preventDefault();
		try {
			setSubmitting(true);
			const created = await apiJson<Member>('/members', {
				method: 'POST',
				json: { name, email, password },
			});
			show(`Registered ${created.name}`, 'success');
			setModalOpen(false);
			setName('');
			setEmail('');
			setPassword('');
			await refresh();
		} catch (err) {
			showError(err);
		} finally {
			setSubmitting(false);
		}
	}

	async function toggleLoans(id: number) {
		if (expandedId === id) {
			setExpandedId(null);
			return;
		}
		setExpandedId(id);
		if (loansByMember[id]) {
			return;
		}
		try {
			setLoadingLoans(id);
			const list = await apiJson<IssueRecord[]>(`/members/${id}/books`);
			setLoansByMember((m) => ({ ...m, [id]: list }));
		} catch (e) {
			showError(e);
			setExpandedId(null);
		} finally {
			setLoadingLoans(null);
		}
	}

	return (
		<div className="space-y-8">
			<div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
				<div>
					<h1 className="font-display text-3xl font-semibold tracking-tight text-shelf-900">Members</h1>
					<p className="mt-1 max-w-xl text-shelf-600">Readers registered at this desk.</p>
				</div>
				<button
					type="button"
					onClick={() => setModalOpen(true)}
					className="inline-flex items-center justify-center gap-2 rounded-xl bg-shelf-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-shelf-800"
				>
					<Plus className="h-4 w-4" aria-hidden />
					Register member
				</button>
			</div>

			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{loading ? (
					<p className="text-shelf-600">Loading members…</p>
				) : members.length === 0 ? (
					<p className="text-shelf-600">No members yet — add your first reader.</p>
				) : (
					members.map((m) => {
						const open = expandedId === m.memberId;
						const loans = loansByMember[m.memberId];
						return (
							<div
								key={m.memberId}
								className="rounded-2xl border border-parchment-200 bg-white p-5 shadow-card transition hover:shadow-glow"
							>
								<div className="flex items-start gap-3">
									<div className="rounded-2xl bg-shelf-900/5 p-3 text-shelf-900">
										<User className="h-6 w-6" aria-hidden />
									</div>
									<div className="min-w-0 flex-1">
										<p className="truncate font-semibold text-shelf-900">{m.name}</p>
										<p className="mt-1 flex items-center gap-2 truncate text-sm text-shelf-600">
											<Mail className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
											{m.email}
										</p>
										<span
											className={`mt-2 inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
												m.role === 'LIBRARIAN'
													? 'bg-accent-400/20 text-accent-700'
													: 'bg-leaf-500/15 text-leaf-800'
											}`}
										>
											{m.role}
										</span>
										<p className="mt-3 font-mono text-xs text-shelf-400">#{m.memberId}</p>
									</div>
								</div>
								<button
									type="button"
									onClick={() => void toggleLoans(m.memberId)}
									className="mt-4 w-full rounded-xl border border-parchment-200 bg-parchment-50 px-3 py-2 text-sm font-semibold text-shelf-800 hover:bg-parchment-100"
								>
									{open ? 'Hide active loans' : 'Show active loans'}
								</button>
								{open ? (
									<div className="mt-3 rounded-xl border border-parchment-200 bg-parchment-50/80 p-3 text-sm">
										{loadingLoans === m.memberId ? (
											<p className="text-shelf-600">Loading loans…</p>
										) : !loans || loans.length === 0 ? (
											<p className="text-shelf-600">No active loans.</p>
										) : (
											<ul className="space-y-2">
												{loans.map((r) => (
													<li key={r.issueId} className="flex flex-col gap-0.5">
														<span className="font-medium text-shelf-900">{r.book.title}</span>
														<span className="text-xs text-shelf-600">
															Issue #{r.issueId} · since {r.issueDate}
														</span>
													</li>
												))}
											</ul>
										)}
									</div>
								) : null}
							</div>
						);
					})
				)}
			</div>

			<Modal
				open={modalOpen}
				title="Register member"
				onClose={() => !submitting && setModalOpen(false)}
				footer={
					<>
						<button
							type="button"
							onClick={() => setModalOpen(false)}
							disabled={submitting}
							className="rounded-xl px-4 py-2 text-sm font-semibold text-shelf-700 hover:bg-parchment-100 disabled:opacity-50"
						>
							Cancel
						</button>
						<button
							type="submit"
							form="register-member-form"
							disabled={submitting}
							className="rounded-xl bg-shelf-900 px-5 py-2 text-sm font-semibold text-white hover:bg-shelf-800 disabled:opacity-50"
						>
							{submitting ? 'Saving…' : 'Register'}
						</button>
					</>
				}
			>
				<form id="register-member-form" className="space-y-4" onSubmit={(e) => void register(e)}>
					<div>
						<label htmlFor="m-name" className="text-sm font-medium text-shelf-800">
							Full name
						</label>
						<input
							id="m-name"
							required
							value={name}
							onChange={(e) => setName(e.target.value)}
							className="mt-1 w-full rounded-xl border border-parchment-200 bg-white px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
					</div>
					<div>
						<label htmlFor="m-email" className="text-sm font-medium text-shelf-800">
							Email
						</label>
						<input
							id="m-email"
							type="email"
							required
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							className="mt-1 w-full rounded-xl border border-parchment-200 bg-white px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
					</div>
					<div>
						<label htmlFor="m-password" className="text-sm font-medium text-shelf-800">
							Temporary password
						</label>
						<input
							id="m-password"
							type="password"
							minLength={6}
							required
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							className="mt-1 w-full rounded-xl border border-parchment-200 bg-white px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
						<p className="mt-1 text-xs text-shelf-500">
							Share securely with the reader — they may change it later if you add that flow.
						</p>
					</div>
				</form>
			</Modal>
		</div>
	);
}
