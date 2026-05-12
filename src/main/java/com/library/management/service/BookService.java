package com.library.management.service;

import com.library.management.dto.book.BookRequest;
import com.library.management.dto.book.BookResponse;
import com.library.management.entity.Book;
import com.library.management.exception.BookInUseException;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.repository.BookRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class BookService {

	private final BookRepository bookRepository;

	@Transactional
	public BookResponse updateBook(Long bookId, BookRequest request) {
		Book book = getBookEntityById(bookId);
		book.setTitle(request.getTitle().trim());
		book.setAuthor(request.getAuthor().trim());
		return toResponse(bookRepository.save(book));
	}

	@Transactional
	public void deleteBook(Long bookId) {
		Book book = getBookEntityById(bookId);
		if (!book.isAvailable()) {
			throw new BookInUseException(
					"Cannot delete book that is currently issued or unavailable: " + bookId);
		}
		bookRepository.delete(book);
	}

	@Transactional
	public BookResponse addBook(BookRequest request) {
		Book book = Book.builder()
				.title(request.getTitle().trim())
				.author(request.getAuthor().trim())
				.available(true)
				.build();
		return toResponse(bookRepository.save(book));
	}

	@Transactional(readOnly = true)
	public List<BookResponse> getAllBooks() {
		return bookRepository.findAll().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public List<BookResponse> getAvailableBooks() {
		return bookRepository.findByAvailableTrue().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public List<BookResponse> searchByTitle(String title) {
		String q = title == null ? "" : title.trim();
		return bookRepository.findByTitleContainingIgnoreCase(q).stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public List<BookResponse> searchByAuthor(String author) {
		String q = author == null ? "" : author.trim();
		return bookRepository.findByAuthorContainingIgnoreCase(q).stream().map(this::toResponse).toList();
	}

	Book getBookEntityById(Long bookId) {
		return bookRepository
				.findById(bookId)
				.orElseThrow(() -> new ResourceNotFoundException("Book not found with id: " + bookId));
	}

	private BookResponse toResponse(Book book) {
		return BookResponse.builder()
				.bookId(book.getBookId())
				.title(book.getTitle())
				.author(book.getAuthor())
				.available(book.isAvailable())
				.build();
	}
}
