package com.campuslink.backend.report.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.service.ProductService;
import com.campuslink.backend.report.create.service.ReportCreateService;
import com.campuslink.backend.report.delete.service.ReportDeleteService;
import com.campuslink.backend.report.dto.request.ReportCreateRequestDTO;
import com.campuslink.backend.report.entity.Report;
import com.campuslink.backend.report.repository.ReportRepository;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class ReportService {

    private final ReportCreateService reportCreateService;
    private final ReportDeleteService reportDeleteService;
    private final ReportRepository reportRepository;
    private final UserService userService;
    private final ProductService productService;

    public RestResponse<Void> create(final ReportCreateRequestDTO dto, final User reporter) {
        if (reporter == null) {
            throw new BusinessException("Authentication required.");
        }

        Product reportedProduct = null;
        User reportedUser = null;

        if (dto.reportedProductId() != null) {
            reportedProduct = productService.findByIdInternal(dto.reportedProductId());
        }

        if (dto.reportedUserId() != null) {
            reportedUser = userService.findByIdInternal(dto.reportedUserId());
        }

        // Prevent reporting oneself (reporter == reported user)
        if (reportedUser != null && reportedUser.getId().equals(reporter.getId())) {
            throw new BusinessException("You cannot report yourself.");
        }

        return reportCreateService.createReport(dto, reporter, reportedProduct, reportedUser);
    }

    public RestResponse<Void> delete(final Long reportId, final Long reviewerUserId, final String adminNotes) {
        Report report = findByIdInternal(reportId);
        User reviewer = userService.findByIdInternal(reviewerUserId);

        return reportDeleteService.deleteReport(report, reviewer, adminNotes);
    }

    public Report findByIdInternal(Long id) {
        return reportRepository.findById(id)
                .orElseThrow(() -> new BusinessException("Report not found."));
    }

}
