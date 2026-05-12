package com.library.management.exception;

/**
 * Thrown when a return operation is invalid (e.g. issue already returned or wrong state).
 */
public class InvalidReturnException extends RuntimeException {

	public InvalidReturnException(String message) {
		super(message);
	}
}
