package com.library.management.dto.member;

import com.library.management.entity.MemberRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberResponse {

	private Long memberId;
	private String name;
	private String email;
	private MemberRole role;
}
