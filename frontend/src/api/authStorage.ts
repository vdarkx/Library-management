import type { MemberRole } from '../types';

const TOKEN = 'library_jwt';
const USER = 'library_user';

export type StoredUser = {
	memberId: number;
	name: string;
	email: string;
	role: MemberRole;
};

export function getStoredToken(): string | null {
	return localStorage.getItem(TOKEN);
}

export function getStoredUser(): StoredUser | null {
	const raw = localStorage.getItem(USER);
	if (!raw) {
		return null;
	}
	try {
		return JSON.parse(raw) as StoredUser;
	} catch {
		return null;
	}
}

export function persistAuth(token: string, user: StoredUser): void {
	localStorage.setItem(TOKEN, token);
	localStorage.setItem(USER, JSON.stringify(user));
}

export function clearAuth(): void {
	localStorage.removeItem(TOKEN);
	localStorage.removeItem(USER);
}
