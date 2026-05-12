import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, RotateCcw } from 'lucide-react';
import { apiJson } from '../api/client';
import type { Book, IssueRecord, Member } from '../types';
import { useToast } from '../context/ToastContext';

export function CirculationPage() {
	const { show, showError } = useToast();
	const [members, setMembers] = useState<Member[]>([]);
	const [books, setBooks] = useState<Book[]>([]);
	const [loading, setLoading] = useState(true);

	const [memberId, setMemberId] = useState<number | ''>('');
	const [bookId, setBookId] = useState<number | ''>('');
	const [issueBusy, setIssueBusy] = useState(false);

	const [returnMemberId, setReturnMemberId] = useState<number | ''>('');
	const [returnIssues, setReturnIssues] = useState<IssueRecord[]>([]);
	const [loadingReturns, setLoadingReturns] = useState(false);
	const [returnBusyId, setReturnBusyId] = useState<number | null>(null);

	const [quickIssueId, setQuickIssueId] = useState('');
	const [quickReturnBusy, setQuickReturnBusy] = useState(false);

	const refreshLists = useCallback(async () => {
		const [m, b] = await Promise.all([apiJson<Member[]>('/members'), apiJson<Book[]>('/books')]);
		setMembers(m);
		setBooks(b);
	}, []);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			try {
				setLoading(true);
				await refreshLists();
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
	}, [refreshLists, showError]);

	const availableBooks = useMemo(() => books.filter((b) => b.available), [books]);

	async function loadReturnsForMember(id: number) {
		try {
			setLoadingReturns(true);
			const list = await apiJson<IssueRecord[]>(`/members/${id}/books`);
			setReturnIssues(list);
		} catch (e) {
			showError(e);
			setReturnIssues([]);
		} finally {
			setLoadingReturns(false);
		}
	}

	async function issueBook(e: React.FormEvent) {
		e.preventDefault();
		if (memberId === '' || bookId === '') {
			return;
		}
		try {
			setIssueBusy(true);
			await apiJson<IssueRecord>('/issues/issue', {
				method: 'POST',
				json: { memberId, bookId },
			});
			show('Book issued successfully', 'success');
			setBookId('');
			await refreshLists();
			if (returnMemberId === memberId) {
				await loadReturnsForMember(Number(memberId));
			}
		} catch (err) {
			showError(err);
		} finally {
			setIssueBusy(false);
		}
	}

	async function returnLoan(issueId: number) {
		try {
			setReturnBusyId(issueId);
			await apiJson<IssueRecord>(`/issues/return/${issueId}`, { method: 'PUT' });
			show('Book returned', 'success');
			await refreshLists();
			if (returnMemberId !== '') {
				await loadReturnsForMember(Number(returnMemberId));
			}
		} catch (err) {
			showError(err);
		} finally {
			setReturnBusyId(null);
		}
	}

	async function quickReturn(e: React.FormEvent) {
		e.preventDefault();
		const id = Number(quickIssueId);
		if (!Number.isFinite(id) || id <= 0) {
			show('Enter a valid issue ID', 'error');
			return;
		}
		try {
			setQuickReturnBusy(true);
			await apiJson<IssueRecord>(`/issues/return/${id}`, { method: 'PUT' });
			show('Book returned', 'success');
			setQuickIssueId('');
			await refreshLists();
			if (returnMemberId !== '') {
				await loadReturnsForMember(Number(returnMemberId));
			}
		} catch (err) {
			showError(err);
		} finally {
			setQuickReturnBusy(false);
		}
	}

	return (
		<div className="space-y-10">
			<div>
				<h1 className="font-display text-3xl font-semibold tracking-tight text-shelf-900">Circulation</h1>
				<p className="mt-1 max-w-2xl text-shelf-600">
					Issue and return materials. Rules are enforced by the API (availability, three loans per member).
				</p>
			</div>

			{loading ? (
				<p className="text-shelf-600">Loading desk data…</p>
			) : (
				<div className="grid gap-6 xl:grid-cols-2">
					<section className="rounded-2xl border border-parchment-200 bg-white p-6 shadow-card">
						<div className="flex items-center gap-3">
							<div className="rounded-2xl bg-leaf-500/15 p-3 text-leaf-800">
								<ArrowLeftRight className="h-6 w-6" aria-hidden />
							</div>
							<div>
								<h2 className="font-display text-lg font-semibold text-shelf-900">Issue book</h2>
								<p className="text-sm text-shelf-600">Pick a member and an available title.</p>
							</div>
						</div>
						<form className="mt-6 space-y-4" onSubmit={(e) => void issueBook(e)}>
							<div>
								<label className="text-sm font-medium text-shelf-800" htmlFor="issue-member">
									Member
								</label>
								<select
									id="issue-member"
									required
									value={memberId === '' ? '' : String(memberId)}
									onChange={(e) =>
										setMemberId(e.target.value === '' ? '' : Number(e.target.value))
									}
									className="mt-1 w-full rounded-xl border border-parchment-200 bg-white px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
								>
									<option value="">Select member…</option>
									{members.map((m) => (
										<option key={m.memberId} value={m.memberId}>
											{m.name} ({m.email})
										</option>
									))}
								</select>
							</div>
							<div>
								<label className="text-sm font-medium text-shelf-800" htmlFor="issue-book">
									Book (available)
								</label>
								<select
									id="issue-book"
									required
									value={bookId === '' ? '' : String(bookId)}
									onChange={(e) => setBookId(e.target.value === '' ? '' : Number(e.target.value))}
									className="mt-1 w-full rounded-xl border border-parchment-200 bg-white px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
								>
									<option value="">Select book…</option>
									{availableBooks.map((b) => (
										<option key={b.bookId} value={b.bookId}>
											{b.title} — {b.author}
										</option>
									))}
								</select>
								{availableBooks.length === 0 ? (
									<p className="mt-2 text-xs text-amber-800">No available copies right now.</p>
								) : null}
							</div>
							<button
								type="submit"
								disabled={issueBusy || availableBooks.length === 0}
								className="w-full rounded-xl bg-shelf-900 py-2.5 text-sm font-semibold text-white hover:bg-shelf-800 disabled:cursor-not-allowed disabled:opacity-50"
							>
								{issueBusy ? 'Issuing…' : 'Issue book'}
							</button>
						</form>
					</section>

					<section className="rounded-2xl border border-parchment-200 bg-white p-6 shadow-card">
						<div className="flex items-center gap-3">
							<div className="rounded-2xl bg-accent-400/15 p-3 text-accent-600">
								<RotateCcw className="h-6 w-6" aria-hidden />
							</div>
							<div>
								<h2 className="font-display text-lg font-semibold text-shelf-900">Return book</h2>
								<p className="text-sm text-shelf-600">Return by member&apos;s active loans or issue ID.</p>
							</div>
						</div>

						<div className="mt-6 space-y-4">
							<div>
								<label className="text-sm font-medium text-shelf-800" htmlFor="ret-member">
									Member
								</label>
								<select
									id="ret-member"
									value={returnMemberId === '' ? '' : String(returnMemberId)}
									onChange={(e) => {
										const v = e.target.value;
										if (v === '') {
											setReturnMemberId('');
											setReturnIssues([]);
											return;
										}
										const id = Number(v);
										setReturnMemberId(id);
										void loadReturnsForMember(id);
									}}
									className="mt-1 w-full rounded-xl border border-parchment-200 bg-white px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
								>
									<option value="">Select member…</option>
									{members.map((m) => (
										<option key={m.memberId} value={m.memberId}>
											{m.name}
										</option>
									))}
								</select>
							</div>

							<div className="rounded-xl border border-parchment-200 bg-parchment-50/90 p-4">
								{loadingReturns ? (
									<p className="text-sm text-shelf-600">Loading loans…</p>
								) : returnMemberId === '' ? (
									<p className="text-sm text-shelf-600">Choose a member to list active loans.</p>
								) : returnIssues.length === 0 ? (
									<p className="text-sm text-shelf-600">No active loans for this member.</p>
								) : (
									<ul className="space-y-3">
										{returnIssues.map((r) => (
											<li
												key={r.issueId}
												className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-3 py-2 shadow-sm"
											>
												<div>
													<p className="font-medium text-shelf-900">{r.book.title}</p>
													<p className="text-xs text-shelf-500">
														Issue #{r.issueId} · {r.issueDate}
													</p>
												</div>
												<button
													type="button"
													onClick={() => void returnLoan(r.issueId)}
													disabled={returnBusyId === r.issueId}
													className="rounded-lg bg-leaf-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-leaf-500 disabled:opacity-60"
												>
													{returnBusyId === r.issueId ? 'Returning…' : 'Return'}
												</button>
											</li>
										))}
									</ul>
								)}
							</div>

							<form onSubmit={(e) => void quickReturn(e)} className="border-t border-parchment-200 pt-4">
								<label className="text-sm font-medium text-shelf-800" htmlFor="quick-issue">
									Or return by issue ID
								</label>
								<div className="mt-2 flex gap-2">
									<input
										id="quick-issue"
										inputMode="numeric"
										value={quickIssueId}
										onChange={(e) => setQuickIssueId(e.target.value)}
										placeholder="e.g. 1"
										className="w-full rounded-xl border border-parchment-200 bg-white px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
									/>
									<button
										type="submit"
										disabled={quickReturnBusy}
										className="shrink-0 rounded-xl bg-shelf-900 px-4 py-2 text-sm font-semibold text-white hover:bg-shelf-800 disabled:opacity-60"
									>
										{quickReturnBusy ? '…' : 'Return'}
									</button>
								</div>
							</form>
						</div>
					</section>
				</div>
			)}
		</div>
	);
}
