package com.campuslink.backend.userban.repository;

import com.campuslink.backend.userban.entity.UserBan;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserBanRepository extends JpaRepository<UserBan, Long> {

    boolean existsByUserIdAndIsActiveTrue(Long userId);

    Optional<UserBan> findByUserIdAndIsActiveTrue(Long userId);

    List<UserBan> findByIsActiveTrueAndExpiresAtBefore(LocalDateTime now);

    List<UserBan> findAllByUserId(Long userId);

    Page<UserBan> findAll(Specification<UserBan> spec, Pageable pageable);
}
