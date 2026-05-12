import { useEffect, useState } from 'react';
import { apiJson } from '../../api/client';
import type { IssueRecord } from '../../types';
import { useToast } from '../../context/ToastContext';

export function MemberLoansPage() {
	const { showError } = useToast();
	const [issues, setIssues] = useState<IssueRecord[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			try {
				setLoading(true);
				const data = await apiJson<IssueRecord[]>('/member/me/issues');
				if (!cancelled) {
					setIssues(data);
				}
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
	}, [showError]);

	return (
		<div className="space-y-8">
			<header>
				<h1 className="font-display text-3xl font-semibold tracking-tight text-shelf-900">Your loans</h1>
				<p className="mt-2 text-shelf-600">Active checkouts tied to your member account.</p>
			</header>

			<div className="grid gap-4 md:grid-cols-2">
				{loading ? (
					<p className="text-shelf-600">Loading loans…</p>
				) : issues.length === 0 ? (
					<div className="rounded-2xl border border-dashed border-parchment-300 bg-parchment-50/80 p-8 text-shelf-700">
						You have no books checked out right now.
					</div>
				) : (
					issues.map((r) => (
						<div key={r.issueId} className="rounded-2xl border border-parchment-200 bg-white p-5 shadow-card">
							<p className="font-display text-lg font-semibold text-shelf-900">{r.book.title}</p>
							<p className="mt-1 text-sm text-shelf-700">{r.book.author}</p>
							<p className="mt-4 text-xs font-medium uppercase tracking-wide text-shelf-500">
								Issued {r.issueDate}
							</p>
							<p className="mt-1 font-mono text-xs text-shelf-400">Issue #{r.issueId}</p>
						</div>
					))
				)}
			</div>
		</div>
	);
}
