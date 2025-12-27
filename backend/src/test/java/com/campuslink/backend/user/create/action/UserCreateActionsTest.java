package com.campuslink.backend.user.create.action;

import com.campuslink.backend.user.dto.request.UserCreateRequestDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
import com.campuslink.backend.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserCreateActions Tests")
class UserCreateActionsTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserCreateActions userCreateActions;

    private UserCreateRequestDTO validDto;
    private static final String ENCODED_PASSWORD = "encodedPassword123";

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
                null, // profilePhotoUrl
                "About me",
                "123456" // verificationCode
        );
    }

    @Test
    @DisplayName("Should create user with 150 donation points")
    void shouldCreateUserWith150DonationPoints() {
        // Given
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // When
        User createdUser = userCreateActions.create(validDto, ENCODED_PASSWORD);

        // Then
        assertThat(createdUser.getDonationPoints()).isEqualTo(150);
    }

    @Test
    @DisplayName("Should create user with correct email")
    void shouldCreateUserWithCorrectEmail() {
        // Given
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // When
        User createdUser = userCreateActions.create(validDto, ENCODED_PASSWORD);

        // Then
        assertThat(createdUser.getEmail()).isEqualTo("test@gtu.edu.tr");
    }

    @Test
    @DisplayName("Should create user with encoded password")
    void shouldCreateUserWithEncodedPassword() {
        // Given
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // When
        User createdUser = userCreateActions.create(validDto, ENCODED_PASSWORD);

        // Then
        assertThat(createdUser.getPassword()).isEqualTo(ENCODED_PASSWORD);
    }

    @Test
    @DisplayName("Should create user with USER role by default")
    void shouldCreateUserWithUserRole() {
        // Given
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // When
        User createdUser = userCreateActions.create(validDto, ENCODED_PASSWORD);

        // Then
        assertThat(createdUser.getRole()).isEqualTo(UserRole.USER);
    }

    @Test
    @DisplayName("Should create user with isActive=true")
    void shouldCreateUserAsActive() {
        // Given
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // When
        User createdUser = userCreateActions.create(validDto, ENCODED_PASSWORD);

        // Then
        assertThat(createdUser.getIsActive()).isTrue();
    }

    @Test
    @DisplayName("Should create user with isPhoneVisible=false")
    void shouldCreateUserWithPhoneNotVisible() {
        // Given
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // When
        User createdUser = userCreateActions.create(validDto, ENCODED_PASSWORD);

        // Then
        assertThat(createdUser.getIsPhoneVisible()).isFalse();
    }

    @Test
    @DisplayName("Should save user to repository")
    void shouldSaveUserToRepository() {
        // Given
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // When
        userCreateActions.create(validDto, ENCODED_PASSWORD);

        // Then
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository, times(1)).save(userCaptor.capture());

        User savedUser = userCaptor.getValue();
        assertThat(savedUser.getFirstName()).isEqualTo("John");
        assertThat(savedUser.getLastName()).isEqualTo("Doe");
        assertThat(savedUser.getDepartment()).isEqualTo("Computer Engineering");
    }

    @Test
    @DisplayName("Should set all DTO fields correctly")
    void shouldSetAllDtoFieldsCorrectly() {
        // Given
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

        // When
        User createdUser = userCreateActions.create(validDto, ENCODED_PASSWORD);

        // Then
        assertThat(createdUser.getFirstName()).isEqualTo("John");
        assertThat(createdUser.getLastName()).isEqualTo("Doe");
        assertThat(createdUser.getDepartment()).isEqualTo("Computer Engineering");
        assertThat(createdUser.getClassLevel()).isEqualTo("3");
        assertThat(createdUser.getPhoneNumber()).isEqualTo("5551234567");
        assertThat(createdUser.getAbout()).isEqualTo("About me");
    }
}
