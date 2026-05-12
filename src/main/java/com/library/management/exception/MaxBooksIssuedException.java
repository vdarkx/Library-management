package com.library.management.exception;

/**
 * Thrown when a member already holds the maximum allowed number of active issues.
 */
public class MaxBooksIssuedException extends RuntimeException {

	public MaxBooksIssuedException(String message) {
		super(message);
	}
}
