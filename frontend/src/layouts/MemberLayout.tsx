import { NavLink, Outlet } from 'react-router-dom';
import { BookMarked, BookOpen, LogOut, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const links = [
	{ to: '/member', label: 'Browse', icon: BookOpen, end: true },
	{ to: '/member/loans', label: 'My books', icon: BookMarked },
	{ to: '/member/profile', label: 'Profile', icon: UserCircle },
];

export function MemberLayout() {
	const { user, logout } = useAuth();

	return (
		<div className="flex min-h-screen flex-col">
			<header className="sticky top-0 z-40 border-b border-parchment-200 bg-white/90 px-4 py-4 backdrop-blur-md">
				<div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
					<div>
						<p className="font-display text-lg font-semibold text-shelf-900">Member portal</p>
						<p className="text-xs text-shelf-600">{user?.name}</p>
					</div>
					<button
						type="button"
						onClick={() => logout()}
						className="inline-flex items-center gap-2 rounded-xl border border-parchment-200 bg-parchment-50 px-3 py-2 text-sm font-semibold text-shelf-800 hover:bg-parchment-100"
					>
						<LogOut className="h-4 w-4" aria-hidden />
						<span className="hidden sm:inline">Sign out</span>
					</button>
				</div>
				<nav className="mx-auto mt-4 flex max-w-6xl gap-2 overflow-x-auto" aria-label="Member">
					{links.map(({ to, label, icon: Icon, end }) => (
						<NavLink
							key={to}
							to={to}
							end={end}
							className={({ isActive }) =>
								`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
									isActive
										? 'bg-leaf-600 text-white shadow-sm'
										: 'bg-parchment-100 text-shelf-800 hover:bg-parchment-200'
								}`
							}
						>
							<Icon className="h-4 w-4 opacity-90" aria-hidden />
							{label}
						</NavLink>
					))}
				</nav>
			</header>
			<main className="flex-1 px-4 py-8 sm:px-6 lg:px-12">
				<div className="mx-auto max-w-6xl">
					<Outlet />
				</div>
			</main>
		</div>
	);
}
