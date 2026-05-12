package com.library.management.dto.auth;

import com.library.management.entity.MemberRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuthResponse {

	private String tokenType;
	private String accessToken;
	private Long memberId;
	private String name;
	private String email;
	private MemberRole role;
}
