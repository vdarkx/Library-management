package com.library.management.exception;

/** Invalid credentials or expired session (HTTP 401). */
public class UnauthorizedException extends RuntimeException {

	public UnauthorizedException(String message) {
		super(message);
	}
}
