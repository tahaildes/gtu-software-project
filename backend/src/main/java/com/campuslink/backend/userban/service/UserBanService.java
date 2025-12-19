package com.campuslink.backend.userban.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.userban.create.service.UserBanCreateService;
import com.campuslink.backend.userban.delete.service.UserBanDeleteService;
import com.campuslink.backend.userban.dto.request.UserBanCreateRequestDTO;
import com.campuslink.backend.userban.entity.UserBan;
import com.campuslink.backend.userban.repository.UserBanRepository;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class UserBanService {

    private final UserBanCreateService createService;
    private final UserBanDeleteService deleteService;
    private final UserBanRepository userBanRepository;

    public RestResponse<Void> ban(UserBanCreateRequestDTO dto, User currentUser) {
        return createService.banUser(dto, currentUser);
    }

    public RestResponse<Void> unban(Long banId) {
        UserBan ban = userBanRepository.findById(banId)
                .orElseThrow(() -> new BusinessException("Ban record not found.", HttpStatus.NOT_FOUND));
        return deleteService.unbanUser(ban);
    }

    public boolean isUserBanned(Long userId) {
        return userBanRepository.existsByUserIdAndIsActiveTrue(userId);
    }

    public UserBan findById(Long banId) {
        return userBanRepository.findById(banId)
                .orElseThrow(() -> new BusinessException("Ban record not found.", HttpStatus.NOT_FOUND));
    }
}
