package com.campuslink.backend.userban.service;

import com.campuslink.backend.userban.entity.BanDuration;
import com.campuslink.backend.userban.entity.UserBan;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import java.time.format.DateTimeFormatter;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserBanNotificationService {

    private final JavaMailSender mailSender;
    private static final String FROM_EMAIL = "linkcampus65@gmail.com";
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd.MM.yyyy HH:mm");

    public void sendBanNotification(UserBan ban) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(ban.getUser().getEmail());
            message.setFrom(FROM_EMAIL);
            message.setSubject("Your Account Has Been Banned - CampusLink");
            message.setText(buildBanMessage(ban));
            mailSender.send(message);
            log.info("Ban notification sent to user: {}", ban.getUser().getEmail());
        } catch (Exception ex) {
            log.error("Failed to send ban notification to user: {}", ban.getUser().getEmail(), ex);
        }
    }

    public void sendUnbanNotification(UserBan ban) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(ban.getUser().getEmail());
            message.setFrom(FROM_EMAIL);
            message.setSubject("Your Account Ban Has Been Lifted - CampusLink");
            message.setText(buildUnbanMessage(ban));
            mailSender.send(message);
            log.info("Unban notification sent to user: {}", ban.getUser().getEmail());
        } catch (Exception ex) {
            log.error("Failed to send unban notification to user: {}", ban.getUser().getEmail(), ex);
        }
    }

    private String buildBanMessage(UserBan ban) {
        StringBuilder sb = new StringBuilder();
        sb.append("Dear ").append(ban.getUser().getFullName()).append(",\n\n");
        sb.append("Your account has been banned on the CampusLink platform.\n\n");
        sb.append("Ban Reason: ").append(ban.getReason()).append("\n");
        sb.append("Ban Duration: ").append(getDurationText(ban.getDuration())).append("\n");

        if (ban.getExpiresAt() != null) {
            sb.append("Expiry Date: ").append(ban.getExpiresAt().format(DATE_FORMATTER)).append("\n");
        }

        sb.append("\nYou will not be able to access your account during this period.\n");
        sb.append("\nBest regards,\nCampusLink Team");

        return sb.toString();
    }

    private String buildUnbanMessage(UserBan ban) {
        StringBuilder sb = new StringBuilder();
        sb.append("Dear ").append(ban.getUser().getFullName()).append(",\n\n");
        sb.append("The ban on your account has been lifted.\n\n");
        sb.append("You can now log in to the CampusLink platform as usual.\n");
        sb.append("\nBest regards,\nCampusLink Team");

        return sb.toString();
    }

    private String getDurationText(BanDuration duration) {
        return switch (duration) {
            case ONE_DAY -> "1 Day";
            case ONE_WEEK -> "1 Week";
            case ONE_MONTH -> "1 Month";
            case PERMANENT -> "Permanent";
        };
    }
}
