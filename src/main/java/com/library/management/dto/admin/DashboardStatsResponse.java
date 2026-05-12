package com.library.management.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStatsResponse {

	private long totalBooks;
	private long availableBooks;
	private long issuedBooks;
	private long totalMembers;
}
