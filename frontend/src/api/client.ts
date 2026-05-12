import type { ApiErrorBody } from '../types';
import { getStoredToken } from './authStorage';

/** Use VITE_API_URL if set; otherwise same-origin `/api` (Vite dev proxy → backend). */
export function getApiBase(): string {
	const env = import.meta.env.VITE_API_URL?.trim();
	if (env) {
		return env.replace(/\/$/, '');
	}
	return '/api';
}

export class ApiError extends Error {
	constructor(
		message: string,
		readonly status: number,
		readonly body?: ApiErrorBody
	) {
		super(message);
		this.name = 'ApiError';
	}
}

export type ApiInit = RequestInit & { json?: unknown; skipAuth?: boolean };

export async function apiJson<T>(path: string, init?: ApiInit): Promise<T> {
	const base = getApiBase();
	const url = `${base}${path.startsWith('/') ? path : `/${path}`}`;
	const headers = new Headers(init?.headers);
	if (init?.json !== undefined) {
		headers.set('Content-Type', 'application/json');
	}
	if (!init?.skipAuth) {
		const token = getStoredToken();
		if (token) {
			headers.set('Authorization', `Bearer ${token}`);
		}
	}
	const res = await fetch(url, {
		...init,
		headers,
		body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
	});
	const text = await res.text();
	let parsed: unknown = undefined;
	if (text) {
		try {
			parsed = JSON.parse(text) as unknown;
		} catch {
			parsed = undefined;
		}
	}
	if (!res.ok) {
		const body = parsed as ApiErrorBody | undefined;
		const msg =
			body?.message ??
			body?.error ??
			(typeof parsed === 'object' && parsed !== null && 'message' in parsed
				? String((parsed as { message?: string }).message)
				: res.statusText);
		throw new ApiError(msg || `Request failed (${res.status})`, res.status, body);
	}
	return parsed as T;
}
