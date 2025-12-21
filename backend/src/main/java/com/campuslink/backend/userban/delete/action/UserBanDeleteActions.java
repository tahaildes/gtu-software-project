package com.campuslink.backend.userban.delete.action;

import com.campuslink.backend.userban.entity.UserBan;
import com.campuslink.backend.userban.repository.UserBanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserBanDeleteActions {

    private final UserBanRepository userBanRepository;

    public void deactivate(UserBan ban) {
        ban.setIsActive(false);
        userBanRepository.save(ban);
    }
}
