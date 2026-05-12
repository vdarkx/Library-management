package com.library.management.dto.member;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberSignupRequest {

	@NotBlank(message = "Name is required")
	@Size(max = 200)
	private String name;

	@NotBlank(message = "Email is required")
	@Email(message = "Email must be valid")
	@Size(max = 255)
	private String email;

	@NotBlank(message = "Password is required")
	@Size(min = 6, max = 128)
	private String password;
}
