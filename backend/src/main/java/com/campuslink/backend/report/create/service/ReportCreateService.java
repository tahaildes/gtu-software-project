package com.campuslink.backend.report.create.service;

import com.campuslink.backend.report.create.action.ReportCreateActions;
import com.campuslink.backend.report.create.checker.ReportCreateCheckers;
import com.campuslink.backend.report.dto.request.ReportCreateRequestDTO;
import com.campuslink.backend.user.entity.User;
import com.campuslink.backend.product.entity.Product;
import com.campuslink.backend.utils.response.RestResponse;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@Service
public class ReportCreateService {

    private final ReportCreateActions reportCreateActions;
    private final ReportCreateCheckers reportCreateCheckers;

    @Transactional
    public RestResponse<Void> createReport(final ReportCreateRequestDTO dto, final User reporter, final Product reportedProduct, final User reportedUser) {
        reportCreateCheckers.check(dto);

        reportCreateActions.create(dto, reporter, reportedProduct, reportedUser);

        return RestResponse.success(null, "Report submitted successfully.");
    }

}
