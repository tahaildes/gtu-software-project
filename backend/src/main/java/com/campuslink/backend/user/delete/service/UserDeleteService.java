package com.campuslink.backend.user.delete.service;

import com.campuslink.backend.user.delete.action.UserDeleteActions;
import com.campuslink.backend.user.delete.checker.UserDeleteCheckers;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class UserDeleteService {

    private final UserDeleteActions userDeleteActions;
    private final UserDeleteCheckers userDeleteCheckers;

    @Transactional
    public RestResponse<Void> deleteUser(final User user) {
        userDeleteCheckers.check(user);

        userDeleteActions.delete(user);

        return RestResponse.success(null, "User deleted successfully.");
    }
}
