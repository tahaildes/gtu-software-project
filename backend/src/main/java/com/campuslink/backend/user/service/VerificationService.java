package com.campuslink.backend.user.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Random;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.campuslink.backend.user.entity.VerificationCode;
import com.campuslink.backend.user.repository.VerificationCodeRepository;

import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class VerificationService {

    private final VerificationCodeRepository repo;
    private final JavaMailSender mailSender;
    private final Random random = new Random();

    private String generateNumericCode(int length) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < length; i++) {
            sb.append(random.nextInt(10));
        }
        return sb.toString();
    }

    @Transactional
    public void generateAndSendCode(String email) {
        // generate 6-digit code
        String code = generateNumericCode(6);
        Instant now = Instant.now();
        Instant expiry = now.plus(15, ChronoUnit.MINUTES);

        VerificationCode vc = new VerificationCode(email, code, now, expiry);
        repo.save(vc);

        // send mail
        SimpleMailMessage message = new SimpleMailMessage();
        message.setTo(email);
        message.setFrom("linkcampus65@gmail.com"); // veya application.yml içindeki mail user
        message.setSubject("Your verification code");
        message.setText("Your verification code: " + code + "\nThis code expires in 15 minutes.");
        mailSender.send(message);
    }

    @Transactional
    public boolean validateAndConsume(String email, String token) {
        var opt = repo.findFirstByEmailAndTokenAndIsUsedFalseOrderByCreatedAtDesc(email, token);
        ;
        if (opt.isEmpty()) {
            return false;
        }

        VerificationCode vc = opt.get();

        if (vc.getExpiryDate().isBefore(Instant.now())) {
            return false;
        }

        vc.setUsed(true); // ✅ doğru setter
        repo.save(vc);
        return true;
    }

}
