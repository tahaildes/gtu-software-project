package com.campuslink.backend.stats.service;

import com.campuslink.backend.product.enums.ProductStatus;
import com.campuslink.backend.product.repository.ProductViewRepository;
import com.campuslink.backend.report.repository.ReportViewRepository;
import com.campuslink.backend.stats.dto.AdminStatsResponseDTO;
import com.campuslink.backend.user.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
@DisplayName("AdminStatsService Tests")
class AdminStatsServiceTest {

    @Mock
    private ProductViewRepository productViewRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private ReportViewRepository reportViewRepository;

    @InjectMocks
    private AdminStatsService adminStatsService;

    @BeforeEach
    void setUp() {
        // Default mocks - will be overridden in specific tests
    }

    @Nested
    @DisplayName("Total Count Tests")
    class TotalCountTests {

        @Test
        @DisplayName("Should return correct total listings")
        void shouldReturnCorrectTotalListings() {
            // Given
            when(productViewRepository.countByStatus(ProductStatus.ACTIVE)).thenReturn(100L);
            when(userRepository.count()).thenReturn(50L);
            when(reportViewRepository.countByIsActive(true)).thenReturn(5L);

            // Mock weekly counts as 0 to avoid division issues
            when(productViewRepository.countByStatusAndCreatedAtAfter(any(), any())).thenReturn(0L);
            when(productViewRepository.countByStatusAndCreatedAtBetween(any(), any(), any())).thenReturn(0L);
            when(userRepository.countByCreatedAtAfter(any())).thenReturn(0L);
            when(userRepository.countByCreatedAtBetween(any(), any())).thenReturn(0L);
            when(reportViewRepository.countByIsActiveAndCreatedAtAfter(any(), any())).thenReturn(0L);
            when(reportViewRepository.countByIsActiveAndCreatedAtBetween(any(), any(), any())).thenReturn(0L);

            // When
            AdminStatsResponseDTO result = adminStatsService.getStats();

            // Then
            assertThat(result.getTotalListings()).isEqualTo(100L);
            assertThat(result.getTotalUsers()).isEqualTo(50L);
            assertThat(result.getPendingComplaints()).isEqualTo(5L);
        }
    }

    @Nested
    @DisplayName("Weekly Change Calculation Tests")
    class WeeklyChangeTests {

        @Test
        @DisplayName("Should calculate positive change when this week has more items")
        void shouldCalculatePositiveChange() {
            // Given - 10 listings last week, 15 this week = 50% increase
            when(productViewRepository.countByStatus(ProductStatus.ACTIVE)).thenReturn(100L);
            when(userRepository.count()).thenReturn(50L);
            when(reportViewRepository.countByIsActive(true)).thenReturn(5L);

            when(productViewRepository.countByStatusAndCreatedAtAfter(eq(ProductStatus.ACTIVE), any()))
                    .thenReturn(15L); // this week
            when(productViewRepository.countByStatusAndCreatedAtBetween(eq(ProductStatus.ACTIVE), any(), any()))
                    .thenReturn(10L); // last week

            // Mock other counts
            when(userRepository.countByCreatedAtAfter(any())).thenReturn(0L);
            when(userRepository.countByCreatedAtBetween(any(), any())).thenReturn(0L);
            when(reportViewRepository.countByIsActiveAndCreatedAtAfter(any(), any())).thenReturn(0L);
            when(reportViewRepository.countByIsActiveAndCreatedAtBetween(any(), any(), any())).thenReturn(0L);

            // When
            AdminStatsResponseDTO result = adminStatsService.getStats();

            // Then - (15 - 10) / 10 * 100 = 50%
            assertThat(result.getListingsChange()).isEqualTo(50.0);
        }

        @Test
        @DisplayName("Should calculate negative change when this week has fewer items")
        void shouldCalculateNegativeChange() {
            // Given - 20 users last week, 10 this week = -50% decrease
            when(productViewRepository.countByStatus(ProductStatus.ACTIVE)).thenReturn(100L);
            when(userRepository.count()).thenReturn(50L);
            when(reportViewRepository.countByIsActive(true)).thenReturn(5L);

            when(productViewRepository.countByStatusAndCreatedAtAfter(any(), any())).thenReturn(0L);
            when(productViewRepository.countByStatusAndCreatedAtBetween(any(), any(), any())).thenReturn(0L);

            when(userRepository.countByCreatedAtAfter(any())).thenReturn(10L); // this week
            when(userRepository.countByCreatedAtBetween(any(), any())).thenReturn(20L); // last week

            when(reportViewRepository.countByIsActiveAndCreatedAtAfter(any(), any())).thenReturn(0L);
            when(reportViewRepository.countByIsActiveAndCreatedAtBetween(any(), any(), any())).thenReturn(0L);

            // When
            AdminStatsResponseDTO result = adminStatsService.getStats();

            // Then - (10 - 20) / 20 * 100 = -50%
            assertThat(result.getUsersChange()).isEqualTo(-50.0);
        }

        @Test
        @DisplayName("Should return 100% when previous week is zero and current has items")
        void shouldReturn100WhenPreviousIsZero() {
            // Given - 0 last week, 5 this week
            when(productViewRepository.countByStatus(ProductStatus.ACTIVE)).thenReturn(100L);
            when(userRepository.count()).thenReturn(50L);
            when(reportViewRepository.countByIsActive(true)).thenReturn(5L);

            when(productViewRepository.countByStatusAndCreatedAtAfter(any(), any())).thenReturn(0L);
            when(productViewRepository.countByStatusAndCreatedAtBetween(any(), any(), any())).thenReturn(0L);
            when(userRepository.countByCreatedAtAfter(any())).thenReturn(0L);
            when(userRepository.countByCreatedAtBetween(any(), any())).thenReturn(0L);

            when(reportViewRepository.countByIsActiveAndCreatedAtAfter(eq(true), any())).thenReturn(5L); // this week
            when(reportViewRepository.countByIsActiveAndCreatedAtBetween(eq(true), any(), any())).thenReturn(0L); // last
                                                                                                                  // week

            // When
            AdminStatsResponseDTO result = adminStatsService.getStats();

            // Then - previous is 0, current has items = 100%
            assertThat(result.getComplaintsChange()).isEqualTo(100.0);
        }

        @Test
        @DisplayName("Should return 0% when both weeks have zero items")
        void shouldReturnZeroWhenBothZero() {
            // Given - 0 both weeks
            when(productViewRepository.countByStatus(ProductStatus.ACTIVE)).thenReturn(0L);
            when(userRepository.count()).thenReturn(0L);
            when(reportViewRepository.countByIsActive(true)).thenReturn(0L);

            when(productViewRepository.countByStatusAndCreatedAtAfter(any(), any())).thenReturn(0L);
            when(productViewRepository.countByStatusAndCreatedAtBetween(any(), any(), any())).thenReturn(0L);
            when(userRepository.countByCreatedAtAfter(any())).thenReturn(0L);
            when(userRepository.countByCreatedAtBetween(any(), any())).thenReturn(0L);
            when(reportViewRepository.countByIsActiveAndCreatedAtAfter(any(), any())).thenReturn(0L);
            when(reportViewRepository.countByIsActiveAndCreatedAtBetween(any(), any(), any())).thenReturn(0L);

            // When
            AdminStatsResponseDTO result = adminStatsService.getStats();

            // Then
            assertThat(result.getListingsChange()).isEqualTo(0.0);
            assertThat(result.getUsersChange()).isEqualTo(0.0);
            assertThat(result.getComplaintsChange()).isEqualTo(0.0);
        }
    }
}
