package com.campuslink.backend.user.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserCreateCheckers {

    private final UserRepository userRepository;

    public void checkEmailUniqueness(String email) {
        if (userRepository.existsByEmail(email)) {
            throw new BusinessException("Bu e-posta adresiyle zaten bir kullanıcı kayıtlı.");
        }
    }

    public void checkPhoneUniqueness(String phoneNumber) {
        if (phoneNumber != null && userRepository.findByPhoneNumber(phoneNumber).isPresent()) {
            throw new BusinessException("Bu telefon numarası zaten kayıtlı.");
        }
    }
}
