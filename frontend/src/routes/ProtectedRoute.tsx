import { Navigate, Outlet, useLocation } from 'react-router-dom';
import type { MemberRole } from '../types';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ role }: { role: Extract<MemberRole, 'LIBRARIAN' | 'MEMBER'> }) {
	const { token, user } = useAuth();
	const location = useLocation();

	if (!token || !user) {
		return <Navigate to="/login" replace state={{ from: location.pathname }} />;
	}
	if (role === 'LIBRARIAN' && user.role !== 'LIBRARIAN') {
		return <Navigate to="/member" replace />;
	}
	if (role === 'MEMBER' && user.role !== 'MEMBER') {
		return <Navigate to="/admin" replace />;
	}
	return <Outlet />;
}
