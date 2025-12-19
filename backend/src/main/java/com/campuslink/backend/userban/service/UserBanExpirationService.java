package com.campuslink.backend.userban.service;

import com.campuslink.backend.userban.entity.UserBan;
import com.campuslink.backend.userban.repository.UserBanRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserBanExpirationService {

    private final UserBanRepository userBanRepository;
    private final UserBanNotificationService notificationService;

    /**
     * Her dakika çalışarak süresi dolmuş banları kaldırır.
     * Cron: saniye dakika saat gün ay haftanınGünü
     * "0 * * * * *" = Her dakikanın 0. saniyesinde
     */
    @Scheduled(cron = "0 * * * * *")
    @Transactional
    public void processExpiredBans() {
        LocalDateTime now = LocalDateTime.now();
        List<UserBan> expiredBans = userBanRepository.findByIsActiveTrueAndExpiresAtBefore(now);

        if (expiredBans.isEmpty()) {
            log.debug("No expired bans found.");
            return;
        }

        log.info("Processing {} expired bans.", expiredBans.size());

        for (UserBan ban : expiredBans) {
            try {
                ban.setIsActive(false);
                userBanRepository.save(ban);
                notificationService.sendUnbanNotification(ban);
                log.info("Expired ban removed for user: {}", ban.getUser().getEmail());
            } catch (Exception ex) {
                log.error("Failed to process expired ban for user: {}", ban.getUser().getEmail(), ex);
            }
        }
    }
}
