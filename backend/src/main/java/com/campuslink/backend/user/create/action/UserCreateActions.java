package com.campuslink.backend.user.create.action;

import com.campuslink.backend.user.dto.request.UserCreateRequestDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
import com.campuslink.backend.user.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.stereotype.Component;

@AllArgsConstructor
@Component
public class UserCreateActions {

    private final UserRepository userRepository;

    /**
     * DTO'dan User entity oluşturur, repoya kaydeder ve kaydedilen entity'yi döner.
     */
    public User create(UserCreateRequestDTO dto, String encodedPassword) {
        User user = User.builder()
                .email(dto.email())
                .password(encodedPassword)
                .firstName(dto.firstName())
                .lastName(dto.lastName())
                .department(dto.department())
                .classLevel(dto.classLevel())
                .phoneNumber(dto.phoneNumber())
                .profilePhotoUrl(dto.profilePhotoUrl())
                .about(dto.about())
                .donationPoints(5)
                .isEmailVerified(false)
                .isActive(true)
                .isPhoneVisible(false)
                .role(UserRole.USER)
                .build();

        return userRepository.save(user);
    }
}
