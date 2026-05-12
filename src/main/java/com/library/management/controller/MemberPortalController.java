package com.library.management.controller;

import com.library.management.dto.issue.IssueRecordResponse;
import com.library.management.dto.member.MemberResponse;
import com.library.management.security.MemberUserDetails;
import com.library.management.service.IssueService;
import com.library.management.service.MemberService;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/member")
@RequiredArgsConstructor
public class MemberPortalController {

	private final MemberService memberService;
	private final IssueService issueService;

	@GetMapping("/me")
	public ResponseEntity<MemberResponse> me(@AuthenticationPrincipal MemberUserDetails user) {
		return ResponseEntity.ok(memberService.getMemberById(user.getMemberId()));
	}

	@GetMapping("/me/issues")
	public ResponseEntity<List<IssueRecordResponse>> myIssues(@AuthenticationPrincipal MemberUserDetails user) {
		return ResponseEntity.ok(issueService.getActiveIssuesForMember(user.getMemberId()));
	}
}
