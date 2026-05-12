import {
	createContext,
	useCallback,
	useContext,
	useMemo,
	useState,
	type ReactNode,
} from 'react';
import { apiJson } from '../api/client';
import { clearAuth, persistAuth, type StoredUser } from '../api/authStorage';
import type { AuthResponse, MemberRole } from '../types';

type AuthContextValue = {
	token: string | null;
	user: StoredUser | null;
	login: (email: string, password: string) => Promise<MemberRole>;
	register: (name: string, email: string, password: string) => Promise<void>;
	logout: () => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
	const [token, setToken] = useState<string | null>(() => localStorage.getItem('library_jwt'));
	const [user, setUser] = useState<StoredUser | null>(() => {
		const raw = localStorage.getItem('library_user');
		if (!raw) {
			return null;
		}
		try {
			return JSON.parse(raw) as StoredUser;
		} catch {
			return null;
		}
	});

	const applyAuth = useCallback((res: AuthResponse) => {
		const u: StoredUser = {
			memberId: res.memberId,
			name: res.name,
			email: res.email,
			role: res.role,
		};
		persistAuth(res.accessToken, u);
		setToken(res.accessToken);
		setUser(u);
	}, []);

	const login = useCallback(
		async (email: string, password: string) => {
			const res = await apiJson<AuthResponse>('/auth/login', {
				method: 'POST',
				json: { email, password },
				skipAuth: true,
			});
			applyAuth(res);
			return res.role;
		},
		[applyAuth]
	);

	const register = useCallback(
		async (name: string, email: string, password: string) => {
			const res = await apiJson<AuthResponse>('/auth/register', {
				method: 'POST',
				json: { name, email, password },
				skipAuth: true,
			});
			applyAuth(res);
		},
		[applyAuth]
	);

	const logout = useCallback(() => {
		clearAuth();
		setToken(null);
		setUser(null);
	}, []);

	const value = useMemo(
		() => ({
			token,
			user,
			login,
			register,
			logout,
		}),
		[token, user, login, register, logout]
	);

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
	const ctx = useContext(AuthContext);
	if (!ctx) {
		throw new Error('useAuth must be used within AuthProvider');
	}
	return ctx;
}
