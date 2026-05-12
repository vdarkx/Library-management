package com.library.management.exception;

/** Thrown when a book cannot be deleted because it is currently issued / unavailable. */
public class BookInUseException extends RuntimeException {

	public BookInUseException(String message) {
		super(message);
	}
}
