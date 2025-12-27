package com.campuslink.backend.user.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserCreateCheckers Tests")
class UserCreateCheckersTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserCreateCheckers userCreateCheckers;

    @Nested
    @DisplayName("Email Uniqueness Check")
    class EmailUniquenessTests {

        @Test
        @DisplayName("Should throw exception when email already exists")
        void shouldThrowExceptionWhenEmailExists() {
            // Given
            String existingEmail = "existing@gtu.edu.tr";
            when(userRepository.existsByEmail(existingEmail)).thenReturn(true);

            // When & Then
            assertThatThrownBy(() -> userCreateCheckers.checkEmailUniqueness(existingEmail))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("e-posta");
        }

        @Test
        @DisplayName("Should not throw exception when email is unique")
        void shouldNotThrowWhenEmailIsUnique() {
            // Given
            String newEmail = "new@gtu.edu.tr";
            when(userRepository.existsByEmail(newEmail)).thenReturn(false);

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> userCreateCheckers.checkEmailUniqueness(newEmail));
        }
    }

    @Nested
    @DisplayName("Phone Uniqueness Check")
    class PhoneUniquenessTests {

        @Test
        @DisplayName("Should throw exception when phone number already exists")
        void shouldThrowExceptionWhenPhoneExists() {
            // Given
            String existingPhone = "5551234567";
            User existingUser = User.builder().phoneNumber(existingPhone).build();
            when(userRepository.findByPhoneNumber(existingPhone)).thenReturn(Optional.of(existingUser));

            // When & Then
            assertThatThrownBy(() -> userCreateCheckers.checkPhoneUniqueness(existingPhone))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("telefon");
        }

        @Test
        @DisplayName("Should not throw exception when phone number is unique")
        void shouldNotThrowWhenPhoneIsUnique() {
            // Given
            String newPhone = "5559876543";
            when(userRepository.findByPhoneNumber(newPhone)).thenReturn(Optional.empty());

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> userCreateCheckers.checkPhoneUniqueness(newPhone));
        }

        @Test
        @DisplayName("Should not throw exception when phone number is null")
        void shouldNotThrowWhenPhoneIsNull() {
            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> userCreateCheckers.checkPhoneUniqueness(null));
        }
    }
}
