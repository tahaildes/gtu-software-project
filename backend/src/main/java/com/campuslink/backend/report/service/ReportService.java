package com.campuslink.backend.report.service;

import com.campuslink.backend.exception.BusinessException;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.product.service.ProductService;
import com.campuslink.backend.report.create.service.ReportCreateService;
import com.campuslink.backend.report.dto.request.ReportCreateRequestDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.user.service.UserService;
import com.campuslink.backend.utils.response.RestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class ReportService {

    private final ReportCreateService reportCreateService;
    private final UserService userService;
    private final ProductService productService;

    public RestResponse<Void> create(final ReportCreateRequestDTO dto) {
        User reporter = userService.findByIdInternal(dto.reporterUserId());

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

}
