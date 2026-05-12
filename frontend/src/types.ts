export type MemberRole = 'LIBRARIAN' | 'MEMBER';

export interface Book {
	bookId: number;
	title: string;
	author: string;
	available: boolean;
}

export interface Member {
	memberId: number;
	name: string;
	email: string;
	role: MemberRole;
}

export interface IssueRecord {
	issueId: number;
	issueDate: string;
	returnDate: string | null;
	book: Book;
	member: Member;
}

export interface AuthResponse {
	tokenType: string;
	accessToken: string;
	memberId: number;
	name: string;
	email: string;
	role: MemberRole;
}

export interface DashboardStats {
	totalBooks: number;
	availableBooks: number;
	issuedBooks: number;
	totalMembers: number;
}

export interface ApiErrorBody {
	timestamp?: string;
	status: number;
	error?: string;
	message?: string;
	path?: string;
	fieldErrors?: Record<string, string>;
}
