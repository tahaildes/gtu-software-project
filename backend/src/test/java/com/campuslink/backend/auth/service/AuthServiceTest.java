package com.campuslink.backend.auth.service;

import com.campuslink.backend.auth.dto.request.LoginRequestDTO;
import com.campuslink.backend.auth.dto.response.LoginResponseDTO;
import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.security.JwtTokenProvider;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
import com.campuslink.backend.user.repository.UserRepository;
import com.campuslink.backend.userban.repository.UserBanRepository;
import com.campuslink.backend.utils.response.RestResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("AuthService Tests")
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtTokenProvider tokenProvider;

    @Mock
    private UserBanRepository userBanRepository;

    @InjectMocks
    private AuthService authService;

    private User activeUser;
    private LoginRequestDTO validLoginRequest;

    @BeforeEach
    void setUp() {
        activeUser = User.builder()
                .id(1L)
                .email("test@gtu.edu.tr")
                .password("encodedPassword")
                .firstName("John")
                .lastName("Doe")
                .donationPoints(150)
                .isActive(true)
                .role(UserRole.USER)
                .build();

        validLoginRequest = new LoginRequestDTO("test@gtu.edu.tr", "password123");
    }

    @Nested
    @DisplayName("Successful Login Tests")
    class SuccessfulLoginTests {

        @Test
        @DisplayName("Should login successfully with valid credentials")
        void shouldLoginSuccessfully() {
            // Given
            when(userRepository.findByEmailIgnoreCase("test@gtu.edu.tr"))
                    .thenReturn(Optional.of(activeUser));
            when(userBanRepository.existsByUserIdAndIsActiveTrue(1L)).thenReturn(false);
            when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(true);
            when(tokenProvider.generateAccessToken(any(User.class))).thenReturn("jwt-token-here");
            when(userRepository.save(any(User.class))).thenReturn(activeUser);

            // When
            RestResponse<LoginResponseDTO> response = authService.login(validLoginRequest);

            // Then
            assertThat(response.isSuccess()).isTrue();
            assertThat(response.getMessage()).isEqualTo("Login successful.");
            assertThat(response.getData().accessToken()).isEqualTo("jwt-token-here");
            assertThat(response.getData().tokenType()).isEqualTo("Bearer");
            assertThat(response.getData().userId()).isEqualTo(1L);
            assertThat(response.getData().email()).isEqualTo("test@gtu.edu.tr");
        }

        @Test
        @DisplayName("Should update lastLoginAt on successful login")
        void shouldUpdateLastLoginAt() {
            // Given
            when(userRepository.findByEmailIgnoreCase(anyString()))
                    .thenReturn(Optional.of(activeUser));
            when(userBanRepository.existsByUserIdAndIsActiveTrue(anyLong())).thenReturn(false);
            when(passwordEncoder.matches(anyString(), anyString())).thenReturn(true);
            when(tokenProvider.generateAccessToken(any(User.class))).thenReturn("jwt-token");
            when(userRepository.save(any(User.class))).thenReturn(activeUser);

            // When
            authService.login(validLoginRequest);

            // Then
            verify(userRepository).save(activeUser);
            assertThat(activeUser.getLastLoginAt()).isNotNull();
        }

        @Test
        @DisplayName("Should return correct user role in token")
        void shouldReturnCorrectUserRole() {
            // Given
            User adminUser = User.builder()
                    .id(2L)
                    .email("admin@gtu.edu.tr")
                    .password("encodedPassword")
                    .firstName("Admin")
                    .lastName("User")
                    .isActive(true)
                    .role(UserRole.ADMIN)
                    .build();

            when(userRepository.findByEmailIgnoreCase("admin@gtu.edu.tr"))
                    .thenReturn(Optional.of(adminUser));
            when(userBanRepository.existsByUserIdAndIsActiveTrue(2L)).thenReturn(false);
            when(passwordEncoder.matches(anyString(), anyString())).thenReturn(true);
            when(tokenProvider.generateAccessToken(any(User.class))).thenReturn("admin-token");
            when(userRepository.save(any(User.class))).thenReturn(adminUser);

            LoginRequestDTO adminLogin = new LoginRequestDTO("admin@gtu.edu.tr", "password");

            // When
            RestResponse<LoginResponseDTO> response = authService.login(adminLogin);

            // Then
            assertThat(response.getData().role()).isEqualTo("ADMIN");
        }
    }

    @Nested
    @DisplayName("Failed Login Tests")
    class FailedLoginTests {

        @Test
        @DisplayName("Should throw exception when user not found")
        void shouldThrowWhenUserNotFound() {
            // Given
            when(userRepository.findByEmailIgnoreCase(anyString()))
                    .thenReturn(Optional.empty());

            // When & Then
            assertThatThrownBy(() -> authService.login(validLoginRequest))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("does not exist");
        }

        @Test
        @DisplayName("Should throw exception when user is inactive")
        void shouldThrowWhenUserInactive() {
            // Given
            User inactiveUser = User.builder()
                    .id(1L)
                    .email("test@gtu.edu.tr")
                    .password("encodedPassword")
                    .isActive(false) // Inactive
                    .build();

            when(userRepository.findByEmailIgnoreCase("test@gtu.edu.tr"))
                    .thenReturn(Optional.of(inactiveUser));

            // When & Then
            assertThatThrownBy(() -> authService.login(validLoginRequest))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("inactive");
        }

        @Test
        @DisplayName("Should throw exception when user is banned")
        void shouldThrowWhenUserBanned() {
            // Given
            when(userRepository.findByEmailIgnoreCase("test@gtu.edu.tr"))
                    .thenReturn(Optional.of(activeUser));
            when(userBanRepository.existsByUserIdAndIsActiveTrue(1L)).thenReturn(true); // Banned

            // When & Then
            assertThatThrownBy(() -> authService.login(validLoginRequest))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("banned");
        }

        @Test
        @DisplayName("Should throw exception when password is incorrect")
        void shouldThrowWhenPasswordIncorrect() {
            // Given
            when(userRepository.findByEmailIgnoreCase("test@gtu.edu.tr"))
                    .thenReturn(Optional.of(activeUser));
            when(userBanRepository.existsByUserIdAndIsActiveTrue(1L)).thenReturn(false);
            when(passwordEncoder.matches("password123", "encodedPassword")).thenReturn(false); // Wrong password

            // When & Then
            assertThatThrownBy(() -> authService.login(validLoginRequest))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("Incorrect email or password");
        }
    }

    @Nested
    @DisplayName("Token Utility Tests")
    class TokenUtilityTests {

        @Test
        @DisplayName("Should validate token correctly")
        void shouldValidateToken() {
            // Given
            when(tokenProvider.validateToken("valid-token")).thenReturn(true);

            // When
            boolean result = authService.validateToken("valid-token");

            // Then
            assertThat(result).isTrue();
        }

        @Test
        @DisplayName("Should return false for invalid token")
        void shouldReturnFalseForInvalidToken() {
            // Given
            when(tokenProvider.validateToken("invalid-token")).thenReturn(false);

            // When
            boolean result = authService.validateToken("invalid-token");

            // Then
            assertThat(result).isFalse();
        }

        @Test
        @DisplayName("Should get user ID from token")
        void shouldGetUserIdFromToken() {
            // Given
            when(tokenProvider.getUserId("some-token")).thenReturn(42L);

            // When
            Long userId = authService.getUserIdFromToken("some-token");

            // Then
            assertThat(userId).isEqualTo(42L);
        }

        @Test
        @DisplayName("Should generate token for user")
        void shouldGenerateTokenForUser() {
            // Given
            when(tokenProvider.generateAccessToken(activeUser)).thenReturn("new-jwt-token");

            // When
            String token = authService.generateTokenForUser(activeUser);

            // Then
            assertThat(token).isEqualTo("new-jwt-token");
        }
    }
}
