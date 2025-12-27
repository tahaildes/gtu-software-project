package com.campuslink.backend.user.delete.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.user.delete.action.UserDeleteActions;
import com.campuslink.backend.user.delete.checker.UserDeleteCheckers;
import com.campuslink.backend.user.entity.User;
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
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserDeleteService Tests")
class UserDeleteServiceTest {

    @Mock
    private UserDeleteActions userDeleteActions;

    @Mock
    private UserDeleteCheckers userDeleteCheckers;

    @InjectMocks
    private UserDeleteService userDeleteService;

    private User existingUser;

    @BeforeEach
    void setUp() {
        existingUser = User.builder()
                .id(1L)
                .email("test@gtu.edu.tr")
                .firstName("John")
                .lastName("Doe")
                .donationPoints(150)
                .isActive(true)
                .build();
    }

    @Test
    @DisplayName("Should delete user successfully when no active products")
    void shouldDeleteUserSuccessfully() {
        // Given - no exception from checker

        // When
        RestResponse<Void> response = userDeleteService.deleteUser(existingUser);

        // Then
        assertThat(response.isSuccess()).isTrue();
        assertThat(response.getMessage()).isEqualTo("User deleted successfully.");
        verify(userDeleteCheckers).check(existingUser);
        verify(userDeleteActions).delete(existingUser);
    }

    @Test
    @DisplayName("Should throw exception when user has active products")
    void shouldThrowExceptionWhenUserHasActiveProducts() {
        // Given
        doThrow(new BusinessException("User cannot be deleted because they have active products."))
                .when(userDeleteCheckers).check(any(User.class));

        // When & Then
        assertThatThrownBy(() -> userDeleteService.deleteUser(existingUser))
                .isInstanceOf(BusinessException.class)
                .hasMessageContaining("active products");
        verify(userDeleteActions, never()).delete(any());
    }

    @Test
    @DisplayName("Should call checker before deleting")
    void shouldCallCheckerBeforeDeleting() {
        // When
        userDeleteService.deleteUser(existingUser);

        // Then
        var inOrder = inOrder(userDeleteCheckers, userDeleteActions);
        inOrder.verify(userDeleteCheckers).check(existingUser);
        inOrder.verify(userDeleteActions).delete(existingUser);
    }
}
