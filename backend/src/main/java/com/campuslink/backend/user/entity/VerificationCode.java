package com.campuslink.backend.user.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "t_verification_tokens")
public class VerificationCode {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "email", nullable = false, length = 320)
    private String email;

    @Column(name = "token", nullable = false, length = 64)
    private String token;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "expiry_date", nullable = false)
    private Instant expiryDate;

    @Column(name = "is_used", nullable = false)
    private Boolean isUsed = false;

    public VerificationCode(String email, String token, Instant createdAt, Instant expiryDate) {
        this.email = email;
        this.token = token;
        this.createdAt = createdAt;
        this.expiryDate = expiryDate;
        this.isUsed = false;
    }

}
