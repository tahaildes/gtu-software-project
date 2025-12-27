package com.campuslink.backend.report.create.checker;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.report.dto.request.ReportCreateRequestDTO;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThatNoException;

@ExtendWith(MockitoExtension.class)
@DisplayName("ReportCreateCheckers Tests")
class ReportCreateCheckersTest {

    @InjectMocks
    private ReportCreateCheckers checkers;

    @Nested
    @DisplayName("Target Validation Tests")
    class TargetValidationTests {

        @Test
        @DisplayName("Should throw when no target is provided")
        void shouldThrowWhenNoTargetProvided() {
            // Given - Both productId and userId are null
            ReportCreateRequestDTO dto = new ReportCreateRequestDTO(
                    1L, // reporterUserId
                    null, // reportedProductId
                    null, // reportedUserId
                    "SPAM",
                    "Description");

            // When & Then
            assertThatThrownBy(() -> checkers.check(dto))
                    .isInstanceOf(BusinessException.class)
                    .hasMessageContaining("must be provided");
        }

        @Test
        @DisplayName("Should pass when product ID is provided")
        void shouldPassWhenProductIdProvided() {
            // Given
            ReportCreateRequestDTO dto = new ReportCreateRequestDTO(
                    1L,
                    1L, // reportedProductId
                    null,
                    "SPAM",
                    "Description");

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.check(dto));
        }

        @Test
        @DisplayName("Should pass when user ID is provided")
        void shouldPassWhenUserIdProvided() {
            // Given
            ReportCreateRequestDTO dto = new ReportCreateRequestDTO(
                    1L,
                    null,
                    2L, // reportedUserId
                    "HARASSMENT",
                    "Description");

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.check(dto));
        }

        @Test
        @DisplayName("Should pass when both product ID and user ID are provided")
        void shouldPassWhenBothProvided() {
            // Given
            ReportCreateRequestDTO dto = new ReportCreateRequestDTO(
                    1L,
                    1L, // reportedProductId
                    2L, // reportedUserId
                    "FRAUD",
                    "Description");

            // When & Then
            assertThatNoException()
                    .isThrownBy(() -> checkers.check(dto));
        }
    }
}
