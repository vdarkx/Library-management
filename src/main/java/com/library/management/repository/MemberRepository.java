package com.library.management.repository;

import com.library.management.entity.Member;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {

	boolean existsByEmailIgnoreCase(String email);

	Optional<Member> findByEmailIgnoreCase(String email);
}
