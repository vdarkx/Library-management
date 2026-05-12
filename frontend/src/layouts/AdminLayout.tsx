import { NavLink, Outlet } from 'react-router-dom';
import {
	BookMarked,
	GitBranch,
	LayoutDashboard,
	LogOut,
	ScrollText,
	Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
	{ to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
	{ to: '/admin/books', label: 'Catalog', icon: BookMarked },
	{ to: '/admin/issued', label: 'Issued', icon: ScrollText },
	{ to: '/admin/members', label: 'Members', icon: Users },
	{ to: '/admin/circulation', label: 'Circulation', icon: GitBranch },
];

export function AdminLayout() {
	const { user, logout } = useAuth();

	return (
		<div className="flex min-h-screen flex-col lg:flex-row">
			<aside className="hidden min-h-screen w-64 shrink-0 flex-col border-r border-shelf-800/80 bg-shelf-900 text-parchment-100 lg:flex">
				<div className="border-b border-shelf-800 px-6 py-8">
					<p className="font-display text-lg font-semibold tracking-tight text-parchment-50">
						Athenaeum Desk
					</p>
					<p className="mt-1 text-xs text-parchment-200/80">Librarian console</p>
				</div>
				<nav className="flex flex-1 flex-col gap-1 p-3">
					{links.map(({ to, label, icon: Icon, end }) => (
						<NavLink
							key={to}
							to={to}
							end={end}
							className={({ isActive }) =>
								`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
									isActive
										? 'bg-shelf-800 text-white shadow-card'
										: 'text-parchment-200 hover:bg-shelf-800/70 hover:text-white'
								}`
							}
						>
							<Icon className="h-5 w-5 shrink-0 opacity-90" aria-hidden />
							{label}
						</NavLink>
					))}
				</nav>
				<div className="border-t border-shelf-800 p-4">
					<p className="truncate text-xs text-parchment-300">{user?.email}</p>
					<button
						type="button"
						onClick={() => logout()}
						className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-shelf-800 px-3 py-2 text-sm font-semibold text-white hover:bg-shelf-700"
					>
						<LogOut className="h-4 w-4" aria-hidden />
						Sign out
					</button>
				</div>
			</aside>

			<div className="flex min-h-screen flex-1 flex-col">
				<header className="sticky top-0 z-40 border-b border-parchment-200 bg-parchment-50/95 px-4 py-3 backdrop-blur-md lg:hidden">
					<p className="font-display text-lg font-semibold text-shelf-900">Librarian</p>
					<nav className="mt-3 flex gap-2 overflow-x-auto pb-1" aria-label="Admin">
						{links.map(({ to, label, end }) => (
							<NavLink
								key={to}
								to={to}
								end={end}
								className={({ isActive }) =>
									`shrink-0 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
										isActive
											? 'bg-shelf-900 text-white shadow-sm'
											: 'bg-white text-shelf-800 ring-1 ring-parchment-200 hover:bg-parchment-100'
									}`
								}
							>
								{label}
							</NavLink>
						))}
						<button
							type="button"
							onClick={() => logout()}
							className="shrink-0 rounded-full bg-white px-4 py-1.5 text-sm font-semibold text-red-700 ring-1 ring-red-200"
						>
							Out
						</button>
					</nav>
				</header>
				<main className="flex-1 px-4 py-8 sm:px-6 lg:px-12 lg:py-12">
					<div className="mx-auto max-w-6xl">
						<Outlet />
					</div>
				</main>
			</div>
		</div>
	);
}
