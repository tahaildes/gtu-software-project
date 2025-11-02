package com.campuslink.backend.user.create.service;

import com.campuslink.backend.user.create.action.UserCreateActions;
import com.campuslink.backend.user.create.checker.UserCreateCheckers;
import com.campuslink.backend.user.dto.request.UserCreateRequestDTO;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@RequiredArgsConstructor
@Service
public class UserCreateService {

    private final UserCreateCheckers checkers;
    private final UserCreateActions actions;
    private final PasswordEncoder passwordEncoder;

    /**
     * Yeni kullanıcı oluşturma işlemi.
     * Checkers ile doğrulama yapılır.
     * Şifre encode edilir.
     * Action aracılığıyla veritabanına kaydedilir.
     * Sadece işlem sonucunu RestResponse olarak döner.
     */
    @Transactional
    public RestResponse<Void> createUser(UserCreateRequestDTO dto) {
        checkers.checkEmailUniqueness(dto.email());
        checkers.checkPhoneUniqueness(dto.phoneNumber());

        String encodedPassword = passwordEncoder.encode(dto.password());

        actions.create(dto, encodedPassword);

        return RestResponse.success(null, "Kullanıcı başarıyla oluşturuldu.");
    }
}
