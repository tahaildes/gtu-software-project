package com.campuslink.backend.userban.create.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import com.campuslink.backend.userban.create.action.UserBanCreateActions;
import com.campuslink.backend.userban.create.checker.UserBanCreateCheckers;
import com.campuslink.backend.userban.dto.request.UserBanCreateRequestDTO;
import com.campuslink.backend.userban.entity.UserBan;
import com.campuslink.backend.userban.service.UserBanNotificationService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserBanCreateService {

    private final UserBanCreateCheckers checkers;
    private final UserBanCreateActions actions;
    private final UserRepository userRepository;
    private final UserBanNotificationService notificationService;

    @Transactional
    public RestResponse<Void> banUser(UserBanCreateRequestDTO dto, User bannedBy) {
        // Get user to be banned
        User user = userRepository.findById(dto.userId())
                .orElseThrow(() -> new BusinessException("User not found.", HttpStatus.NOT_FOUND));

        // Run checks
        checkers.checkBannedByIsAdmin(bannedBy);
        checkers.checkNotSelfBan(dto.userId(), bannedBy.getId());
        checkers.checkUserNotAlreadyBanned(dto.userId());

        // Create ban
        UserBan ban = actions.create(dto, user, bannedBy);

        // Send notification email
        notificationService.sendBanNotification(ban);

        return RestResponse.success(null, "User banned successfully.");
    }
}
