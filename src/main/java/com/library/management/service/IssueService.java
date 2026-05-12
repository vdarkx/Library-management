package com.library.management.service;

import com.library.management.dto.book.BookResponse;
import com.library.management.dto.issue.IssueBookRequest;
import com.library.management.dto.issue.IssueRecordResponse;
import com.library.management.dto.member.MemberResponse;
import com.library.management.entity.Book;
import com.library.management.entity.IssueRecord;
import com.library.management.entity.Member;
import com.library.management.exception.BookNotAvailableException;
import com.library.management.exception.InvalidReturnException;
import com.library.management.exception.MaxBooksIssuedException;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.repository.IssueRecordRepository;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class IssueService {

	/** Maximum active issues per member (business rule). */
	private static final int MAX_BOOKS_PER_MEMBER = 3;

	private final IssueRecordRepository issueRecordRepository;
	private final BookService bookService;
	private final MemberService memberService;

	@Transactional
	public IssueRecordResponse issueBook(IssueBookRequest request) {
		Book book = bookService.getBookEntityById(request.getBookId());
		Member member = memberService.getMemberEntityById(request.getMemberId());

		// Book must be available for issue (not checked out / not marked unavailable).
		if (!book.isAvailable()) {
			throw new BookNotAvailableException("Book is not available for issue: " + book.getBookId());
		}

		// One member can hold at most MAX_BOOKS_PER_MEMBER active issues.
		long activeCount = issueRecordRepository.countByMember_MemberIdAndReturnDateIsNull(member.getMemberId());
		if (activeCount >= MAX_BOOKS_PER_MEMBER) {
			throw new MaxBooksIssuedException(
					"Member cannot issue more than " + MAX_BOOKS_PER_MEMBER + " books at a time");
		}

		// One copy can only have one active issue (book.available already enforces this).
		book.setAvailable(false);

		IssueRecord issue = IssueRecord.builder()
				.issueDate(LocalDate.now())
				.returnDate(null)
				.book(book)
				.member(member)
				.build();

		IssueRecord saved = issueRecordRepository.save(issue);
		return toResponse(saved);
	}

	@Transactional
	public IssueRecordResponse returnBook(Long issueId) {
		IssueRecord issue = issueRecordRepository
				.findById(issueId)
				.orElseThrow(() -> new ResourceNotFoundException("Issue not found with id: " + issueId));

		if (issue.getReturnDate() != null) {
			throw new InvalidReturnException("Book was already returned for issue id: " + issueId);
		}

		issue.setReturnDate(LocalDate.now());
		Book book = issue.getBook();
		book.setAvailable(true);

		IssueRecord saved = issueRecordRepository.save(issue);
		return toResponse(saved);
	}

	@Transactional(readOnly = true)
	public List<IssueRecordResponse> getAllActiveIssues() {
		return issueRecordRepository.findByReturnDateIsNull().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public List<IssueRecordResponse> getActiveIssuesForMember(Long memberId) {
		// Ensures member exists and throws 404 if not.
		memberService.getMemberById(memberId);
		return issueRecordRepository.findByMember_MemberIdAndReturnDateIsNull(memberId).stream()
				.map(this::toResponse)
				.toList();
	}

	private IssueRecordResponse toResponse(IssueRecord issue) {
		Book b = issue.getBook();
		Member m = issue.getMember();
		return IssueRecordResponse.builder()
				.issueId(issue.getIssueId())
				.issueDate(issue.getIssueDate())
				.returnDate(issue.getReturnDate())
				.book(BookResponse.builder()
						.bookId(b.getBookId())
						.title(b.getTitle())
						.author(b.getAuthor())
						.available(b.isAvailable())
						.build())
				.member(MemberResponse.builder()
						.memberId(m.getMemberId())
						.name(m.getName())
						.email(m.getEmail())
						.role(m.getRole())
						.build())
				.build();
	}
}
