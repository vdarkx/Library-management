package com.library.management.security;

import com.library.management.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class MemberUserDetailsService implements UserDetailsService {

	private final MemberRepository memberRepository;

	@Override
	public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
		return memberRepository
				.findByEmailIgnoreCase(username.trim().toLowerCase())
				.map(MemberUserDetails::new)
				.orElseThrow(() -> new UsernameNotFoundException("User not found"));
	}

	@Transactional(readOnly = true)
	public UserDetails loadUserByMemberId(Long memberId) throws UsernameNotFoundException {
		return memberRepository
				.findById(memberId)
				.map(MemberUserDetails::new)
				.orElseThrow(() -> new UsernameNotFoundException("User not found"));
	}
}
