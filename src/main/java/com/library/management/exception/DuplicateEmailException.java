package com.library.management.exception;

/**
 * Thrown when registering a member with an email that is already in use.
 */
public class DuplicateEmailException extends RuntimeException {

	public DuplicateEmailException(String message) {
		super(message);
	}
}
