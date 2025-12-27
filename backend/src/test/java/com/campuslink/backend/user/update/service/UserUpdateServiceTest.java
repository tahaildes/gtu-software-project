package com.campuslink.backend.user.update.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.dto.request.UserUpdateRequestDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.update.action.UserUpdateActions;
import com.campuslink.backend.user.update.checker.UserUpdateCheckers;
import com.campuslink.backend.utils.response.RestResponse;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserUpdateService Tests")
class UserUpdateServiceTest {

    @Mock
    private UserUpdateCheckers checkers;

    @Mock
    private UserUpdateActions actions;

    @InjectMocks
    private UserUpdateService userUpdateService;

    private UserUpdateRequestDTO updateDto;
    private User existingUser;

    @BeforeEach
    void setUp() {
        updateDto = new UserUpdateRequestDTO(
                1L,
                "UpdatedJohn",
                "UpdatedDoe",
                "Electrical Engineering",
                "4",
                "5559876543",
                "Updated about me",
                null // isActive
        );

        existingUser = User.builder()
                .id(1L)
                .email("test@gtu.edu.tr")
                .firstName("John")
                .lastName("Doe")
                .department("Computer Engineering")
                .classLevel("3")
                .phoneNumber("5551234567")
                .donationPoints(150)
                .isActive(true)
                .build();
    }

    @Test
    @DisplayName("Should update user successfully when validations pass")
    void shouldUpdateUserSuccessfully() {
        // Given
        when(actions.update(any(), any())).thenReturn(existingUser);

        // When
        RestResponse<Void> response = userUpdateService.updateUser(updateDto, existingUser);

        // Then
        assertThat(response.isSuccess()).isTrue();
        assertThat(response.getMessage()).isEqualTo("User updated successfully.");
        verify(checkers).checkPhoneUniqueness(existingUser.getId(), updateDto.phoneNumber());
        verify(actions).update(updateDto, existingUser);
    }

    @Test
    @DisplayName("Should throw exception when phone number is used by another user")
    void shouldThrowExceptionWhenPhoneIsUsedByAnotherUser() {
        // Given
        doThrow(new BusinessException("Bu telefon numarası başka bir kullanıcı tarafından kullanılıyor."))
                .when(checkers).checkPhoneUniqueness(anyLong(), anyString());

        // When & Then
        assertThatThrownBy(() -> userUpdateService.updateUser(updateDto, existingUser))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("telefon");
        verify(actions, never()).update(any(), any());
    }

    @Test
    @DisplayName("Should call actions.update with correct parameters")
    void shouldCallActionsUpdateWithCorrectParameters() {
        // Given
        when(actions.update(any(), any())).thenReturn(existingUser);

        // When
        userUpdateService.updateUser(updateDto, existingUser);

        // Then
        verify(actions).update(updateDto, existingUser);
    }
}
