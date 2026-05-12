package com.library.management.controller;

import com.library.management.dto.issue.IssueBookRequest;
import com.library.management.dto.issue.IssueRecordResponse;
import com.library.management.service.IssueService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/issues")
@RequiredArgsConstructor
public class IssueController {

	private final IssueService issueService;

	@PostMapping("/issue")
	public ResponseEntity<IssueRecordResponse> issueBook(@Valid @RequestBody IssueBookRequest request) {
		IssueRecordResponse body = issueService.issueBook(request);
		return ResponseEntity.status(HttpStatus.CREATED).body(body);
	}

	@PutMapping("/return/{issueId}")
	public ResponseEntity<IssueRecordResponse> returnBook(@PathVariable Long issueId) {
		return ResponseEntity.ok(issueService.returnBook(issueId));
	}
}
