package com.library.management.controller;

import com.library.management.dto.auth.AuthLoginRequest;
import com.library.management.dto.auth.AuthResponse;
import com.library.management.dto.member.MemberSignupRequest;
import com.library.management.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

	private final AuthService authService;

	@PostMapping("/login")
	public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthLoginRequest request) {
		return ResponseEntity.ok(authService.login(request));
	}

	@PostMapping("/register")
	public ResponseEntity<AuthResponse> register(@Valid @RequestBody MemberSignupRequest request) {
		AuthResponse body = authService.registerMember(request);
		return ResponseEntity.status(HttpStatus.CREATED).body(body);
	}
}
