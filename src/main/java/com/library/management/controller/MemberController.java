package com.library.management.controller;

import com.library.management.dto.issue.IssueRecordResponse;
import com.library.management.dto.member.MemberResponse;
import com.library.management.dto.member.MemberSignupRequest;
import com.library.management.service.IssueService;
import com.library.management.service.MemberService;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/members")
@RequiredArgsConstructor
public class MemberController {

	private final MemberService memberService;
	private final IssueService issueService;

	@GetMapping
	public ResponseEntity<List<MemberResponse>> getAllMembers() {
		return ResponseEntity.ok(memberService.getAllMembers());
	}

	@PostMapping
	public ResponseEntity<MemberResponse> registerMember(@Valid @RequestBody MemberSignupRequest request) {
		MemberResponse created = memberService.registerMemberByLibrarian(request);
		return ResponseEntity.status(HttpStatus.CREATED).body(created);
	}

	@GetMapping("/{id}")
	public ResponseEntity<MemberResponse> getMember(@PathVariable("id") Long id) {
		return ResponseEntity.ok(memberService.getMemberById(id));
	}

	@GetMapping("/{id}/books")
	public ResponseEntity<List<IssueRecordResponse>> getIssuedBooks(@PathVariable("id") Long id) {
		return ResponseEntity.ok(issueService.getActiveIssuesForMember(id));
	}
}
