package com.campuslink.backend.user.delete.action;

import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@AllArgsConstructor
@Component
public class UserDeleteActions {

    private final UserRepository userRepository;

    public void delete(final User user) {
        userRepository.delete(user);
    }
}
