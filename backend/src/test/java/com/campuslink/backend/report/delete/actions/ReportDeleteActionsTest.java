package com.campuslink.backend.report.delete.actions;

import com.campuslink.backend.report.entity.Report;
import com.campuslink.backend.report.repository.ReportRepository;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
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
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ReportDeleteActions Tests")
class ReportDeleteActionsTest {

    @Mock
    private ReportRepository reportRepository;

    @InjectMocks
    private ReportDeleteActions actions;

    private Report report;
    private User reviewer;
    private String adminNotes;

    @BeforeEach
    void setUp() {
        reviewer = User.builder()
                .id(1L)
                .email("admin@gtu.edu.tr")
                .role(UserRole.ADMIN)
                .build();

        report = Report.builder()
                .id(1L)
                .isActive(true)
                .reason("Test reason")
                .build();

        adminNotes = "Reviewed and closed by admin";

        when(reportRepository.save(any(Report.class))).thenAnswer(inv -> inv.getArgument(0));
    }

    @Test
    @DisplayName("Should mark report as inactive")
    void shouldMarkReportAsInactive() {
        // When
        actions.delete(report, reviewer, adminNotes);

        // Then
        assertThat(report.getIsActive()).isFalse();
    }

    @Test
    @DisplayName("Should save admin notes")
    void shouldSaveAdminNotes() {
        // When
        actions.delete(report, reviewer, adminNotes);

        // Then
        assertThat(report.getAdminNotes()).isEqualTo(adminNotes);
    }

    @Test
    @DisplayName("Should set reviewed by user")
    void shouldSetReviewedBy() {
        // When
        actions.delete(report, reviewer, adminNotes);

        // Then
        assertThat(report.getReviewedBy()).isEqualTo(reviewer);
    }

    @Test
    @DisplayName("Should set reviewed at timestamp")
    void shouldSetReviewedAt() {
        // When
        LocalDateTime before = LocalDateTime.now();
        actions.delete(report, reviewer, adminNotes);
        LocalDateTime after = LocalDateTime.now();

        // Then
        assertThat(report.getReviewedAt())
                .isAfterOrEqualTo(before)
                .isBeforeOrEqualTo(after);
    }

    @Test
    @DisplayName("Should call repository save")
    void shouldCallRepositorySave() {
        // When
        actions.delete(report, reviewer, adminNotes);

        // Then
        verify(reportRepository, times(1)).save(report);
    }

    @Test
    @DisplayName("Should save report with all fields updated")
    void shouldSaveReportWithAllFieldsUpdated() {
        // When
        actions.delete(report, reviewer, adminNotes);

        // Then
        ArgumentCaptor<Report> reportCaptor = ArgumentCaptor.forClass(Report.class);
        verify(reportRepository).save(reportCaptor.capture());

        Report savedReport = reportCaptor.getValue();
        assertThat(savedReport.getIsActive()).isFalse();
        assertThat(savedReport.getAdminNotes()).isEqualTo(adminNotes);
        assertThat(savedReport.getReviewedBy()).isEqualTo(reviewer);
        assertThat(savedReport.getReviewedAt()).isNotNull();
    }

    @Test
    @DisplayName("Should handle null admin notes")
    void shouldHandleNullAdminNotes() {
        // When
        actions.delete(report, reviewer, null);

        // Then
        assertThat(report.getAdminNotes()).isNull();
        verify(reportRepository).save(report);
    }

    @Test
    @DisplayName("Should handle empty admin notes")
    void shouldHandleEmptyAdminNotes() {
        // When
        actions.delete(report, reviewer, "");

        // Then
        assertThat(report.getAdminNotes()).isEmpty();
        verify(reportRepository).save(report);
    }
}
