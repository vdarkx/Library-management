package com.library.management.dto.issue;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IssueBookRequest {

	@NotNull(message = "bookId is required")
	private Long bookId;

	@NotNull(message = "memberId is required")
	private Long memberId;
}
