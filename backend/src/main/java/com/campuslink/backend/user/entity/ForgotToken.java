package com.campuslink.backend.user.entity;

import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "t_password_reset_tokens", indexes = {
    @Index(name = "idx_token", columnList = "token")
})
public class ForgotToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Foreign Key (user_id) ile User entity'sine ManyToOne ilişki
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false) // Tablodaki sütun adı: user_id
    private User user;

    @Column(nullable = false, length = 12)
    private String token;

    @Column(name = "expiry_date", nullable = false) // Tablodaki sütun adı: expiry_date
    private Instant expiresAt; // Java'daki alan adı: expiresAt

    @Column(name = "is_used", nullable = false) // Tablodaki sütun adı: is_used
    private boolean used = false; // Java'daki alan adı: used

    @Column(name = "created_at", nullable = false) // Tablodaki sütun adı: created_at
    private Instant createdAt = Instant.now();

}
