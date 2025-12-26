package com.campuslink.backend.user.update.action;

import com.campuslink.backend.user.dto.request.UserUpdateRequestDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Slf4j
@AllArgsConstructor
@Component
public class UserUpdateActions {

    private final UserRepository userRepository;

    /**
     * Var olan User entity'yi UserUpdateRequestDTO içindeki alanlarla günceller.
     * Parola güncellenmez!
     */
    public User update(final UserUpdateRequestDTO dto, final User user) {

        user.setFirstName(dto.firstName());
        user.setLastName(dto.lastName());
        user.setDepartment(dto.department());
        user.setClassLevel(dto.classLevel());
        user.setPhoneNumber(dto.phoneNumber());
        user.setAbout(dto.about());

        // Update isActive if provided (for admin deactivation)
        if (dto.isActive() != null) {
            user.setIsActive(dto.isActive());
        }
        // Note: Profile photo updates are handled by dedicated updateProfilePicture
        // endpoint

        return userRepository.save(user);
    }
}