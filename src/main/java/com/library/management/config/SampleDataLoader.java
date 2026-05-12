package com.library.management.config;

import com.library.management.entity.Book;
import com.library.management.entity.Member;
import com.library.management.entity.MemberRole;
import com.library.management.repository.BookRepository;
import com.library.management.repository.MemberRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Seeds the database with sample books, a librarian account, and member accounts for local demos.
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class SampleDataLoader implements CommandLineRunner {

	private final BookRepository bookRepository;
	private final MemberRepository memberRepository;
	private final PasswordEncoder passwordEncoder;

	@Override
	public void run(String... args) {
		if (bookRepository.count() > 0) {
			return;
		}

		bookRepository.save(Book.builder()
				.title("Clean Code")
				.author("Robert C. Martin")
				.available(true)
				.build());
		bookRepository.save(Book.builder()
				.title("Effective Java")
				.author("Joshua Bloch")
				.available(true)
				.build());
		bookRepository.save(Book.builder()
				.title("Spring in Action")
				.author("Craig Walls")
				.available(true)
				.build());

		memberRepository.save(Member.builder()
				.name("Alice Reader")
				.email("alice@example.com")
				.passwordHash(passwordEncoder.encode("member123"))
				.role(MemberRole.MEMBER)
				.build());
		memberRepository.save(Member.builder()
				.name("Bob Borrower")
				.email("bob@example.com")
				.passwordHash(passwordEncoder.encode("member123"))
				.role(MemberRole.MEMBER)
				.build());
		memberRepository.save(Member.builder()
				.name("Dana Librarian")
				.email("librarian@library.com")
				.passwordHash(passwordEncoder.encode("librarian123"))
				.role(MemberRole.LIBRARIAN)
				.build());

		log.info("Sample books and accounts loaded (librarian: librarian@library.com / librarian123).");
	}
}
