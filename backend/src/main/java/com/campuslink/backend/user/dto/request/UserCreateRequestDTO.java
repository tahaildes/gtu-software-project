package com.campuslink.backend.user.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UserCreateRequestDTO(
        @NotBlank(message = "E-posta boş olamaz.")
        @Email(message = "Geçerli bir GTÜ e-posta adresi giriniz.")
        @Pattern(regexp = "^[A-Za-z0-9._%+-]+@gtu\\.edu\\.tr$", message = "E-posta @gtu.edu.tr uzantılı olmalıdır.")
        String email,
        @NotBlank(message = "Şifre boş olamaz.")
        @Size(min = 6, max = 255, message = "Şifre 6 ila 255 karakter arasında olmalıdır.")
        String password,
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
        String about,
        @NotBlank(message = "Doğrulama kodu boş olamaz.")
        @Size(min = 6, max = 6, message = "Doğrulama kodu 6 haneli olmalıdır.")
        String verificationCode
        ) {

}
