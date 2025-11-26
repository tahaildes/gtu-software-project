package com.campuslink.backend.user.service;

import com.campuslink.backend.user.create.service.UserCreateService;
import com.campuslink.backend.user.dto.request.UserCreateRequestDTO;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Transactional
@Service
public class UserService {

    private final UserCreateService userCreateService;
    private final VerificationService verificationService; // ekle

    public RestResponse<Void> create(UserCreateRequestDTO dto) {
        return userCreateService.createUser(dto);
    }

    public void sendCode(String email) {
        verificationService.generateAndSendCode(email);
    }
}
