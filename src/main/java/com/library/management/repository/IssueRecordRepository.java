package com.library.management.repository;

import com.library.management.entity.IssueRecord;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface IssueRecordRepository extends JpaRepository<IssueRecord, Long> {

	long countByMember_MemberIdAndReturnDateIsNull(Long memberId);

	List<IssueRecord> findByMember_MemberIdAndReturnDateIsNull(Long memberId);

	Optional<IssueRecord> findByBook_BookIdAndReturnDateIsNull(Long bookId);

	List<IssueRecord> findByReturnDateIsNull();

	long countByReturnDateIsNull();
}
