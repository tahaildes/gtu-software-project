package com.campuslink.backend.user.update.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserUpdateCheckers Tests")
class UserUpdateCheckersTest {

        @Mock
        private UserRepository userRepository;

        @InjectMocks
        private UserUpdateCheckers checkers;

        private User currentUser;
        private User otherUser;

        @BeforeEach
        void setUp() {
                currentUser = User.builder()
                                .id(1L)
                                .email("current@gtu.edu.tr")
                                .phoneNumber("5551234567")
                                .build();

                otherUser = User.builder()
                                .id(2L)
                                .email("other@gtu.edu.tr")
                                .phoneNumber("5559876543")
                                .build();
        }

        @Nested
        @DisplayName("Phone Number Uniqueness Checks")
        class PhoneUniquenessTests {

                @Test
                @DisplayName("Should throw when phone number is used by another user")
                void shouldThrowWhenPhoneUsedByOtherUser() {
                        // Given
                        String phoneNumber = "5559876543";
                        Long userId = currentUser.getId();
                        when(userRepository.findByPhoneNumberAndIdNot(phoneNumber, userId))
                                        .thenReturn(Optional.of(otherUser));

                        // When & Then
                        assertThatThrownBy(() -> checkers.checkPhoneUniqueness(userId, phoneNumber))
                                        .isInstanceOf(BusinessException.class)
                                        .hasMessageContaining("telefon numarasi")
                                        .hasMessageContaining("kullaniliyor");

                        verify(userRepository).findByPhoneNumberAndIdNot(phoneNumber, userId);
                }

                @Test
                @DisplayName("Should pass when phone number is unique")
                void shouldPassWhenPhoneIsUnique() {
                        // Given
                        String phoneNumber = "5551111111";
                        Long userId = currentUser.getId();
                        when(userRepository.findByPhoneNumberAndIdNot(phoneNumber, userId))
                                        .thenReturn(Optional.empty());

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.checkPhoneUniqueness(userId, phoneNumber));

                        verify(userRepository).findByPhoneNumberAndIdNot(phoneNumber, userId);
                }

                @Test
                @DisplayName("Should pass when phone number is null")
                void shouldPassWhenPhoneIsNull() {
                        // Given
                        Long userId = currentUser.getId();

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.checkPhoneUniqueness(userId, null));

                        verify(userRepository, never()).findByPhoneNumberAndIdNot(any(), any());
                }

                @Test
                @DisplayName("Should pass when user keeps same phone number")
                void shouldPassWhenKeepingSamePhoneNumber() {
                        // Given - user's current phone number
                        String samePhone = currentUser.getPhoneNumber();
                        Long userId = currentUser.getId();
                        when(userRepository.findByPhoneNumberAndIdNot(samePhone, userId))
                                        .thenReturn(Optional.empty()); // no other user has this phone

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.checkPhoneUniqueness(userId, samePhone));

                        verify(userRepository).findByPhoneNumberAndIdNot(samePhone, userId);
                }
        }

        @Nested
        @DisplayName("Repository Query Verification")
        class RepositoryQueryTests {

                @Test
                @DisplayName("Should query with correct userId exclusion")
                void shouldQueryWithCorrectUserIdExclusion() {
                        // Given
                        String phoneNumber = "5551234567";
                        Long userId = currentUser.getId();
                        when(userRepository.findByPhoneNumberAndIdNot(phoneNumber, userId))
                                        .thenReturn(Optional.empty());

                        // When
                        checkers.checkPhoneUniqueness(userId, phoneNumber);

                        // Then
                        verify(userRepository, times(1)).findByPhoneNumberAndIdNot(phoneNumber, userId);
                }

                @Test
                @DisplayName("Should not query repository when phone is null")
                void shouldNotQueryWhenPhoneIsNull() {
                        // Given
                        Long userId = currentUser.getId();

                        // When
                        checkers.checkPhoneUniqueness(userId, null);

                        // Then
                        verify(userRepository, never()).findByPhoneNumberAndIdNot(any(), any());
                }
        }

        @Nested
        @DisplayName("Edge Cases")
        class EdgeCaseTests {

                @Test
                @DisplayName("Should handle empty string phone number")
                void shouldHandleEmptyStringPhoneNumber() {
                        // Given
                        String emptyPhone = "";
                        Long userId = currentUser.getId();
                        when(userRepository.findByPhoneNumberAndIdNot(emptyPhone, userId))
                                        .thenReturn(Optional.empty());

                        // When & Then
                        assertThatNoException().isThrownBy(() -> checkers.checkPhoneUniqueness(userId, emptyPhone));

                        verify(userRepository).findByPhoneNumberAndIdNot(emptyPhone, userId);
                }

                @Test
                @DisplayName("Should handle whitespace phone number")
                void shouldHandleWhitespacePhoneNumber() {
                        // Given
                        String whitespacePhone = "   ";
                        Long userId = currentUser.getId();
                        when(userRepository.findByPhoneNumberAndIdNot(whitespacePhone, userId))
                                        .thenReturn(Optional.empty());

                        // When & Then
                        assertThatNoException()
                                        .isThrownBy(() -> checkers.checkPhoneUniqueness(userId, whitespacePhone));

                        verify(userRepository).findByPhoneNumberAndIdNot(whitespacePhone, userId);
                }
        }
}
