import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apiJson } from '../../api/client';
import type { Book } from '../../types';
import { useToast } from '../../context/ToastContext';
import { Modal } from '../../components/Modal';

type FilterMode = 'all' | 'available' | 'issued';

export function AdminBooksPage() {
	const { show, showError } = useToast();
	const [books, setBooks] = useState<Book[]>([]);
	const [loading, setLoading] = useState(true);
	const [filter, setFilter] = useState<FilterMode>('all');
	const [titleQ, setTitleQ] = useState('');
	const [authorQ, setAuthorQ] = useState('');
	const [modalOpen, setModalOpen] = useState(false);
	const [editBook, setEditBook] = useState<Book | null>(null);
	const [newTitle, setNewTitle] = useState('');
	const [newAuthor, setNewAuthor] = useState('');
	const [submitting, setSubmitting] = useState(false);

	const refresh = useCallback(async () => {
		const data = await apiJson<Book[]>('/books');
		setBooks(data);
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

	const displayed = useMemo(() => {
		if (filter === 'available') {
			return books.filter((b) => b.available);
		}
		if (filter === 'issued') {
			return books.filter((b) => !b.available);
		}
		return books;
	}, [books, filter]);

	async function searchTitle() {
		try {
			setLoading(true);
			const q = titleQ.trim();
			const data = await apiJson<Book[]>(`/books/search/title?title=${encodeURIComponent(q)}`);
			setBooks(data);
			show(q ? `Found ${data.length} matches` : 'Title search results', 'info');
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
			setBooks(data);
			show(q ? `Found ${data.length} matches` : 'Author search results', 'info');
		} catch (e) {
			showError(e);
		} finally {
			setLoading(false);
		}
	}

	async function resetList() {
		try {
			setLoading(true);
			setTitleQ('');
			setAuthorQ('');
			await refresh();
			setFilter('all');
		} catch (e) {
			showError(e);
		} finally {
			setLoading(false);
		}
	}

	function openCreate() {
		setEditBook(null);
		setNewTitle('');
		setNewAuthor('');
		setModalOpen(true);
	}

	function openEdit(b: Book) {
		setEditBook(b);
		setNewTitle(b.title);
		setNewAuthor(b.author);
		setModalOpen(true);
	}

	async function saveBook(e: React.FormEvent) {
		e.preventDefault();
		try {
			setSubmitting(true);
			if (editBook) {
				await apiJson<Book>(`/books/${editBook.bookId}`, {
					method: 'PUT',
					json: { title: newTitle, author: newAuthor },
				});
				show('Book updated', 'success');
			} else {
				await apiJson<Book>('/books', {
					method: 'POST',
					json: { title: newTitle, author: newAuthor },
				});
				show('Book added', 'success');
			}
			setModalOpen(false);
			await refresh();
		} catch (err) {
			showError(err);
		} finally {
			setSubmitting(false);
		}
	}

	async function removeBook(b: Book) {
		if (!window.confirm(`Remove “${b.title}” from the catalog?`)) {
			return;
		}
		try {
			await apiJson<void>(`/books/${b.bookId}`, { method: 'DELETE' });
			show('Book deleted', 'success');
			await refresh();
		} catch (err) {
			showError(err);
		}
	}

	return (
		<div className="space-y-8">
			<div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
				<div>
					<h1 className="font-display text-3xl font-semibold tracking-tight text-shelf-900">Catalog</h1>
					<p className="mt-1 text-shelf-600">Add, edit, or retire titles.</p>
				</div>
				<button
					type="button"
					onClick={openCreate}
					className="inline-flex items-center justify-center gap-2 rounded-xl bg-shelf-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-shelf-800"
				>
					<Plus className="h-4 w-4" aria-hidden />
					New book
				</button>
			</div>

			<div className="flex flex-wrap items-center gap-2">
				{(['all', 'available', 'issued'] as const).map((m) => (
					<button
						key={m}
						type="button"
						onClick={() => setFilter(m)}
						className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
							filter === m
								? 'bg-shelf-900 text-white shadow-sm'
								: 'bg-parchment-100 text-shelf-700 hover:bg-parchment-200'
						}`}
					>
						{m === 'all' ? 'All' : m === 'available' ? 'Available' : 'Issued'}
					</button>
				))}
				<button
					type="button"
					onClick={() => void resetList()}
					className="rounded-full px-4 py-1.5 text-sm font-medium text-shelf-600 underline-offset-4 hover:underline"
				>
					Reset list
				</button>
			</div>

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

			<div className="overflow-hidden rounded-2xl border border-parchment-200 bg-white shadow-card">
				<table className="min-w-full divide-y divide-parchment-200 text-left text-sm">
					<thead className="bg-parchment-100/80 text-xs font-semibold uppercase tracking-wider text-shelf-600">
						<tr>
							<th className="px-5 py-3">Title</th>
							<th className="px-5 py-3">Author</th>
							<th className="px-5 py-3">Status</th>
							<th className="px-5 py-3 text-right">Actions</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-parchment-100">
						{loading ? (
							<tr>
								<td colSpan={4} className="px-5 py-12 text-center text-shelf-500">
									Loading…
								</td>
							</tr>
						) : displayed.length === 0 ? (
							<tr>
								<td colSpan={4} className="px-5 py-12 text-center text-shelf-500">
									No books in this view.
								</td>
							</tr>
						) : (
							displayed.map((b) => (
								<tr key={b.bookId} className="hover:bg-parchment-50/90">
									<td className="px-5 py-3 font-medium text-shelf-900">{b.title}</td>
									<td className="px-5 py-3 text-shelf-700">{b.author}</td>
									<td className="px-5 py-3">
										<span
											className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
												b.available
													? 'bg-leaf-500/15 text-leaf-800'
													: 'bg-shelf-800/10 text-shelf-800'
											}`}
										>
											{b.available ? 'Available' : 'Issued'}
										</span>
									</td>
									<td className="px-5 py-3 text-right">
										<button
											type="button"
											onClick={() => openEdit(b)}
											className="mr-2 inline-flex rounded-lg border border-parchment-200 p-2 text-shelf-800 hover:bg-parchment-50"
											aria-label="Edit"
										>
											<Pencil className="h-4 w-4" />
										</button>
										<button
											type="button"
											onClick={() => void removeBook(b)}
											className="inline-flex rounded-lg border border-red-200 p-2 text-red-700 hover:bg-red-50"
											aria-label="Delete"
										>
											<Trash2 className="h-4 w-4" />
										</button>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			<Modal
				open={modalOpen}
				title={editBook ? 'Edit book' : 'Add book'}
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
							form="book-form"
							disabled={submitting}
							className="rounded-xl bg-shelf-900 px-5 py-2 text-sm font-semibold text-white hover:bg-shelf-800 disabled:opacity-50"
						>
							{submitting ? 'Saving…' : 'Save'}
						</button>
					</>
				}
			>
				<form id="book-form" className="space-y-4" onSubmit={(e) => void saveBook(e)}>
					<div>
						<label htmlFor="title" className="text-sm font-medium text-shelf-800">
							Title
						</label>
						<input
							id="title"
							required
							value={newTitle}
							onChange={(e) => setNewTitle(e.target.value)}
							className="mt-1 w-full rounded-xl border border-parchment-200 bg-white px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
					</div>
					<div>
						<label htmlFor="author" className="text-sm font-medium text-shelf-800">
							Author
						</label>
						<input
							id="author"
							required
							value={newAuthor}
							onChange={(e) => setNewAuthor(e.target.value)}
							className="mt-1 w-full rounded-xl border border-parchment-200 bg-white px-3 py-2 text-sm outline-none ring-leaf-500/30 focus:ring-2"
						/>
					</div>
				</form>
			</Modal>
		</div>
	);
}
