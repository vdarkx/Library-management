package com.library.management.exception;

/**
 * Thrown when a book cannot be issued because it is already checked out or marked unavailable.
 */
public class BookNotAvailableException extends RuntimeException {

	public BookNotAvailableException(String message) {
		super(message);
	}
}
