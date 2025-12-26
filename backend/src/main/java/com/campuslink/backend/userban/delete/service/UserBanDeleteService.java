package com.campuslink.backend.userban.delete.service;

import com.campuslink.backend.userban.delete.action.UserBanDeleteActions;
import com.campuslink.backend.userban.delete.checker.UserBanDeleteCheckers;
import com.campuslink.backend.userban.entity.UserBan;
import com.campuslink.backend.userban.service.UserBanNotificationService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserBanDeleteService {

    private final UserBanDeleteCheckers checkers;
    private final UserBanDeleteActions actions;
    private final UserBanNotificationService notificationService;

    @Transactional
    public RestResponse<Void> unbanUser(UserBan ban) {
        checkers.checkBanExists(ban);
        checkers.checkBanIsActive(ban);

        actions.deactivate(ban);

        // Send notification email
        notificationService.sendUnbanNotification(ban);

        return RestResponse.success(null, "User ban removed successfully.");
    }
}
