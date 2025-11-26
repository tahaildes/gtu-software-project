package com.campuslink.backend.user.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.campuslink.backend.user.entity.ForgotToken;
import com.campuslink.backend.user.entity.User;

public interface ForgotTokenRepository extends JpaRepository<ForgotToken, Long> {

    // 'code' yerine 'token' kullan
    Optional<ForgotToken> findTopByUserAndTokenAndUsedFalseOrderByCreatedAtDesc(User user, String token);

    Optional<ForgotToken> findTopByUserAndUsedFalseOrderByCreatedAtDesc(User user);

    void deleteAllByExpiresAtBefore(java.time.Instant instant);
}
