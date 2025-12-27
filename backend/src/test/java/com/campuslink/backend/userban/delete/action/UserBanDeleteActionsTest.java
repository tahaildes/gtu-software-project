package com.campuslink.backend.userban.delete.action;

import com.campuslink.backend.userban.entity.BanDuration;
import com.campuslink.backend.userban.entity.UserBan;
import com.campuslink.backend.userban.repository.UserBanRepository;
import com.campuslink.backend.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserBanDeleteActions Tests")
class UserBanDeleteActionsTest {

    @Mock
    private UserBanRepository userBanRepository;

    @InjectMocks
    private UserBanDeleteActions actions;

    private UserBan userBan;
    private User bannedUser;
    private User adminUser;

    @BeforeEach
    void setUp() {
        bannedUser = User.builder()
                .id(1L)
                .email("banned@gtu.edu.tr")
                .build();

        adminUser = User.builder()
                .id(2L)
                .email("admin@gtu.edu.tr")
                .build();

        userBan = UserBan.builder()
                .id(1L)
                .user(bannedUser)
                .bannedBy(adminUser)
                .reason("Test ban")
                .duration(BanDuration.ONE_WEEK)
                .isActive(true)
                .createdAt(LocalDateTime.now())
                .expiresAt(LocalDateTime.now().plusDays(7))
                .build();

        when(userBanRepository.save(any(UserBan.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    @Test
    @DisplayName("Should deactivate user ban")
    void shouldDeactivateUserBan() {
        // When
        actions.deactivate(userBan);

        // Then
        assertThat(userBan.getIsActive()).isFalse();
    }

    @Test
    @DisplayName("Should call repository save")
    void shouldCallRepositorySave() {
        // When
        actions.deactivate(userBan);

        // Then
        verify(userBanRepository, times(1)).save(userBan);
    }

    @Test
    @DisplayName("Should save ban with isActive set to false")
    void shouldSaveBanWithIsActiveFalse() {
        // When
        actions.deactivate(userBan);

        // Then
        ArgumentCaptor<UserBan> banCaptor = ArgumentCaptor.forClass(UserBan.class);
        verify(userBanRepository).save(banCaptor.capture());

        UserBan savedBan = banCaptor.getValue();
        assertThat(savedBan.getIsActive()).isFalse();
        assertThat(savedBan.getId()).isEqualTo(1L);
    }

    @Test
    @DisplayName("Should preserve other ban fields")
    void shouldPreserveOtherBanFields() {
        // When
        actions.deactivate(userBan);

        // Then
        assertThat(userBan.getUser()).isEqualTo(bannedUser);
        assertThat(userBan.getBannedBy()).isEqualTo(adminUser);
        assertThat(userBan.getReason()).isEqualTo("Test ban");
        assertThat(userBan.getCreatedAt()).isNotNull();
        assertThat(userBan.getExpiresAt()).isNotNull();
    }

    @Test
    @DisplayName("Should deactivate already active ban")
    void shouldDeactivateAlreadyActiveBan() {
        // Given
        userBan.setIsActive(true);

        // When
        actions.deactivate(userBan);

        // Then
        assertThat(userBan.getIsActive()).isFalse();
        verify(userBanRepository).save(userBan);
    }

    @Test
    @DisplayName("Should handle deactivating already inactive ban")
    void shouldHandleDeactivatingInactiveBan() {
        // Given
        userBan.setIsActive(false);

        // When
        actions.deactivate(userBan);

        // Then
        assertThat(userBan.getIsActive()).isFalse();
        verify(userBanRepository).save(userBan);
    }
}
