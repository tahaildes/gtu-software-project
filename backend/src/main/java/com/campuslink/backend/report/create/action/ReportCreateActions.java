package com.campuslink.backend.report.create.action;

import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.report.dto.request.ReportCreateRequestDTO;
import com.campuslink.backend.report.entity.Report;
import com.campuslink.backend.report.repository.ReportRepository;
import com.campuslink.backend.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ReportCreateActions {

    private final ReportRepository reportRepository;

    public Report create(final ReportCreateRequestDTO dto, final User reporter, final Product reportedProduct, final User reportedUser) {
    Report report = Report.builder()
                .reporter(reporter)
                .reportedProduct(reportedProduct)
                .reportedUser(reportedUser)
        .reason(dto.reason())
                .description(dto.description())
                .build();

        return reportRepository.save(report);
    }

}
