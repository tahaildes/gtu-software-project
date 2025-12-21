package com.campuslink.backend.userban.delete.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.userban.entity.UserBan;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserBanDeleteCheckers {

    public void checkBanExists(UserBan ban) {
        if (ban == null) {
            throw new BusinessException("Ban record not found.", HttpStatus.NOT_FOUND);
        }
    }

    public void checkBanIsActive(UserBan ban) {
        if (!ban.getIsActive()) {
            throw new BusinessException("This ban has already been removed.");
        }
    }
}
