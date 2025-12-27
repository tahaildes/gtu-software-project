package com.campuslink.backend.report.delete.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.report.entity.Report;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.entity.UserRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThatNoException;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

@ExtendWith(MockitoExtension.class)
@DisplayName("ReportDeleteCheckers Tests")
class ReportDeleteCheckersTest {

    @InjectMocks
    private ReportDeleteCheckers checkers;

    private Report activeReport;
    private User adminUser;
    private User regularUser;

    @BeforeEach
    void setUp() {
        adminUser = User.builder()
                .id(1L)
                .email("admin@gtu.edu.tr")
                .role(UserRole.ADMIN)
                .build();

        regularUser = User.builder()
                .id(2L)
                .email("user@gtu.edu.tr")
                .role(UserRole.USER)
                .build();

        activeReport = Report.builder()
                .id(1L)
                .isActive(true)
                .reason("Test reason")
                .build();
    }

    @Nested
    @DisplayName("Report Existence and Status Checks")
    class ReportStatusTests {

        @Test
        @DisplayName("Should throw when report is null")
        void shouldThrowWhenReportIsNull() {
            // When & Then
            assertThatThrownBy(() -> checkers.check(null, adminUser))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("Report not found");
        }

        @Test
        @DisplayName("Should throw when report is already closed")
        void shouldThrowWhenReportIsAlreadyClosed() {
            // Given
            activeReport.setIsActive(false);

            // When & Then
            assertThatThrownBy(() -> checkers.check(activeReport, adminUser))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("already closed");
        }

        @Test
        @DisplayName("Should pass when report is active")
        void shouldPassWhenReportIsActive() {
            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.check(activeReport, adminUser));
        }
    }

    @Nested
    @DisplayName("Reviewer Validation Checks")
    class ReviewerValidationTests {

        @Test
        @DisplayName("Should throw when reviewer is null")
        void shouldThrowWhenReviewerIsNull() {
            // When & Then
            assertThatThrownBy(() -> checkers.check(activeReport, null))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("Reviewer user not found");
        }

        @Test
        @DisplayName("Should throw when reviewer has no role")
        void shouldThrowWhenReviewerHasNoRole() {
            // Given
            User userWithoutRole = User.builder()
                    .id(3L)
                    .email("norole@gtu.edu.tr")
                    .role(null)
                    .build();

            // When & Then
            assertThatThrownBy(() -> checkers.check(activeReport, userWithoutRole))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("no role assigned");
        }
    }

    @Nested
    @DisplayName("Admin Role Authorization Checks")
    class AdminAuthorizationTests {

        @Test
        @DisplayName("Should throw when reviewer is not admin")
        void shouldThrowWhenReviewerIsNotAdmin() {
            // When & Then
            assertThatThrownBy(() -> checkers.check(activeReport, regularUser))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("Only admin users can review/close reports");
        }

        @Test
        @DisplayName("Should pass when reviewer is admin")
        void shouldPassWhenReviewerIsAdmin() {
            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.check(activeReport, adminUser));
        }
    }

    @Nested
    @DisplayName("Complete Valid Scenario")
    class ValidScenarioTests {

        @Test
        @DisplayName("Should pass all checks for valid admin closing active report")
        void shouldPassForValidScenario() {
            // Given - all conditions met
            // - Report is not null
            // - Report is active
            // - Reviewer is not null
            // - Reviewer has role
            // - Reviewer is admin

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.check(activeReport, adminUser));
        }
    }
}
