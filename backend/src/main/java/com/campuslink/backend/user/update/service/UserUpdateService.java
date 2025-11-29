package com.campuslink.backend.user.update.service;

import com.campuslink.backend.user.dto.request.UserUpdateRequestDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.update.action.UserUpdateActions;
import com.campuslink.backend.user.update.checker.UserUpdateCheckers;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserUpdateService {

    private final UserUpdateCheckers checkers;
    private final UserUpdateActions actions;

    @Transactional
    public RestResponse<Void> updateUser(final UserUpdateRequestDTO dto, final User user) {

        checkers.checkPhoneUniqueness(user.getId(), dto.phoneNumber());

        actions.update(dto, user);

        return RestResponse.success(null, "User updated successfully.");
    }
}