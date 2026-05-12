package com.library.management.security;

import com.library.management.entity.Member;
import com.library.management.entity.MemberRole;
import java.util.Collection;
import java.util.List;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

@Getter
public class MemberUserDetails implements UserDetails {

	private final Member member;

	public MemberUserDetails(Member member) {
		this.member = member;
	}

	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		String authority =
				member.getRole() == MemberRole.LIBRARIAN ? "ROLE_LIBRARIAN" : "ROLE_MEMBER";
		return List.of(new SimpleGrantedAuthority(authority));
	}

	@Override
	public String getPassword() {
		return member.getPasswordHash();
	}

	@Override
	public String getUsername() {
		return member.getEmail();
	}

	@Override
	public boolean isAccountNonExpired() {
		return true;
	}

	@Override
	public boolean isAccountNonLocked() {
		return true;
	}

	@Override
	public boolean isCredentialsNonExpired() {
		return true;
	}

	@Override
	public boolean isEnabled() {
		return true;
	}

	public Long getMemberId() {
		return member.getMemberId();
	}

	public MemberRole getRole() {
		return member.getRole();
	}
}
