import { Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { AdminLayout } from './layouts/AdminLayout';
import { MemberLayout } from './layouts/MemberLayout';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminBooksPage } from './pages/admin/AdminBooksPage';
import { AdminIssuedPage } from './pages/admin/AdminIssuedPage';
import { MembersPage } from './pages/MembersPage';
import { CirculationPage } from './pages/CirculationPage';
import { MemberBrowsePage } from './pages/member/MemberBrowsePage';
import { MemberLoansPage } from './pages/member/MemberLoansPage';
import { MemberProfilePage } from './pages/member/MemberProfilePage';

export default function App() {
	return (
		<ToastProvider>
			<AuthProvider>
				<Routes>
					<Route path="/login" element={<LoginPage />} />
					<Route path="/register" element={<RegisterPage />} />

					<Route element={<ProtectedRoute role="LIBRARIAN" />}>
						<Route path="/admin" element={<AdminLayout />}>
							<Route index element={<AdminDashboard />} />
							<Route path="books" element={<AdminBooksPage />} />
							<Route path="issued" element={<AdminIssuedPage />} />
							<Route path="members" element={<MembersPage />} />
							<Route path="circulation" element={<CirculationPage />} />
						</Route>
					</Route>

					<Route element={<ProtectedRoute role="MEMBER" />}>
						<Route path="/member" element={<MemberLayout />}>
							<Route index element={<MemberBrowsePage />} />
							<Route path="loans" element={<MemberLoansPage />} />
							<Route path="profile" element={<MemberProfilePage />} />
						</Route>
					</Route>

					<Route path="/" element={<Navigate to="/login" replace />} />
					<Route path="*" element={<Navigate to="/login" replace />} />
				</Routes>
			</AuthProvider>
		</ToastProvider>
	);
}
