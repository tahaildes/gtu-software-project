package com.campuslink.backend.user.update.action;

import com.campuslink.backend.user.dto.request.UserUpdateRequestDTO;
import com.campuslink.backend.user.entity.User;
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
@DisplayName("UserUpdateActions Tests")
class UserUpdateActionsTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserUpdateActions actions;

    private User user;
    private UserUpdateRequestDTO dto;

    @BeforeEach
    void setUp() {
        user = User.builder()
                .id(1L)
                .email("user@gtu.edu.tr")
                .firstName("Old First")
                .lastName("Old Last")
                .department("Old Dept")
                .classLevel("1")
                .phoneNumber("5550000000")
                .about("Old About")
                .isActive(true)
                .build();

        dto = new UserUpdateRequestDTO(
                1L,
                "New First",
                "New Last",
                "New Department",
                "3",
                "5559999999",
                "New About",
                true);

        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    @Test
    @DisplayName("Should update first name")
    void shouldUpdateFirstName() {
        // When
        actions.update(dto, user);

        // Then
        assertThat(user.getFirstName()).isEqualTo("New First");
    }

    @Test
    @DisplayName("Should update last name")
    void shouldUpdateLastName() {
        // When
        actions.update(dto, user);

        // Then
        assertThat(user.getLastName()).isEqualTo("New Last");
    }

    @Test
    @DisplayName("Should update department")
    void shouldUpdateDepartment() {
        // When
        actions.update(dto, user);

        // Then
        assertThat(user.getDepartment()).isEqualTo("New Department");
    }

    @Test
    @DisplayName("Should update class level")
    void shouldUpdateClassLevel() {
        // When
        actions.update(dto, user);

        // Then
        assertThat(user.getClassLevel()).isEqualTo("3");
    }

    @Test
    @DisplayName("Should update phone number")
    void shouldUpdatePhoneNumber() {
        // When
        actions.update(dto, user);

        // Then
        assertThat(user.getPhoneNumber()).isEqualTo("5559999999");
    }

    @Test
    @DisplayName("Should update about field")
    void shouldUpdateAbout() {
        // When
        actions.update(dto, user);

        // Then
        assertThat(user.getAbout()).isEqualTo("New About");
    }

    @Test
    @DisplayName("Should update isActive when provided")
    void shouldUpdateIsActiveWhenProvided() {
        // Given
        UserUpdateRequestDTO dtoWithActive = new UserUpdateRequestDTO(
                1L, "First", "Last", "Dept", "1", "555", "About", false);

        // When
        actions.update(dtoWithActive, user);

        // Then
        assertThat(user.getIsActive()).isFalse();
    }

    @Test
    @DisplayName("Should not update isActive when null")
    void shouldNotUpdateIsActiveWhenNull() {
        // Given
        UserUpdateRequestDTO dtoWithoutActive = new UserUpdateRequestDTO(
                1L, "First", "Last", "Dept", "1", "555", "About", null);
        user.setIsActive(true);

        // When
        actions.update(dtoWithoutActive, user);

        // Then
        assertThat(user.getIsActive()).isTrue(); // Should remain unchanged
    }

    @Test
    @DisplayName("Should call repository save")
    void shouldCallRepositorySave() {
        // When
        actions.update(dto, user);

        // Then
        verify(userRepository, times(1)).save(user);
    }

    @Test
    @DisplayName("Should return updated user")
    void shouldReturnUpdatedUser() {
        // When
        User result = actions.update(dto, user);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getFirstName()).isEqualTo("New First");
        assertThat(result.getPhoneNumber()).isEqualTo("5559999999");
    }

    @Test
    @DisplayName("Should save user with all updates applied")
    void shouldSaveUserWithAllUpdatesApplied() {
        // When
        actions.update(dto, user);

        // Then
        ArgumentCaptor<User> userCaptor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(userCaptor.capture());

        User savedUser = userCaptor.getValue();
        assertThat(savedUser.getFirstName()).isEqualTo("New First");
        assertThat(savedUser.getLastName()).isEqualTo("New Last");
        assertThat(savedUser.getDepartment()).isEqualTo("New Department");
        assertThat(savedUser.getClassLevel()).isEqualTo("3");
        assertThat(savedUser.getPhoneNumber()).isEqualTo("5559999999");
    }
}
