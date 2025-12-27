package com.campuslink.backend.userban.create.action;

import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
import com.campuslink.backend.userban.dto.request.UserBanCreateRequestDTO;
import com.campuslink.backend.userban.entity.BanDuration;
import com.campuslink.backend.userban.entity.UserBan;
import com.campuslink.backend.userban.repository.UserBanRepository;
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
@DisplayName("UserBanCreateActions Tests")
class UserBanCreateActionsTest {

    @Mock
    private UserBanRepository userBanRepository;

    @InjectMocks
    private UserBanCreateActions actions;

    private User userToBan;
    private User admin;

    @BeforeEach
    void setUp() {
        userToBan = User.builder()
                .id(2L)
                .email("user@gtu.edu.tr")
                .role(UserRole.USER)
                .build();

        admin = User.builder()
                .id(1L)
                .email("admin@gtu.edu.tr")
                .role(UserRole.ADMIN)
                .build();
    }

    @Test
    @DisplayName("Should create ban with correct fields")
    void shouldCreateBanWithCorrectFields() {
        // Given
        UserBanCreateRequestDTO dto = new UserBanCreateRequestDTO(
                2L,
                "Spam behavior",
                BanDuration.ONE_WEEK);
        when(userBanRepository.save(any(UserBan.class))).thenAnswer(inv -> {
            UserBan ban = inv.getArgument(0);
            ban.setId(1L);
            return ban;
        });

        // When
        UserBan result = actions.create(dto, userToBan, admin);

        // Then
        assertThat(result.getUser()).isEqualTo(userToBan);
        assertThat(result.getBannedBy()).isEqualTo(admin);
        assertThat(result.getReason()).isEqualTo("Spam behavior");
        assertThat(result.getDuration()).isEqualTo(BanDuration.ONE_WEEK);
    }

    @Test
    @DisplayName("Should set isActive to true")
    void shouldSetIsActiveToTrue() {
        // Given
        UserBanCreateRequestDTO dto = new UserBanCreateRequestDTO(
                2L,
                "Violation of terms",
                BanDuration.ONE_MONTH);
        when(userBanRepository.save(any(UserBan.class))).thenAnswer(inv -> {
            UserBan ban = inv.getArgument(0);
            ban.setId(1L);
            return ban;
        });

        // When
        UserBan result = actions.create(dto, userToBan, admin);

        // Then
        assertThat(result.getIsActive()).isTrue();
    }

    @Test
    @DisplayName("Should calculate expiresAt from duration")
    void shouldCalculateExpiresAtFromDuration() {
        // Given
        UserBanCreateRequestDTO dto = new UserBanCreateRequestDTO(
                2L,
                "Temporary ban",
                BanDuration.ONE_DAY);
        when(userBanRepository.save(any(UserBan.class))).thenAnswer(inv -> {
            UserBan ban = inv.getArgument(0);
            ban.setId(1L);
            return ban;
        });

        // When
        UserBan result = actions.create(dto, userToBan, admin);

        // Then
        assertThat(result.getExpiresAt()).isNotNull();
        // ExpiresAt should be approximately 1 day from now
    }

    @Test
    @DisplayName("Should set null expiresAt for permanent ban")
    void shouldSetNullExpiresAtForPermanentBan() {
        // Given
        UserBanCreateRequestDTO dto = new UserBanCreateRequestDTO(
                2L,
                "Permanent ban for repeated violations",
                BanDuration.PERMANENT);
        when(userBanRepository.save(any(UserBan.class))).thenAnswer(inv -> {
            UserBan ban = inv.getArgument(0);
            ban.setId(1L);
            return ban;
        });

        // When
        UserBan result = actions.create(dto, userToBan, admin);

        // Then
        assertThat(result.getExpiresAt()).isNull();
    }

    @Test
    @DisplayName("Should save ban to repository")
    void shouldSaveBanToRepository() {
        // Given
        UserBanCreateRequestDTO dto = new UserBanCreateRequestDTO(
                2L,
                "Ban reason",
                BanDuration.ONE_WEEK);
        when(userBanRepository.save(any(UserBan.class))).thenAnswer(inv -> {
            UserBan ban = inv.getArgument(0);
            ban.setId(1L);
            return ban;
        });

        // When
        actions.create(dto, userToBan, admin);

        // Then
        ArgumentCaptor<UserBan> banCaptor = ArgumentCaptor.forClass(UserBan.class);
        verify(userBanRepository, times(1)).save(banCaptor.capture());

        UserBan savedBan = banCaptor.getValue();
        assertThat(savedBan.getUser()).isEqualTo(userToBan);
        assertThat(savedBan.getBannedBy()).isEqualTo(admin);
    }
}
