import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { apiJson } from '../../api/client';
import type { IssueRecord } from '../../types';
import { useToast } from '../../context/ToastContext';

export function AdminIssuedPage() {
	const { show, showError } = useToast();
	const [issues, setIssues] = useState<IssueRecord[]>([]);
	const [loading, setLoading] = useState(true);
	const [busyId, setBusyId] = useState<number | null>(null);

	async function load() {
		const data = await apiJson<IssueRecord[]>('/admin/issues/active');
		setIssues(data);
	}

	useEffect(() => {
		let cancelled = false;
		(async () => {
			try {
				setLoading(true);
				await load();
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

	async function returnBook(issueId: number) {
		try {
			setBusyId(issueId);
			await apiJson(`/issues/return/${issueId}`, { method: 'PUT' });
			show('Book returned', 'success');
			await load();
		} catch (e) {
			showError(e);
		} finally {
			setBusyId(null);
		}
	}

	return (
		<div className="space-y-8">
			<div>
				<h1 className="font-display text-3xl font-semibold tracking-tight text-shelf-900">
					Issued books
				</h1>
				<p className="mt-1 text-shelf-600">Active loans across all members.</p>
			</div>

			<div className="overflow-hidden rounded-2xl border border-parchment-200 bg-white shadow-card">
				<table className="min-w-full divide-y divide-parchment-200 text-left text-sm">
					<thead className="bg-parchment-100/80 text-xs font-semibold uppercase tracking-wider text-shelf-600">
						<tr>
							<th className="px-5 py-3">Book</th>
							<th className="px-5 py-3">Member</th>
							<th className="px-5 py-3">Issued</th>
							<th className="px-5 py-3 text-right">Return</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-parchment-100">
						{loading ? (
							<tr>
								<td colSpan={4} className="px-5 py-12 text-center text-shelf-500">
									Loading…
								</td>
							</tr>
						) : issues.length === 0 ? (
							<tr>
								<td colSpan={4} className="px-5 py-12 text-center text-shelf-500">
									No active issues — shelves are clear.
								</td>
							</tr>
						) : (
							issues.map((r) => (
								<tr key={r.issueId} className="hover:bg-parchment-50/90">
									<td className="px-5 py-3">
										<p className="font-medium text-shelf-900">{r.book.title}</p>
										<p className="text-xs text-shelf-600">{r.book.author}</p>
									</td>
									<td className="px-5 py-3">
										<p className="font-medium text-shelf-900">{r.member.name}</p>
										<p className="text-xs text-shelf-600">{r.member.email}</p>
									</td>
									<td className="px-5 py-3 font-mono text-xs text-shelf-700">{r.issueDate}</td>
									<td className="px-5 py-3 text-right">
										<button
											type="button"
											onClick={() => void returnBook(r.issueId)}
											disabled={busyId === r.issueId}
											className="inline-flex items-center gap-2 rounded-xl bg-leaf-600 px-3 py-2 text-xs font-semibold text-white hover:bg-leaf-500 disabled:opacity-60"
										>
											<RotateCcw className="h-3.5 w-3.5" aria-hidden />
											{busyId === r.issueId ? 'Returning…' : 'Return'}
										</button>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}
