package com.campuslink.backend.user.update.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class UserUpdateCheckers {

    private final UserRepository userRepository;

    /**
     * Telefon numarası null değilse ve bir başka kullanıcıda kayıtlıysa hata fırlatır.
     */
    public void checkPhoneUniqueness(final Long userId, final String phoneNumber) {
        if (phoneNumber == null) {
            return;
        }

        userRepository.findByPhoneNumberAndIdNot(phoneNumber, userId)
                .ifPresent(u -> {
                    throw new BusinessException("Bu telefon numarası başka bir kullanıcı tarafından kullanılıyor.");
                });
    }
}