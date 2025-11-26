package com.campuslink.backend.user.service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import java.util.Optional;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campuslink.backend.user.entity.ForgotToken;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.ForgotTokenRepository;
import com.campuslink.backend.user.repository.UserRepository;

@Service
public class UserForgotService {

    private final UserRepository userRepository;
    private final ForgotTokenRepository tokenRepository;
    private final JavaMailSender mailSender;
    private final PasswordEncoder passwordEncoder;

    private final SecureRandom random = new SecureRandom();

    // token geçerlilik süresi (örnek 15 dakika)
    private final Duration TOKEN_TTL = Duration.ofMinutes(15);

    public UserForgotService(UserRepository userRepository,
            ForgotTokenRepository tokenRepository,
            JavaMailSender mailSender,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.tokenRepository = tokenRepository;
        this.mailSender = mailSender;
        this.passwordEncoder = passwordEncoder;
    }

    public static String generateNumericCode(int length) {
        SecureRandom rnd = new SecureRandom();
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            sb.append(rnd.nextInt(10));
        }
        return sb.toString();
    }

    @Transactional
    public void sendCode(String email) {
        User user = userRepository.findByEmailIgnoreCase(email.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new IllegalArgumentException("User with that email not found."));

        // rate limiting / cooldown kontrolü (opsiyonel): örn aynı user için son tokenın yaşı küçükse reddet
        Optional<ForgotToken> latestOpt = tokenRepository.findTopByUserAndUsedFalseOrderByCreatedAtDesc(user);
        if (latestOpt.isPresent()) {
            ForgotToken latest = latestOpt.get();
            if (latest.getExpiresAt().isAfter(Instant.now().minusSeconds(60 - 1))) {
                // eğer son kod 60sn içinde atıldıysa engelle (frontend cooldown ile uyumlu tut)
                throw new IllegalStateException("Please wait before requesting another code.");
            }
        }

        String code = generateNumericCode(6); // 6 haneli kod
        ForgotToken token = new ForgotToken();
        token.setUser(user);
        token.setToken(code);

        token.setExpiresAt(Instant.now().plus(TOKEN_TTL));
        token.setUsed(false);
        tokenRepository.save(token);

        // e-posta gönderimi (basit text mail)
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(user.getEmail());
        msg.setSubject("Your password reset code");
        msg.setText(String.format("Your verification code: %s\nThis code expires in %d minutes.", code, TOKEN_TTL.toMinutes()));
        mailSender.send(msg);
    }

    @Transactional
    public void resetPassword(String email, String code, String newPassword) {
        User user = userRepository.findByEmailIgnoreCase(email.trim().toLowerCase(Locale.ROOT))
                .orElseThrow(() -> new IllegalArgumentException("User with that email not found."));

        ForgotToken token = tokenRepository.findTopByUserAndTokenAndUsedFalseOrderByCreatedAtDesc(user, code)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired code."));

        if (token.getExpiresAt().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Code has expired.");
        }

        // update password (hash)
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        // işaretle kullanıldı
        token.setUsed(true);
        tokenRepository.save(token);

        // isteğe bağlı: temizleme (eski tokenları silebilirsin)
    }
}
