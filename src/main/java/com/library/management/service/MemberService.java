package com.library.management.service;

import com.library.management.dto.member.MemberResponse;
import com.library.management.dto.member.MemberSignupRequest;
import com.library.management.entity.Member;
import com.library.management.entity.MemberRole;
import com.library.management.exception.DuplicateEmailException;
import com.library.management.exception.ResourceNotFoundException;
import com.library.management.repository.MemberRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MemberService {

	private final MemberRepository memberRepository;
	private final PasswordEncoder passwordEncoder;

	@Transactional
	public MemberResponse registerPublicMember(MemberSignupRequest request) {
		return persistMember(request, MemberRole.MEMBER);
	}

	@Transactional
	public MemberResponse registerMemberByLibrarian(MemberSignupRequest request) {
		return persistMember(request, MemberRole.MEMBER);
	}

	private MemberResponse persistMember(MemberSignupRequest request, MemberRole role) {
		String email = request.getEmail().trim().toLowerCase();
		if (memberRepository.existsByEmailIgnoreCase(email)) {
			throw new DuplicateEmailException("Email already registered: " + email);
		}
		Member member = Member.builder()
				.name(request.getName().trim())
				.email(email)
				.passwordHash(passwordEncoder.encode(request.getPassword()))
				.role(role)
				.build();
		return toResponse(memberRepository.save(member));
	}

	@Transactional(readOnly = true)
	public List<MemberResponse> getAllMembers() {
		return memberRepository.findAll().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public MemberResponse getMemberById(Long memberId) {
		return memberRepository
				.findById(memberId)
				.map(this::toResponse)
				.orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + memberId));
	}

	Member getMemberEntityById(Long memberId) {
		return memberRepository
				.findById(memberId)
				.orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + memberId));
	}

	private MemberResponse toResponse(Member member) {
		return MemberResponse.builder()
				.memberId(member.getMemberId())
				.name(member.getName())
				.email(member.getEmail())
				.role(member.getRole())
				.build();
	}
}
