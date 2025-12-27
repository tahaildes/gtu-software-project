package com.campuslink.backend.user.delete.action;

import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserDeleteActions Tests")
class UserDeleteActionsTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserDeleteActions actions;

    private User user;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(1L)
                .email("user@gtu.edu.tr")
                .firstName("John")
                .lastName("Doe")
                .build();
    }

    @Test
    @DisplayName("Should call repository delete")
    void shouldCallRepositoryDelete() {
        // When
        actions.delete(user);

        // Then
        verify(userRepository, times(1)).delete(user);
    }

    @Test
    @DisplayName("Should delete the correct user")
    void shouldDeleteCorrectUser() {
        // When
        actions.delete(user);

        // Then
        verify(userRepository).delete(user);
        verifyNoMoreInteractions(userRepository);
    }

    @Test
    @DisplayName("Should handle user deletion")
    void shouldHandleUserDeletion() {
        // Given
        doNothing().when(userRepository).delete(user);

        // When
        actions.delete(user);

        // Then
        verify(userRepository).delete(user);
    }
}
