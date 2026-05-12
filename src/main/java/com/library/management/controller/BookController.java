package com.library.management.controller;

import com.library.management.dto.book.BookRequest;
import com.library.management.dto.book.BookResponse;
import com.library.management.service.BookService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/books")
@RequiredArgsConstructor
public class BookController {

	private final BookService bookService;

	@PostMapping
	public ResponseEntity<BookResponse> addBook(@Valid @RequestBody BookRequest request) {
		BookResponse created = bookService.addBook(request);
		return ResponseEntity.status(HttpStatus.CREATED).body(created);
	}

	@PutMapping("/{id}")
	public ResponseEntity<BookResponse> updateBook(@PathVariable Long id, @Valid @RequestBody BookRequest request) {
		return ResponseEntity.ok(bookService.updateBook(id, request));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteBook(@PathVariable Long id) {
		bookService.deleteBook(id);
		return ResponseEntity.noContent().build();
	}

	@GetMapping
	public ResponseEntity<List<BookResponse>> getAllBooks() {
		return ResponseEntity.ok(bookService.getAllBooks());
	}

	@GetMapping("/available")
	public ResponseEntity<List<BookResponse>> getAvailableBooks() {
		return ResponseEntity.ok(bookService.getAvailableBooks());
	}

	@GetMapping("/search/title")
	public ResponseEntity<List<BookResponse>> searchByTitle(@RequestParam String title) {
		return ResponseEntity.ok(bookService.searchByTitle(title));
	}

	@GetMapping("/search/author")
	public ResponseEntity<List<BookResponse>> searchByAuthor(@RequestParam String author) {
		return ResponseEntity.ok(bookService.searchByAuthor(author));
	}
}
