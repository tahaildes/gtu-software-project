package com.campuslink.backend.report.create.action;

import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.report.dto.request.ReportCreateRequestDTO;
import com.campuslink.backend.report.entity.Report;
import com.campuslink.backend.report.repository.ReportRepository;
import com.campuslink.backend.user.entity.User;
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
@DisplayName("ReportCreateActions Tests")
class ReportCreateActionsTest {

    @Mock
    private ReportRepository reportRepository;

    @InjectMocks
    private ReportCreateActions actions;

    private User reporter;
    private User reportedUser;
    private Product reportedProduct;

    @BeforeEach
    void setUp() {
        reporter = User.builder()
                .id(1L)
                .email("reporter@gtu.edu.tr")
                .build();

        reportedUser = User.builder()
                .id(2L)
                .email("reported@gtu.edu.tr")
                .build();

        reportedProduct = Product.builder()
                .id(1L)
                .title("Reported Product")
                .build();
    }

    @Test
    @DisplayName("Should create report with correct fields")
    void shouldCreateReportWithCorrectFields() {
        // Given
        ReportCreateRequestDTO dto = new ReportCreateRequestDTO(
                1L, // reporterUserId
                1L, // reportedProductId
                2L, // reportedUserId
                "SPAM",
                "This is spam content");
        when(reportRepository.save(any(Report.class))).thenAnswer(inv -> {
            Report report = inv.getArgument(0);
            report.setId(1L);
            return report;
        });

        // When
        Report result = actions.create(dto, reporter, reportedProduct, reportedUser);

        // Then
        assertThat(result.getReporter()).isEqualTo(reporter);
        assertThat(result.getReportedProduct()).isEqualTo(reportedProduct);
        assertThat(result.getReportedUser()).isEqualTo(reportedUser);
        assertThat(result.getReason()).isEqualTo("SPAM");
        assertThat(result.getDescription()).isEqualTo("This is spam content");
    }

    @Test
    @DisplayName("Should save report to repository")
    void shouldSaveReportToRepository() {
        // Given
        ReportCreateRequestDTO dto = new ReportCreateRequestDTO(
                1L,
                1L,
                null, // No reported user
                "INAPPROPRIATE",
                "Inappropriate listing");
        when(reportRepository.save(any(Report.class))).thenAnswer(inv -> {
            Report report = inv.getArgument(0);
            report.setId(1L);
            return report;
        });

        // When
        actions.create(dto, reporter, reportedProduct, null);

        // Then
        ArgumentCaptor<Report> reportCaptor = ArgumentCaptor.forClass(Report.class);
        verify(reportRepository, times(1)).save(reportCaptor.capture());

        Report savedReport = reportCaptor.getValue();
        assertThat(savedReport.getReporter()).isEqualTo(reporter);
        assertThat(savedReport.getReason()).isEqualTo("INAPPROPRIATE");
    }

    @Test
    @DisplayName("Should create report with null product when reporting user only")
    void shouldCreateReportWithNullProduct() {
        // Given
        ReportCreateRequestDTO dto = new ReportCreateRequestDTO(
                1L,
                null, // No product
                2L,
                "HARASSMENT",
                "User harassment");
        when(reportRepository.save(any(Report.class))).thenAnswer(inv -> {
            Report report = inv.getArgument(0);
            report.setId(1L);
            return report;
        });

        // When
        Report result = actions.create(dto, reporter, null, reportedUser);

        // Then
        assertThat(result.getReportedProduct()).isNull();
        assertThat(result.getReportedUser()).isEqualTo(reportedUser);
    }
}
