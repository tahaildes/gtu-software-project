package com.campuslink.backend.user.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UserUpdateRequestDTO(
        @NotNull
        Long id,
        @NotBlank(message = "İsim boş olamaz.")
        @Size(max = 100, message = "İsim 100 karakterden uzun olamaz.")
        String firstName,
        @NotBlank(message = "Soyisim boş olamaz.")
        @Size(max = 100, message = "Soyisim 100 karakterden uzun olamaz.")
        String lastName,
        @NotBlank(message = "Bölüm boş olamaz.")
        @Size(max = 100, message = "Bölüm 100 karakterden uzun olamaz.")
        String department,
        @Size(max = 50, message = "Sınıf bilgisi 50 karakterden uzun olamaz.")
        String classLevel,
        @Pattern(regexp = "^\\+?[0-9]{10,15}$", message = "Geçerli bir telefon numarası giriniz.")
        String phoneNumber,
        @Size(max = 500, message = "Profil fotoğrafı URL’si 500 karakterden uzun olamaz.")
        String profilePhotoUrl,
        @Size(max = 1000, message = "Hakkında alanı 1000 karakterden uzun olamaz.")
        String about
) {
}