import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { apiJson } from '../../api/client';
import type { Book } from '../../types';
import { useToast } from '../../context/ToastContext';

export function MemberBrowsePage() {
	const { show, showError } = useToast();
	const [books, setBooks] = useState<Book[]>([]);
	const [loading, setLoading] = useState(true);
	const [titleQ, setTitleQ] = useState('');
	const [authorQ, setAuthorQ] = useState('');

	const refreshAvailable = useCallback(async () => {
		const data = await apiJson<Book[]>('/books/available');
		setBooks(data);
	}, []);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			try {
				setLoading(true);
				await refreshAvailable();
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
	}, [refreshAvailable, showError]);

	const stats = useMemo(() => ({ count: books.length }), [books]);

	async function searchTitle() {
		try {
			setLoading(true);
			const q = titleQ.trim();
			const data = await apiJson<Book[]>(`/books/search/title?title=${encodeURIComponent(q)}`);
			const filtered = data.filter((b) => b.available);
			setBooks(filtered);
			show(filtered.length ? `Found ${filtered.length} available matches` : 'No available matches', 'info');
		} catch (e) {
			showError(e);
		} finally {
			setLoading(false);
		}
	}

	async function searchAuthor() {
		try {
			setLoading(true);
			const q = authorQ.trim();
			const data = await apiJson<Book[]>(`/books/search/author?author=${encodeURIComponent(q)}`);
			const filtered = data.filter((b) => b.available);
			setBooks(filtered);
			show(filtered.length ? `Found ${filtered.length} available matches` : 'No available matches', 'info');
		} catch (e) {
			showError(e);
		} finally {
			setLoading(false);
		}
	}

	async function reset() {
		try {
			setLoading(true);
			setTitleQ('');
			setAuthorQ('');
			await refreshAvailable();
		} catch (e) {
			showError(e);
		} finally {
			setLoading(false);
		}
	}

	return (
		<div className="space-y-8">
			<header>
				<h1 className="font-display text-3xl font-semibold tracking-tight text-shelf-900">Browse shelves</h1>
				<p className="mt-2 text-shelf-600">
					Only titles that are currently available are listed — search scopes to in-stock copies.
				</p>
				<p className="mt-2 text-sm font-medium text-leaf-800">{stats.count} available now</p>
			</header>

			<div className="grid gap-4 lg:grid-cols-2">
				<div className="rounded-2xl border border-parchment-200 bg-white p-4 shadow-card">
					<label className="text-xs font-semibold uppercase tracking-wide text-shelf-600">Search title</label>
					<div className="mt-2 flex gap-2">
						<input
							value={titleQ}
							onChange={(e) => setTitleQ(e.target.value)}
							className="w-full rounded-xl border border-parchment-200 bg-parchment-50 px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
						<button
							type="button"
							onClick={() => void searchTitle()}
							className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-leaf-600 px-4 py-2 text-sm font-semibold text-white hover:bg-leaf-500"
						>
							<Search className="h-4 w-4" aria-hidden />
							Go
						</button>
					</div>
				</div>
				<div className="rounded-2xl border border-parchment-200 bg-white p-4 shadow-card">
					<label className="text-xs font-semibold uppercase tracking-wide text-shelf-600">Search author</label>
					<div className="mt-2 flex gap-2">
						<input
							value={authorQ}
							onChange={(e) => setAuthorQ(e.target.value)}
							className="w-full rounded-xl border border-parchment-200 bg-parchment-50 px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
						<button
							type="button"
							onClick={() => void searchAuthor()}
							className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-leaf-600 px-4 py-2 text-sm font-semibold text-white hover:bg-leaf-500"
						>
							<Search className="h-4 w-4" aria-hidden />
							Go
						</button>
					</div>
				</div>
			</div>

			<button
				type="button"
				onClick={() => void reset()}
				className="text-sm font-semibold text-shelf-700 underline-offset-4 hover:underline"
			>
				Show all available
			</button>

			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
				{loading ? (
					<p className="text-shelf-600">Loading titles…</p>
				) : books.length === 0 ? (
					<p className="text-shelf-600">Nothing available matches this view.</p>
				) : (
					books.map((b) => (
						<div
							key={b.bookId}
							className="rounded-2xl border border-parchment-200 bg-white p-5 shadow-card transition hover:shadow-glow"
						>
							<p className="font-display text-lg font-semibold text-shelf-900">{b.title}</p>
							<p className="mt-2 text-sm text-shelf-700">{b.author}</p>
							<p className="mt-4 font-mono text-xs text-shelf-400">#{b.bookId}</p>
						</div>
					))
				)}
			</div>
		</div>
	);
}
