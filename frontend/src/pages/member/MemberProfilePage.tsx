import { useEffect, useState } from 'react';
import { Mail, Shield, User } from 'lucide-react';
import { apiJson } from '../../api/client';
import type { Member } from '../../types';
import { useToast } from '../../context/ToastContext';

export function MemberProfilePage() {
	const { showError } = useToast();
	const [member, setMember] = useState<Member | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			try {
				setLoading(true);
				const data = await apiJson<Member>('/member/me');
				if (!cancelled) {
					setMember(data);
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

	if (loading || !member) {
		return <p className="text-shelf-600">Loading profile…</p>;
	}

	return (
		<div className="space-y-8">
			<header>
				<h1 className="font-display text-3xl font-semibold tracking-tight text-shelf-900">Profile</h1>
				<p className="mt-2 text-shelf-600">Details stored with your library membership.</p>
			</header>

			<div className="max-w-xl rounded-3xl border border-parchment-200 bg-white p-8 shadow-card">
				<div className="flex items-start gap-4">
					<div className="rounded-3xl bg-leaf-500/15 p-4 text-leaf-800">
						<User className="h-8 w-8" aria-hidden />
					</div>
					<div className="min-w-0 flex-1">
						<p className="font-display text-2xl font-semibold text-shelf-900">{member.name}</p>
						<p className="mt-3 flex items-center gap-2 text-sm text-shelf-700">
							<Mail className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
							{member.email}
						</p>
						<p className="mt-6 flex items-center gap-2 text-sm font-semibold text-shelf-800">
							<Shield className="h-4 w-4 text-accent-500" aria-hidden />
							Role: {member.role === 'MEMBER' ? 'Library member' : member.role}
						</p>
						<p className="mt-3 font-mono text-xs text-shelf-400">Member #{member.memberId}</p>
					</div>
				</div>
			</div>
		</div>
	);
}
