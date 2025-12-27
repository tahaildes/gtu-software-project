package com.campuslink.backend.userban.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
import com.campuslink.backend.user.repository.UserRepository;
import com.campuslink.backend.userban.repository.UserBanRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserBanCreateCheckers Tests")
class UserBanCreateCheckersTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private UserBanRepository userBanRepository;

    @InjectMocks
    private UserBanCreateCheckers checkers;

    private User adminUser;
    private User regularUser;

    @BeforeEach
    void setUp() {
        adminUser = User.builder()
                .id(1L)
                .email("admin@gtu.edu.tr")
                .role(UserRole.ADMIN)
                .build();

        regularUser = User.builder()
                .id(2L)
                .email("user@gtu.edu.tr")
                .role(UserRole.USER)
                .build();
    }

    @Nested
    @DisplayName("Admin Check Tests")
    class AdminCheckTests {

        @Test
        @DisplayName("Should throw when non-admin tries to ban")
        void shouldThrowWhenNonAdminTriesToBan() {
            // When & Then
            assertThatThrownBy(() -> checkers.checkBannedByIsAdmin(regularUser))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("Only admin users");
        }

        @Test
        @DisplayName("Should pass when admin tries to ban")
        void shouldPassWhenAdminBans() {
            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.checkBannedByIsAdmin(adminUser));
        }
    }

    @Nested
    @DisplayName("Self Ban Check Tests")
    class SelfBanCheckTests {

        @Test
        @DisplayName("Should throw when trying to self-ban")
        void shouldThrowOnSelfBan() {
            // When & Then
            assertThatThrownBy(() -> checkers.checkNotSelfBan(1L, 1L))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("cannot ban yourself");
        }

        @Test
        @DisplayName("Should pass when banning different user")
        void shouldPassWhenBanningDifferentUser() {
            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.checkNotSelfBan(2L, 1L));
        }
    }

    @Nested
    @DisplayName("Already Banned Check Tests")
    class AlreadyBannedCheckTests {

        @Test
        @DisplayName("Should throw when user is already banned")
        void shouldThrowWhenAlreadyBanned() {
            // Given
            when(userBanRepository.existsByUserIdAndIsActiveTrue(2L)).thenReturn(true);

            // When & Then
            assertThatThrownBy(() -> checkers.checkUserNotAlreadyBanned(2L))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("already banned");
        }

        @Test
        @DisplayName("Should pass when user is not banned")
        void shouldPassWhenNotBanned() {
            // Given
            when(userBanRepository.existsByUserIdAndIsActiveTrue(2L)).thenReturn(false);

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.checkUserNotAlreadyBanned(2L));
        }
    }

    @Nested
    @DisplayName("User Exists Check Tests")
    class UserExistsCheckTests {

        @Test
        @DisplayName("Should throw when user does not exist")
        void shouldThrowWhenUserNotFound() {
            // Given
            when(userRepository.existsById(999L)).thenReturn(false);

            // When & Then
            assertThatThrownBy(() -> checkers.checkUserExists(999L))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("User not found");
        }

        @Test
        @DisplayName("Should pass when user exists")
        void shouldPassWhenUserExists() {
            // Given
            when(userRepository.existsById(2L)).thenReturn(true);

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.checkUserExists(2L));
        }
    }
}
