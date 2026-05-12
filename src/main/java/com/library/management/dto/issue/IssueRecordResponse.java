package com.library.management.dto.issue;

import com.library.management.dto.book.BookResponse;
import com.library.management.dto.member.MemberResponse;
import java.time.LocalDate;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IssueRecordResponse {

	private Long issueId;
	private LocalDate issueDate;
	private LocalDate returnDate;
	private BookResponse book;
	private MemberResponse member;
}
