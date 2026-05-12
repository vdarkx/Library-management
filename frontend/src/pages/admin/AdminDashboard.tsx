import { useEffect, useState } from 'react';
import { BookMarked, BookOpen, ScrollText, Users } from 'lucide-react';
import { apiJson } from '../../api/client';
import type { DashboardStats } from '../../types';
import { useToast } from '../../context/ToastContext';

export function AdminDashboard() {
	const { showError } = useToast();
	const [stats, setStats] = useState<DashboardStats | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			try {
				setLoading(true);
				const data = await apiJson<DashboardStats>('/admin/dashboard/stats');
				if (!cancelled) {
					setStats(data);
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

	function Card({
		title,
		value,
		hint,
		icon: Icon,
		accent,
	}: {
		title: string;
		value: number | string;
		hint: string;
		icon: typeof BookOpen;
		accent: string;
	}) {
		return (
			<div className="rounded-2xl border border-parchment-200 bg-white p-6 shadow-card">
				<div className="flex items-start justify-between gap-4">
					<div>
						<p className="text-xs font-semibold uppercase tracking-wider text-shelf-600">{title}</p>
						<p className="mt-2 font-display text-4xl font-semibold tracking-tight text-shelf-900">{value}</p>
						<p className="mt-2 text-sm text-shelf-600">{hint}</p>
					</div>
					<div className={`rounded-2xl p-3 ${accent}`}>
						<Icon className="h-6 w-6" aria-hidden />
					</div>
				</div>
			</div>
		);
	}

	if (loading || !stats) {
		return <p className="text-shelf-600">Loading dashboard…</p>;
	}

	return (
		<div className="space-y-10">
			<header>
				<h1 className="font-display text-3xl font-semibold tracking-tight text-shelf-900">
					Librarian overview
				</h1>
				<p className="mt-2 max-w-2xl text-shelf-600">
					Live counts from the catalog and circulation desk — totals refresh when you open this page.
				</p>
			</header>

			<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
				<Card
					title="Total books"
					value={stats.totalBooks}
					hint="Titles on record"
					icon={BookOpen}
					accent="bg-shelf-900/10 text-shelf-900"
				/>
				<Card
					title="Available"
					value={stats.availableBooks}
					hint="Ready for checkout"
					icon={BookMarked}
					accent="bg-leaf-500/15 text-leaf-700"
				/>
				<Card
					title="Issued"
					value={stats.issuedBooks}
					hint="Active loans"
					icon={ScrollText}
					accent="bg-accent-400/15 text-accent-600"
				/>
				<Card
					title="Members"
					value={stats.totalMembers}
					hint="Registered readers & staff"
					icon={Users}
					accent="bg-rose-400/15 text-rose-700"
				/>
			</div>
		</div>
	);
}
