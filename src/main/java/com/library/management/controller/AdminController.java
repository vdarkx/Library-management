package com.library.management.controller;

import com.library.management.dto.admin.DashboardStatsResponse;
import com.library.management.dto.issue.IssueRecordResponse;
import com.library.management.service.DashboardStatsService;
import com.library.management.service.IssueService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

	private final DashboardStatsService dashboardStatsService;
	private final IssueService issueService;

	@GetMapping("/dashboard/stats")
	public ResponseEntity<DashboardStatsResponse> stats() {
		return ResponseEntity.ok(dashboardStatsService.getStats());
	}

	@GetMapping("/issues/active")
	public ResponseEntity<List<IssueRecordResponse>> activeIssues() {
		return ResponseEntity.ok(issueService.getAllActiveIssues());
	}
}
