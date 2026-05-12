package com.library.management.service;

import com.library.management.dto.admin.DashboardStatsResponse;
import com.library.management.repository.BookRepository;
import com.library.management.repository.IssueRecordRepository;
import com.library.management.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardStatsService {

	private final BookRepository bookRepository;
	private final IssueRecordRepository issueRecordRepository;
	private final MemberRepository memberRepository;

	@Transactional(readOnly = true)
	public DashboardStatsResponse getStats() {
		long totalBooks = bookRepository.count();
		long availableBooks = bookRepository.countByAvailableTrue();
		long issuedBooks = issueRecordRepository.countByReturnDateIsNull();
		long totalMembers = memberRepository.count();
		return DashboardStatsResponse.builder()
				.totalBooks(totalBooks)
				.availableBooks(availableBooks)
				.issuedBooks(issuedBooks)
				.totalMembers(totalMembers)
				.build();
	}
}
