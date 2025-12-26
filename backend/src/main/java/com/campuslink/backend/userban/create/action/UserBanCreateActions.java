package com.campuslink.backend.userban.create.action;

import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.userban.dto.request.UserBanCreateRequestDTO;
import com.campuslink.backend.userban.entity.UserBan;
import com.campuslink.backend.userban.repository.UserBanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserBanCreateActions {

    private final UserBanRepository userBanRepository;

    public UserBan create(UserBanCreateRequestDTO dto, User user, User bannedBy) {
        UserBan ban = UserBan.builder()
                .user(user)
                .bannedBy(bannedBy)
                .reason(dto.reason())
                .duration(dto.duration())
                .expiresAt(dto.duration().getExpiryDate())
                .isActive(true)
                .build();

        return userBanRepository.save(ban);
    }
}
