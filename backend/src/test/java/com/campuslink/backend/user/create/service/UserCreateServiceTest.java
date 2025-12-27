package com.campuslink.backend.user.create.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.create.action.UserCreateActions;
import com.campuslink.backend.user.create.checker.UserCreateCheckers;
import com.campuslink.backend.user.dto.request.UserCreateRequestDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.service.VerificationService;
import com.campuslink.backend.utils.response.RestResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserCreateService Tests")
class UserCreateServiceTest {

    @Mock
    private UserCreateCheckers checkers;

    @Mock
    private UserCreateActions actions;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private VerificationService verificationService;

    @InjectMocks
    private UserCreateService userCreateService;

    private UserCreateRequestDTO validDto;

    @BeforeEach
    void setUp() {
        validDto = new UserCreateRequestDTO(
                "test@gtu.edu.tr",
                "password123",
                "John",
                "Doe",
                "Computer Engineering",
                "3",
                "5551234567",
                null,
                "About me",
                "123456");
    }

    @Test
    @DisplayName("Should create user successfully when all validations pass")
    void shouldCreateUserSuccessfully() {
        // Given
        when(passwordEncoder.encode(anyString())).thenReturn("encodedPassword");
        when(verificationService.validateAndConsume(anyString(), anyString())).thenReturn(true);
        when(actions.create(any(), anyString())).thenReturn(User.builder().build());

        // When
        RestResponse<Void> response = userCreateService.createUser(validDto);

        // Then
        assertThat(response.isSuccess()).isTrue();
        assertThat(response.getMessage()).isEqualTo("User created successfully.");
        verify(checkers).checkEmailUniqueness(validDto.email());
        verify(checkers).checkPhoneUniqueness(validDto.phoneNumber());
        verify(actions).create(any(), anyString());
    }

    @Test
    @DisplayName("Should return error when verification code is null")
    void shouldReturnErrorWhenVerificationCodeIsNull() {
        // Given
        UserCreateRequestDTO dtoWithoutCode = new UserCreateRequestDTO(
                "test@gtu.edu.tr",
                "password123",
                "John",
                "Doe",
                "Computer Engineering",
                "3",
                "5551234567",
                null,
                "About me",
                null // null verification code
        );

        // When
        RestResponse<Void> response = userCreateService.createUser(dtoWithoutCode);

        // Then
        assertThat(response.isSuccess()).isFalse();
        assertThat(response.getMessage()).contains("Verification code is required");
        verify(actions, never()).create(any(), anyString());
    }

    @Test
    @DisplayName("Should return error when verification code is blank")
    void shouldReturnErrorWhenVerificationCodeIsBlank() {
        // Given
        UserCreateRequestDTO dtoWithBlankCode = new UserCreateRequestDTO(
                "test@gtu.edu.tr",
                "password123",
                "John",
                "Doe",
                "Computer Engineering",
                "3",
                "5551234567",
                null,
                "About me",
                "   " // blank verification code
        );

        // When
        RestResponse<Void> response = userCreateService.createUser(dtoWithBlankCode);

        // Then
        assertThat(response.isSuccess()).isFalse();
        assertThat(response.getMessage()).contains("Verification code is required");
    }

    @Test
    @DisplayName("Should return error when verification code is invalid")
    void shouldReturnErrorWhenVerificationCodeIsInvalid() {
        // Given
        when(verificationService.validateAndConsume(anyString(), anyString())).thenReturn(false);

        // When
        RestResponse<Void> response = userCreateService.createUser(validDto);

        // Then
        assertThat(response.isSuccess()).isFalse();
        assertThat(response.getMessage()).contains("invalid or expired");
        verify(actions, never()).create(any(), anyString());
    }

    @Test
    @DisplayName("Should throw exception when email is not unique")
    void shouldThrowExceptionWhenEmailNotUnique() {
        // Given
        doThrow(new BusinessException("Bu e-posta adresiyle zaten bir kullanıcı kayıtlı."))
                .when(checkers).checkEmailUniqueness(anyString());

        // When & Then
        assertThatThrownBy(() -> userCreateService.createUser(validDto))
                .isInstanceOf(BusinessException.class);
        verify(actions, never()).create(any(), anyString());
    }

    @Test
    @DisplayName("Should throw exception when phone is not unique")
    void shouldThrowExceptionWhenPhoneNotUnique() {
        // Given
        doThrow(new BusinessException("Bu telefon numarası zaten kayıtlı."))
                .when(checkers).checkPhoneUniqueness(anyString());

        // When & Then
        assertThatThrownBy(() -> userCreateService.createUser(validDto))
                .isInstanceOf(BusinessException.class);
        verify(actions, never()).create(any(), anyString());
    }

    @Test
    @DisplayName("Should encode password before saving")
    void shouldEncodePasswordBeforeSaving() {
        // Given
        String rawPassword = "password123";
        String encodedPassword = "encodedPassword";
        when(passwordEncoder.encode(rawPassword)).thenReturn(encodedPassword);
        when(verificationService.validateAndConsume(anyString(), anyString())).thenReturn(true);
        when(actions.create(any(), anyString())).thenReturn(User.builder().build());

        // When
        userCreateService.createUser(validDto);

        // Then
        verify(passwordEncoder).encode(rawPassword);
        verify(actions).create(any(), eq(encodedPassword));
    }
}
