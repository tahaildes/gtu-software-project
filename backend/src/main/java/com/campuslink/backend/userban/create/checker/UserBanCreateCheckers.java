package com.campuslink.backend.userban.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
import com.campuslink.backend.user.repository.UserRepository;
import com.campuslink.backend.userban.repository.UserBanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserBanCreateCheckers {

    private final UserRepository userRepository;
    private final UserBanRepository userBanRepository;

    public void checkUserExists(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new BusinessException("User not found.", HttpStatus.NOT_FOUND);
        }
    }

    public void checkBannedByIsAdmin(User bannedBy) {
        if (bannedBy.getRole() != UserRole.ADMIN) {
            throw new BusinessException("Only admin users can perform ban operations.", HttpStatus.FORBIDDEN);
        }
    }

    public void checkUserNotAlreadyBanned(Long userId) {
        if (userBanRepository.existsByUserIdAndIsActiveTrue(userId)) {
            throw new BusinessException("This user is already banned.");
        }
    }

    public void checkNotSelfBan(Long userId, Long bannedByUserId) {
        if (userId.equals(bannedByUserId)) {
            throw new BusinessException("You cannot ban yourself.");
        }
    }
}
