package com.campuslink.backend.user.update.action;

import com.campuslink.backend.media.service.MediaUploadService;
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
    private final MediaUploadService mediaUploadService;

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

        // Profile photo güncelleniyor mu kontrol et
        String newPhotoUrl = dto.profilePhotoUrl();
        String oldPhotoUrl = user.getProfilePhotoUrl();

        // Eğer yeni foto null/boş veya eski fotodan farklıysa, eski fotoyu Azure'dan
        // sil
        if (oldPhotoUrl != null && !oldPhotoUrl.isBlank()) {
            // Yeni foto yoksa veya farklıysa eski fotoyu sil
            if (newPhotoUrl == null || newPhotoUrl.isBlank() || !newPhotoUrl.equals(oldPhotoUrl)) {
                boolean deleted = mediaUploadService.deleteImage(oldPhotoUrl);
                if (deleted) {
                    log.info("Deleted old profile photo for user {}: {}", user.getId(), oldPhotoUrl);
                } else {
                    log.warn("Failed to delete old profile photo for user {}: {}", user.getId(), oldPhotoUrl);
                }
            }
        }

        // Set profile photo URL - ensure null if empty/blank
        if (newPhotoUrl == null || newPhotoUrl.isBlank()) {
            user.setProfilePhotoUrl(null);
            log.info("Profile photo removed for user {}", user.getId());
        } else {
            user.setProfilePhotoUrl(newPhotoUrl);
            log.info("Profile photo updated for user {}", user.getId());
        }

        user.setAbout(dto.about());

        return userRepository.save(user);
    }
}