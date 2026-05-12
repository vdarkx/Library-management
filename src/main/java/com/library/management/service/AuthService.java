package com.library.management.service;

import com.library.management.dto.auth.AuthLoginRequest;
import com.library.management.dto.auth.AuthResponse;
import com.library.management.dto.member.MemberSignupRequest;
import com.library.management.exception.UnauthorizedException;
import com.library.management.security.JwtService;
import com.library.management.security.MemberUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

	private final AuthenticationManager authenticationManager;
	private final JwtService jwtService;
	private final MemberService memberService;

	public AuthResponse login(AuthLoginRequest request) {
		try {
			Authentication authentication = authenticationManager.authenticate(
					UsernamePasswordAuthenticationToken.unauthenticated(
							request.getEmail().trim().toLowerCase(), request.getPassword()));
			MemberUserDetails user = (MemberUserDetails) authentication.getPrincipal();
			String token = jwtService.generateToken(user.getMemberId(), user.getUsername(), user.getRole());
			return AuthResponse.builder()
					.tokenType("Bearer")
					.accessToken(token)
					.memberId(user.getMemberId())
					.name(user.getMember().getName())
					.email(user.getUsername())
					.role(user.getRole())
					.build();
		} catch (BadCredentialsException ex) {
			throw new UnauthorizedException("Invalid email or password");
		}
	}

	public AuthResponse registerMember(MemberSignupRequest request) {
		memberService.registerPublicMember(request);
		return login(new AuthLoginRequest(request.getEmail(), request.getPassword()));
	}
}
